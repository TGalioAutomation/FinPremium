import uuid
from django.conf import settings
from django.db import models
from django.utils import timezone


class NotificationType(models.TextChoices):
    BUDGET_ALERT = 'budget_alert', 'Budget Alert'
    UNUSUAL_SPENDING = 'unusual_spending', 'Unusual Spending'
    BILL_REMINDER = 'bill_reminder', 'Bill Reminder'
    GOAL_MILESTONE = 'goal_milestone', 'Goal Milestone'
    ACCOUNT_SYNC = 'account_sync', 'Account Sync'
    SYSTEM = 'system', 'System'
    TIP = 'tip', 'Tip'


class Notification(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    workspace = models.ForeignKey(
        'users.Workspace',
        on_delete=models.CASCADE,
        null=True,
        blank=True,
        related_name='notifications',
    )
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='notifications'
    )
    type = models.CharField(max_length=20, choices=NotificationType.choices)
    title = models.CharField(max_length=255)
    body = models.TextField(blank=True)
    is_read = models.BooleanField(default=False)
    action_url = models.TextField(blank=True)
    # Flexible payload: budget_id, amount, etc.
    metadata = models.JSONField(default=dict, blank=True)
    created_at = models.DateTimeField(default=timezone.now)

    class Meta:
        db_table = 'notifications'
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['user', 'is_read', '-created_at']),
        ]

    def __str__(self):
        return f'[{self.type}] {self.title}'
