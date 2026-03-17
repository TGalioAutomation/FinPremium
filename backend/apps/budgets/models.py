import uuid
from django.conf import settings
from django.db import models
from django.utils import timezone


class BudgetPeriod(models.TextChoices):
    WEEKLY = 'weekly', 'Weekly'
    MONTHLY = 'monthly', 'Monthly'
    QUARTERLY = 'quarterly', 'Quarterly'
    YEARLY = 'yearly', 'Yearly'


class BudgetStatus(models.TextChoices):
    ON_TRACK = 'on_track', 'On Track'
    AT_RISK = 'at_risk', 'At Risk'
    OVER_BUDGET = 'over_budget', 'Over Budget'
    COMPLETED = 'completed', 'Completed'


class GoalStatus(models.TextChoices):
    IN_PROGRESS = 'in_progress', 'In Progress'
    COMPLETED = 'completed', 'Completed'
    PAUSED = 'paused', 'Paused'


# ── Budget ────────────────────────────────────────────────────────────────────

class Budget(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    workspace = models.ForeignKey(
        'users.Workspace',
        on_delete=models.CASCADE,
        null=True,
        blank=True,
        related_name='budgets',
    )
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='budgets'
    )
    category = models.ForeignKey(
        'transactions.Category', on_delete=models.SET_NULL,
        null=True, blank=True, related_name='budgets'
    )
    name = models.CharField(max_length=100)
    amount = models.DecimalField(max_digits=12, decimal_places=2)
    period = models.CharField(max_length=10, choices=BudgetPeriod.choices, default=BudgetPeriod.MONTHLY)
    start_date = models.DateField()
    end_date = models.DateField()
    status = models.CharField(max_length=15, choices=BudgetStatus.choices, default=BudgetStatus.ON_TRACK)
    created_at = models.DateTimeField(default=timezone.now)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'budgets'
        ordering = ['-start_date']

    def __str__(self):
        return f'{self.name} ({self.amount})'

    def clean(self):
        from django.core.exceptions import ValidationError
        if self.end_date <= self.start_date:
            raise ValidationError('end_date must be after start_date.')
        if self.amount <= 0:
            raise ValidationError('amount must be positive.')


# ── SavingsGoal ───────────────────────────────────────────────────────────────

class SavingsGoal(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    workspace = models.ForeignKey(
        'users.Workspace',
        on_delete=models.CASCADE,
        null=True,
        blank=True,
        related_name='savings_goals',
    )
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='savings_goals'
    )
    savings_account = models.ForeignKey(
        'accounts.Account',
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='savings_goals',
    )
    name = models.CharField(max_length=100)
    description = models.TextField(blank=True)
    target_amount = models.DecimalField(max_digits=12, decimal_places=2)
    current_amount = models.DecimalField(max_digits=12, decimal_places=2, default=0)
    deadline = models.DateField(null=True, blank=True)
    status = models.CharField(max_length=15, choices=GoalStatus.choices, default=GoalStatus.IN_PROGRESS)
    icon = models.CharField(max_length=50, blank=True)
    color = models.CharField(max_length=7, blank=True)
    created_at = models.DateTimeField(default=timezone.now)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'savings_goals'
        ordering = ['-created_at']

    def __str__(self):
        return f'{self.name} ({self.progress_percent:.0f}%)'

    @property
    def progress_percent(self):
        if not self.target_amount:
            return 0
        return min(float(self.current_amount) / float(self.target_amount) * 100, 100)

    @property
    def remaining_amount(self):
        return max(self.target_amount - self.current_amount, 0)
