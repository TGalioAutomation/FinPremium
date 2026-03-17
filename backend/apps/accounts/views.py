from django.db import transaction
from django.db.models import Sum, Q
from rest_framework import generics, status
from rest_framework.response import Response
from rest_framework.views import APIView
from django.conf import settings
from decimal import Decimal
from django.utils import timezone
from cryptography.fernet import Fernet
from .services import plaid as plaid_service

from .models import Account, BankConnection, PaymentMethod, AccountType, DEBT_ACCOUNT_TYPES
from .serializers import (
    AccountSerializer, AccountCreateSerializer,
    BankConnectionSerializer, PaymentMethodSerializer, AccountTotalsSerializer,
    RepayDebtSerializer,
)
from apps.users.workspaces import get_active_workspace
from apps.transactions.models import Category, Transaction, TransactionEntryKind, TransactionType
from apps.transactions.serializers import TransactionSerializer


class AccountListCreateView(generics.ListCreateAPIView):
    """GET/POST /api/v1/accounts/"""
    pagination_class = None

    def get_serializer_class(self):
        if self.request.method == 'POST':
            return AccountCreateSerializer
        return AccountSerializer

    def create(self, request, *args, **kwargs):
        """
        Return the full account representation after create so clients receive id,
        status and normalized account fields in one response.
        """
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        self.perform_create(serializer)

        read_serializer = AccountSerializer(
            serializer.instance,
            context=self.get_serializer_context(),
        )
        headers = self.get_success_headers(read_serializer.data)
        return Response(read_serializer.data, status=status.HTTP_201_CREATED, headers=headers)

    def get_queryset(self):
        active_workspace = get_active_workspace(self.request)
        base = Account.objects.select_related('connection')
        if active_workspace:
            return base.filter(
                Q(workspace=active_workspace) |
                Q(workspace__isnull=True, user=self.request.user)
            )
        return base.filter(user=self.request.user)


class AccountDetailView(generics.RetrieveUpdateDestroyAPIView):
    """GET/PATCH/DELETE /api/v1/accounts/<pk>/"""
    serializer_class = AccountSerializer

    def get_queryset(self):
        active_workspace = get_active_workspace(self.request)
        if active_workspace:
            return Account.objects.filter(
                Q(workspace=active_workspace) |
                Q(workspace__isnull=True, user=self.request.user)
            )
        return Account.objects.filter(user=self.request.user)


class AccountTotalsView(APIView):
    """GET /api/v1/accounts/totals/ — dashboard KPI"""

    def get(self, request):
        active_workspace = get_active_workspace(request)
        if active_workspace:
            accounts = Account.objects.filter(
                Q(workspace=active_workspace) |
                Q(workspace__isnull=True, user=request.user),
                status='connected',
            )
        else:
            accounts = Account.objects.filter(user=request.user, status='connected')
        total_assets = accounts.filter(
            account_type__in=[AccountType.CHECKING, AccountType.SAVINGS, AccountType.INVESTMENT]
        ).aggregate(total=Sum('balance'))['total'] or 0

        total_debt = accounts.filter(
            account_type__in=DEBT_ACCOUNT_TYPES
        ).aggregate(total=Sum('balance'))['total'] or 0

        data = {
            'total_assets': total_assets,
            'total_credit_used': total_debt,
            'total_debt_used': total_debt,
            'net_balance': total_assets - total_debt,
            'account_count': accounts.count(),
        }
        serializer = AccountTotalsSerializer(data)
        return Response(serializer.data)


class BankConnectionListView(generics.ListAPIView):
    """GET /api/v1/accounts/connections/"""
    serializer_class = BankConnectionSerializer

    def get_queryset(self):
        active_workspace = get_active_workspace(self.request)
        if active_workspace:
            return BankConnection.objects.filter(
                Q(workspace=active_workspace) |
                Q(workspace__isnull=True, user=self.request.user)
            )
        return BankConnection.objects.filter(user=self.request.user)


