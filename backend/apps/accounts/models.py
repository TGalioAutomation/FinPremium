import uuid
from django.conf import settings
from django.db import models
from django.utils import timezone


class ConnectionStatus(models.TextChoices):
    ACTIVE = 'active', 'Active'
    EXPIRED = 'expired', 'Expired'
    REVOKED = 'revoked', 'Revoked'
    ERROR = 'error', 'Error'


class AccountType(models.TextChoices):
    CHECKING = 'checking', 'Checking'
    SAVINGS = 'savings', 'Savings'
    CREDIT = 'credit', 'Credit Card'
    LOAN = 'loan', 'Installment Loan'
    INVESTMENT = 'investment', 'Investment'
    CASH = 'cash', 'Cash'


DEBT_ACCOUNT_TYPES = (AccountType.CREDIT, AccountType.LOAN)


class AccountStatus(models.TextChoices):
    CONNECTED = 'connected', 'Connected'
    DISCONNECTED = 'disconnected', 'Disconnected'
    ERROR = 'error', 'Error'
    PENDING = 'pending', 'Pending'


class PaymentMethodType(models.TextChoices):
    CREDIT_CARD = 'credit_card', 'Credit Card'
    DEBIT_CARD = 'debit_card', 'Debit Card'
    APPLE_PAY = 'apple_pay', 'Apple Pay'
    GOOGLE_PAY = 'google_pay', 'Google Pay'
    BANK_TRANSFER = 'bank_transfer', 'Bank Transfer'
    CASH = 'cash', 'Cash'
    OTHER = 'other', 'Other'


# ── BankConnection ────────────────────────────────────────────────────────────

class BankConnection(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='bank_connections'
    )
    workspace = models.ForeignKey(
        'users.Workspace', on_delete=models.CASCADE, related_name='bank_connections',
        null=True, blank=True,
    )
    provider = models.CharField(max_length=50, default='plaid')  # plaid | yodlee | teller
    provider_item_id = models.TextField(unique=True)
    # access_token stored encrypted — use encryption utility before saving
    access_token_encrypted = models.TextField()
    institution_id = models.CharField(max_length=100, blank=True)
    institution_name = models.CharField(max_length=100, blank=True)
    status = models.CharField(max_length=10, choices=ConnectionStatus.choices, default=ConnectionStatus.ACTIVE)
    error_code = models.CharField(max_length=50, blank=True)
    last_synced_at = models.DateTimeField(null=True, blank=True)
    created_at = models.DateTimeField(default=timezone.now)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'bank_connections'

    def __str__(self):
        return f'{self.institution_name} ({self.user.email})'


# ── Account ───────────────────────────────────────────────────────────────────

class Account(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='accounts'
    )
    workspace = models.ForeignKey(
        'users.Workspace', on_delete=models.CASCADE, related_name='accounts',
        null=True, blank=True,
    )
    connection = models.ForeignKey(
        BankConnection, on_delete=models.SET_NULL, null=True, blank=True, related_name='accounts'
    )
    institution_name = models.CharField(max_length=100)
    account_name = models.CharField(max_length=100)
    account_type = models.CharField(max_length=15, choices=AccountType.choices)
    last4 = models.CharField(max_length=4, blank=True)
    balance = models.DecimalField(max_digits=15, decimal_places=2, default=0)
    interest_rate = models.DecimalField(max_digits=5, decimal_places=2, default=0)  # APR % for credit accounts
    original_balance = models.DecimalField(max_digits=15, decimal_places=2, null=True, blank=True)
    minimum_payment = models.DecimalField(max_digits=12, decimal_places=2, default=0)
    next_due_date = models.DateField(null=True, blank=True)
    term_months = models.PositiveIntegerField(null=True, blank=True)
    remaining_term_months = models.PositiveIntegerField(null=True, blank=True)
    currency = models.CharField(max_length=3, default='USD')
    status = models.CharField(max_length=15, choices=AccountStatus.choices, default=AccountStatus.CONNECTED)
    institution_logo = models.URLField(blank=True)
    color = models.CharField(max_length=7, blank=True)     # hex color for card display
    is_primary = models.BooleanField(default=False)
    last_synced_at = models.DateTimeField(null=True, blank=True)
    created_at = models.DateTimeField(default=timezone.now)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'accounts'
        ordering = ['-is_primary', 'institution_name']

    def __str__(self):
        return f'{self.account_name} ({self.last4})'

    @property
    def is_debt_account(self):
        return self.account_type in DEBT_ACCOUNT_TYPES


# ── PaymentMethod ─────────────────────────────────────────────────────────────

class PaymentMethod(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='payment_methods'
    )
    workspace = models.ForeignKey(
        'users.Workspace', on_delete=models.CASCADE, related_name='payment_methods',
        null=True, blank=True,
    )
    account = models.ForeignKey(
        Account, on_delete=models.SET_NULL, null=True, blank=True, related_name='payment_methods'
    )
    type = models.CharField(max_length=20, choices=PaymentMethodType.choices)
    display_name = models.CharField(max_length=100)   # 'Visa ***4242'
    last4 = models.CharField(max_length=4, blank=True)
    brand = models.CharField(max_length=20, blank=True)  # Visa | Mastercard | Amex
    is_default = models.BooleanField(default=False)
    created_at = models.DateTimeField(default=timezone.now)

    class Meta:
        db_table = 'payment_methods'
        ordering = ['-is_default', 'display_name']

    def __str__(self):
        return self.display_name

    def save(self, *args, **kwargs):
        # Ensure only one default per user
        if self.is_default:
            PaymentMethod.objects.filter(user=self.user, is_default=True).update(is_default=False)
        super().save(*args, **kwargs)
