import uuid
from django.conf import settings
from django.db import models
from django.utils import timezone


class TransactionType(models.TextChoices):
    DEBIT = 'debit', 'Debit (Expense)'
    CREDIT = 'credit', 'Credit (Income)'


class TransactionStatus(models.TextChoices):
    COMPLETED = 'completed', 'Completed'
    PENDING = 'pending', 'Pending'
    FAILED = 'failed', 'Failed'
    CANCELLED = 'cancelled', 'Cancelled'


class TransactionEntryKind(models.TextChoices):
    STANDARD = 'standard', 'Standard'
    DEBT_PRINCIPAL = 'debt_principal', 'Debt Principal Repayment'
    DEBT_INTEREST = 'debt_interest', 'Debt Interest Payment'
    DEBT_FEE = 'debt_fee', 'Debt Fee'


# ── Category ──────────────────────────────────────────────────────────────────

class Category(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    workspace = models.ForeignKey(
        'users.Workspace',
        on_delete=models.CASCADE,
        null=True,
        blank=True,
        related_name='categories',
    )
    # NULL user_id = system category
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE,
        null=True, blank=True, related_name='custom_categories'
    )
    name = models.CharField(max_length=100)
    icon = models.CharField(max_length=50, blank=True)   # Material Symbol name
    color = models.CharField(max_length=7)               # hex
    is_system = models.BooleanField(default=False)
    created_at = models.DateTimeField(default=timezone.now)

    class Meta:
        db_table = 'categories'
        verbose_name_plural = 'categories'
        unique_together = [('user', 'name')]

    def __str__(self):
        return self.name


# ── Transaction ───────────────────────────────────────────────────────────────

class Transaction(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    workspace = models.ForeignKey(
        'users.Workspace',
        on_delete=models.CASCADE,
        null=True,
        blank=True,
        related_name='transactions',
    )
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='transactions'
    )
    account = models.ForeignKey(
        'accounts.Account', on_delete=models.SET_NULL,
        null=True, blank=True, related_name='transactions'
    )
    category = models.ForeignKey(
        Category, on_delete=models.SET_NULL,
        null=True, blank=True, related_name='transactions'
    )
    recurring = models.ForeignKey(
        'recurring.RecurringPayment', on_delete=models.SET_NULL,
        null=True, blank=True, related_name='transactions'
    )

    date = models.DateField()
    merchant = models.CharField(max_length=255)
    description = models.TextField(blank=True)
    # amount is always positive; type determines direction
    amount = models.DecimalField(max_digits=12, decimal_places=2)
    type = models.CharField(max_length=6, choices=TransactionType.choices)
    entry_kind = models.CharField(
        max_length=24,
        choices=TransactionEntryKind.choices,
        default=TransactionEntryKind.STANDARD,
    )
    status = models.CharField(
        max_length=10, choices=TransactionStatus.choices, default=TransactionStatus.COMPLETED
    )
    note = models.TextField(blank=True)
    is_recurring = models.BooleanField(default=False)

    created_at = models.DateTimeField(default=timezone.now)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'transactions'
        ordering = ['-date', '-created_at']
        indexes = [
            models.Index(fields=['user', '-date']),
            models.Index(fields=['user', 'category']),
            models.Index(fields=['account']),
            models.Index(fields=['status']),
            models.Index(fields=['entry_kind']),
        ]

    def __str__(self):
        sign = '-' if self.type == TransactionType.DEBIT else '+'
        return f'{self.merchant} {sign}{self.amount} ({self.date})'

    @property
    def signed_amount(self):
        """Negative for debits, positive for credits."""
        return -self.amount if self.type == TransactionType.DEBIT else self.amount