class LinkTokenView(APIView):
    """GET /api/v1/accounts/connections/link-token/"""
    
    def get(self, request):
        try:
            link_token = plaid_service.create_link_token(request.user.id)
            return Response({'link_token': link_token})
        except Exception as e:
            return Response({'error': str(e)}, status=status.HTTP_400_BAD_REQUEST)

            
class ExchangePublicTokenView(APIView):
    """POST /api/v1/accounts/connections/exchange/"""
    
    def post(self, request):
        public_token = request.data.get('public_token')
        institution_name = request.data.get('institution_name', 'Bank')
        
        active_workspace = get_active_workspace(request)

        if not public_token:
            return Response({'error': 'public_token required'}, status=status.HTTP_400_BAD_REQUEST)
            
        try:
            # Exchange token
            exchange_response = plaid_service.exchange_public_token(public_token)
            access_token = exchange_response['access_token']
            item_id = exchange_response['item_id']
            
            # Encrypt the token at rest
            key_str = getattr(settings, 'ENCRYPTION_KEY', None)
            if not key_str:
                key_str = Fernet.generate_key().decode()
                import logging
                logging.warning("ENCRYPTION_KEY not set in settings, using generated volatile key!")
            
            f = Fernet(key_str.encode())
            encrypted_token = f.encrypt(access_token.encode()).decode()
            
            # Create BankConnection
            connection, created = BankConnection.objects.get_or_create(
                user=request.user,
                provider_item_id=item_id,
                defaults={
                    'workspace': active_workspace,
                    'provider': 'plaid',
                    'access_token_encrypted': encrypted_token,
                    'institution_name': institution_name,
                    'status': 'active'
                }
            )
            
            if not created:
                connection.access_token_encrypted = encrypted_token
                connection.status = 'active'
                if active_workspace and connection.workspace_id is None:
                    connection.workspace = active_workspace
                    connection.save(update_fields=['access_token_encrypted', 'status', 'workspace'])
                else:
                    connection.save(update_fields=['access_token_encrypted', 'status'])
                
            return Response({'detail': 'Bank connected successfully', 'connection_id': connection.id})
            
        except Exception as e:
            import logging
            logging.error(f"Error exchanging public token: {str(e)}")
            return Response({'error': str(e)}, status=status.HTTP_400_BAD_REQUEST)


class BankConnectionDeleteView(generics.DestroyAPIView):
    """DELETE /api/v1/accounts/connections/<pk>/"""

    def get_queryset(self):
        active_workspace = get_active_workspace(self.request)
        if active_workspace:
            return BankConnection.objects.filter(
                Q(workspace=active_workspace) |
                Q(workspace__isnull=True, user=self.request.user)
            )
        return BankConnection.objects.filter(user=self.request.user)

    def perform_destroy(self, instance):
        # Revoke status before delete
        instance.status = 'revoked'
        instance.save(update_fields=['status'])
        instance.delete()


class PaymentMethodListCreateView(generics.ListCreateAPIView):
    """GET/POST /api/v1/accounts/payment-methods/"""
    serializer_class = PaymentMethodSerializer
    pagination_class = None

    def get_queryset(self):
        active_workspace = get_active_workspace(self.request)
        base = PaymentMethod.objects.select_related('account')
        if active_workspace:
            return base.filter(
                Q(workspace=active_workspace) |
                Q(workspace__isnull=True, user=self.request.user)
            )
        return base.filter(user=self.request.user)


class PaymentMethodDetailView(generics.RetrieveUpdateDestroyAPIView):
    """GET/PATCH/DELETE /api/v1/accounts/payment-methods/<pk>/"""
    serializer_class = PaymentMethodSerializer

    def get_queryset(self):
        active_workspace = get_active_workspace(self.request)
        if active_workspace:
            return PaymentMethod.objects.filter(
                Q(workspace=active_workspace) |
                Q(workspace__isnull=True, user=self.request.user)
            )
        return PaymentMethod.objects.filter(user=self.request.user)


