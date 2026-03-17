import datetime
from celery import shared_task
from django.utils import timezone
from dateutil.relativedelta import relativedelta
from django.db import transaction as db_transaction
from .models import RecurringPayment, RecurringStatus, RecurringFrequency
from apps.transactions.models import Transaction, TransactionType

def calculate_next_due_date(current_date, frequency):
    if frequency == RecurringFrequency.DAILY:
        return current_date + relativedelta(days=1)
    elif frequency == RecurringFrequency.WEEKLY:
        return current_date + relativedelta(weeks=1)
    elif frequency == RecurringFrequency.BIWEEKLY:
        return current_date + relativedelta(weeks=2)
    elif frequency == RecurringFrequency.MONTHLY:
        return current_date + relativedelta(months=1)
    elif frequency == RecurringFrequency.QUARTERLY:
        return current_date + relativedelta(months=3)
    elif frequency == RecurringFrequency.YEARLY:
        return current_date + relativedelta(years=1)
    return current_date

@shared_task
def process_upcoming_recurring_payments():
    today = timezone.now().date()
    
    # We look for active recurring payments due today or in the past
    payments_due = RecurringPayment.objects.filter(
        status=RecurringStatus.ACTIVE,
        next_due_date__lte=today
    )
    
    processed = 0
    notifications_sent = 0
    
    for payment in payments_due:
        with db_transaction.atomic():
            if payment.auto_pay:
                # 1. Create a Transaction
                Transaction.objects.create(
                    user=payment.user,
                    account=payment.account,
                    category=payment.category,
                    recurring=payment,
                    date=today,
                    merchant=payment.merchant,
                    description=payment.description or f"Auto-pay for {payment.merchant}",
                    amount=payment.amount,
                    type=TransactionType.DEBIT,
                    status='completed',
                    is_recurring=True
                )
                
                # Update payment
                payment.last_charged_at = today
                payment.next_due_date = calculate_next_due_date(payment.next_due_date, payment.frequency)
                payment.save(update_fields=['last_charged_at', 'next_due_date'])
                processed += 1
                
            else:
                # If not auto-pay, we send a notification (if it hasn't been sent recently)
                # For simplicity here, we just increment counter
                # In a real app we'd create a Notification record
                from apps.notifications.models import Notification
                Notification.objects.create(
                    workspace=payment.workspace,
                    user=payment.user,
                    type='bill_reminder',
                    title=f"Bill Due: {payment.merchant}",
                    body=f"Your payment of ${payment.amount} is due today.",
                    metadata={"recurring_id": str(payment.id), "amount": float(payment.amount)}
                )
                notifications_sent += 1
                
                # Advance date so we don't spam them tomorrow for the same bill
                payment.next_due_date = calculate_next_due_date(payment.next_due_date, payment.frequency)
                payment.save(update_fields=['next_due_date'])
                
    return {"processed": processed, "notifications_sent": notifications_sent}
