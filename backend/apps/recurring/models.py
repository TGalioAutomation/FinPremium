import uuid
from django.conf import settings
from django.db import models
from django.utils import timezone


class RecurringFrequency(models.TextChoices):
    DAILY = 'daily', 'Daily'
    WEEKLY = 'weekly', 'Weekly'
    BIWEEKLY = 'biweekly', 'Every 2 Weeks'
    MONTHLY = 'monthly', 'Monthly'
    QUARTERLY = 'quarterly', 'Quarterly'
    YEARLY = 'yearly', 'Yearly'


class RecurringStatus(models.TextChoices):
    ACTIVE = 'active', 'Active'
    PAUSED = 'paused', 'Paused'
    CANCELLED = 'cancelled', 'Cancelled'


class RecurringPayment(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    workspace = models.ForeignKey(
        'users.Workspace',
        on_delete=models.CASCADE,
        null=True,
        blank=True,
        related_name='recurring_payments',
    )
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='recurring_payments'
    )
    account = models.ForeignKey(
        'accounts.Account', on_delete=models.SET_NULL,
        null=True, blank=True, related_name='recurring_payments'
    )
    category = models.ForeignKey(
        'transactions.Category', on_delete=models.SET_NULL,
        null=True, blank=True, related_name='recurring_payments'
    )
    merchant = models.CharField(max_length=255)
    description = models.TextField(blank=True)
    amount = models.DecimalField(max_digits=12, decimal_places=2)
    frequency = models.CharField(max_length=10, choices=RecurringFrequency.choices)
    next_due_date = models.DateField()
    last_charged_at = models.DateField(null=True, blank=True)
    status = models.CharField(
        max_length=10, choices=RecurringStatus.choices, default=RecurringStatus.ACTIVE
    )
    auto_pay = models.BooleanField(default=True)
    created_at = models.DateTimeField(default=timezone.now)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'recurring_payments'
        ordering = ['next_due_date']
        indexes = [
            models.Index(fields=['user', 'next_due_date']),
        ]

    def __str__(self):
        return f'{self.merchant} {self.amount}/{self.frequency}'