class DebtRepaymentView(APIView):
    """POST /api/v1/accounts/repayments/"""

    def post(self, request):
        serializer = RepayDebtSerializer(data=request.data, context={'request': request})
        serializer.is_valid(raise_exception=True)
        source_account = serializer.validated_data['source_account']
        debt_account = serializer.validated_data['debt_account']
        principal_amount = serializer.validated_data['principal_amount']
        interest_amount = serializer.validated_data['interest_amount']
        fee_amount = serializer.validated_data['fee_amount']
        total_amount = serializer.validated_data['total_amount']
        note = serializer.validated_data.get('note', '')
        date_value = serializer.validated_data.get('date')
        active_workspace = get_active_workspace(request)

        with transaction.atomic():
            repayment_category, _ = Category.objects.get_or_create(
                user=None,
                workspace=None,
                name='Trả nợ',
                defaults={
                    'icon': 'payments',
                    'color': '#64748B',
                    'is_system': True,
                },
            )
            interest_category, _ = Category.objects.get_or_create(
                user=None,
                workspace=None,
                name='Lãi vay',
                defaults={
                    'icon': 'percent',
                    'color': '#F59E0B',
                    'is_system': True,
                },
            )
            fee_category, _ = Category.objects.get_or_create(
                user=None,
                workspace=None,
                name='Phí khoản vay',
                defaults={
                    'icon': 'receipt_long',
                    'color': '#EF4444',
                    'is_system': True,
                },
            )

            source_account.balance = source_account.balance - total_amount
            source_account.save(update_fields=['balance', 'updated_at'])

            debt_account.balance = max(debt_account.balance - principal_amount, Decimal('0'))
            debt_account.save(update_fields=['balance', 'updated_at'])

            transaction_date = date_value or timezone.now().date()
            created_transactions = []
            if principal_amount > 0:
                created_transactions.append(Transaction.objects.create(
                    user=request.user,
                    workspace=active_workspace,
                    account=source_account,
                    category=repayment_category,
                    date=transaction_date,
                    merchant='Trả nợ',
                    description=f'Thanh toán gốc cho {debt_account.account_name}',
                    amount=principal_amount,
                    type=TransactionType.DEBIT,
                    entry_kind=TransactionEntryKind.DEBT_PRINCIPAL,
                    status='completed',
                    note=note or '',
                ))

            if interest_amount > 0:
                created_transactions.append(Transaction.objects.create(
                    user=request.user,
                    workspace=active_workspace,
                    account=source_account,
                    category=interest_category,
                    date=transaction_date,
                    merchant='Lãi vay',
                    description=f'Thanh toán lãi vay cho {debt_account.account_name}',
                    amount=interest_amount,
                    type=TransactionType.DEBIT,
                    entry_kind=TransactionEntryKind.DEBT_INTEREST,
                    status='completed',
                    note=note or '',
                ))

            if fee_amount > 0:
                created_transactions.append(Transaction.objects.create(
                    user=request.user,
                    workspace=active_workspace,
                    account=source_account,
                    category=fee_category,
                    date=transaction_date,
                    merchant='Phí khoản vay',
                    description=f'Thanh toán phí cho {debt_account.account_name}',
                    amount=fee_amount,
                    type=TransactionType.DEBIT,
                    entry_kind=TransactionEntryKind.DEBT_FEE,
                    status='completed',
                    note=note or '',
                ))

        read_serializer = TransactionSerializer(created_transactions, many=True, context={'request': request})
        return Response({
            'transaction': read_serializer.data[0] if read_serializer.data else None,
            'transactions': read_serializer.data,
            'source_balance': source_account.balance,
            'debt_balance': debt_account.balance,
            'principal_amount': principal_amount,
            'interest_amount': interest_amount,
            'fee_amount': fee_amount,
            'total_payment': total_amount,
        }, status=status.HTTP_201_CREATED)
