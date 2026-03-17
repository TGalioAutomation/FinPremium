import datetime
from celery import shared_task
from django.conf import settings
from cryptography.fernet import Fernet
import plaid
from plaid.model.transactions_get_request import TransactionsGetRequest
from plaid.model.transactions_get_request_options import TransactionsGetRequestOptions
from apps.accounts.models import BankConnection, Account as AppAccount, AccountType
from apps.accounts.services.plaid import get_plaid_client
from .models import Transaction, TransactionType, Category
from django.db import transaction as db_transaction

def decrypt_token(encrypted_token):
    key_str = getattr(settings, 'ENCRYPTION_KEY', None)
    if not key_str:
        import logging
        logging.error("No ENCRYPTION_KEY found in settings!")
        return None
    f = Fernet(key_str.encode())
    return f.decrypt(encrypted_token.encode()).decode()

@shared_task
def sync_plaid_transactions(connection_id, days=30):
    try:
        connection = BankConnection.objects.get(id=connection_id)
        if connection.status != 'active':
            return {"status": "skipped", "reason": "Connection not active"}
            
        access_token = decrypt_token(connection.access_token_encrypted)
        if not access_token:
            return {"status": "failed", "reason": "Could not decrypt access token"}
            
        client = get_plaid_client()
        
        # Determine date range
        start_date = (datetime.datetime.now() - datetime.timedelta(days=days)).date()
        end_date = datetime.datetime.now().date()
        
        request = TransactionsGetRequest(
            access_token=access_token,
            start_date=start_date,
            end_date=end_date,
            options=TransactionsGetRequestOptions(count=500, offset=0)
        )
        
        # Fetch data
        response = client.transactions_get(request)
        plaid_accounts = response['accounts']
        plaid_transactions = response['transactions']
        
        with db_transaction.atomic():
            # 1. Sync accounts to AppAccount model first
            account_map = {} # plaid_account_id -> app_account_id
            for p_acc in plaid_accounts:
                mapped_type = AccountType.CHECKING
                if p_acc.type.value == 'credit':
                    mapped_type = AccountType.CREDIT
                elif p_acc.type.value == 'depository' and p_acc.subtype.value == 'savings':
                    mapped_type = AccountType.SAVINGS
                    
                app_acc, created = AppAccount.objects.update_or_create(
                    connection=connection,
                    user=connection.user,
                    # We use institution_name as a placeholder for account ID conceptually here, 
                    # but in a real app we'd need a field for plaid_account_id on AppAccount.
                    # Since it's missing from schema, we'll assume account_name holds uniqueness per connection.
                    account_name=p_acc.name,
                    defaults={
                        'institution_name': connection.institution_name,
                        'account_type': mapped_type,
                        'last4': p_acc.mask or '0000',
                        'balance': p_acc.balances.current or 0.0, # Using current balance
                        'currency': p_acc.balances.iso_currency_code or 'USD',
                        'status': 'connected'
                    }
                )
                account_map[p_acc.account_id] = app_acc
            
            # 2. Sync transactions
            new_txs = 0
            for pt in plaid_transactions:
                # Amount is positive for debit, negative for credit in Plaid
                # FinPremium: amt is always positive, type defines side.
                amount = float(pt.amount)
                tx_type = TransactionType.DEBIT
                
                if amount < 0:
                    amount = abs(amount)
                    tx_type = TransactionType.CREDIT
                    
                # Setup Category matching logic (simplified)
                # If plaid sends categories like ["Food and Drink", "Restaurants"], we map it.
                cat_name = "Khác"
                if pt.category and len(pt.category) > 0:
                    cat_name = pt.category[0] # Taking primary category
                    
                # Create or get category for user
                category, _ = Category.objects.get_or_create(
                    user=connection.user,
                    name=cat_name[:100],
                    defaults={
                        'icon': 'more_horiz',
                        'color': '#9CA3AF',
                        'is_system': False
                    }
                )
                
                # Check for uniqueness - usually using transaction_id 
                # (since not in schema, we check by date+merchant+amount)
                exists = Transaction.objects.filter(
                    user=connection.user,
                    date=pt.date,
                    merchant=pt.name[:255],
                    amount=amount
                ).exists()
                
                if not exists:
                    app_acc = account_map.get(pt.account_id)
                    Transaction.objects.create(
                        user=connection.user,
                        account=app_acc,
                        category=category,
                        date=pt.date,
                        merchant=pt.name[:255],
                        amount=amount,
                        type=tx_type,
                        status='completed', # Assuming completed for simplicity
                        is_recurring=False
                    )
                    new_txs += 1
                    
        # Update last_synced
        connection.last_synced_at = datetime.datetime.now()
        connection.save(update_fields=['last_synced_at'])
        
        return {"status": "success", "new_transactions": new_txs}
        
    except BankConnection.DoesNotExist:
        return {"status": "failed", "reason": "Connection not found"}
    except Exception as e:
        import logging
        logging.error(f"Error syncing Plaid transaction for connection {connection_id}: {str(e)}")
        return {"status": "failed", "reason": str(e)}
