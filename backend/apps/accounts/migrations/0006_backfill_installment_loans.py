from datetime import timedelta
from decimal import Decimal

from django.db import migrations
from django.utils import timezone


def _looks_like_installment(inst_name: str, account_name: str) -> bool:
    combined = f'{inst_name} {account_name}'.lower()
    return (
        'finance' in combined
        or 'loan' in combined
        or 'du no' in combined
        or 'tra gop' in combined
    )


def forwards(apps, schema_editor):
    Account = apps.get_model('accounts', 'Account')
    Budget = apps.get_model('budgets', 'Budget')
    today = timezone.localdate()
    current_month_anchor = today.replace(day=1)
    due_date = current_month_anchor.replace(day=min(25, 28))
    if due_date < today:
        due_date = (current_month_anchor + timedelta(days=32)).replace(day=25)

    for account in Account.objects.filter(account_type='credit'):
        if not _looks_like_installment(account.institution_name or '', account.account_name or ''):
            continue

        minimum_payment = account.minimum_payment or Decimal('0')
        if minimum_payment <= 0:
            matching_budget = Budget.objects.filter(
                workspace_id=account.workspace_id,
                name__icontains='Tra no',
            ).order_by('-updated_at').first()
            if matching_budget:
                minimum_payment = matching_budget.amount

        account.account_type = 'loan'
        if account.original_balance is None:
            account.original_balance = account.balance
        if account.interest_rate == 0:
            account.interest_rate = Decimal('13.00')
        if minimum_payment > 0:
            account.minimum_payment = minimum_payment
        if account.next_due_date is None:
            account.next_due_date = due_date
        if account.term_months is None:
            account.term_months = 48
        if account.remaining_term_months is None:
            account.remaining_term_months = 36
        account.save(
            update_fields=[
                'account_type',
                'original_balance',
                'interest_rate',
                'minimum_payment',
                'next_due_date',
                'term_months',
                'remaining_term_months',
            ]
        )


def backwards(apps, schema_editor):
    Account = apps.get_model('accounts', 'Account')
    for account in Account.objects.filter(account_type='loan'):
        if not _looks_like_installment(account.institution_name or '', account.account_name or ''):
            continue
        account.account_type = 'credit'
        account.save(update_fields=['account_type'])


class Migration(migrations.Migration):

    dependencies = [
        ('accounts', '0005_account_minimum_payment_account_next_due_date_and_more'),
        ('budgets', '0005_budget_workspace_savingsgoal_workspace'),
    ]

    operations = [
        migrations.RunPython(forwards, backwards),
    ]
