import uuid
from django.conf import settings
from django.db import models
from django.utils import timezone


class InsightType(models.TextChoices):
    SPENDING_TREND = 'spending_trend', 'Spending Trend'
    BUDGET_SUGGESTION = 'budget_suggestion', 'Budget Suggestion'
    SAVING_OPPORTUNITY = 'saving_opportunity', 'Saving Opportunity'
    UNUSUAL_ACTIVITY = 'unusual_activity', 'Unusual Activity'
    SUBSCRIPTION_REVIEW = 'subscription_review', 'Subscription Review'
    CATEGORY_BREAKDOWN = 'category_breakdown', 'Category Breakdown'


class AIInsight(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    workspace = models.ForeignKey(
        'users.Workspace',
        on_delete=models.CASCADE,
        null=True,
        blank=True,
        related_name='insights',
    )
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='insights'
    )
    type = models.CharField(max_length=25, choices=InsightType.choices)
    title = models.CharField(max_length=255)
    body = models.TextField()
    cta_label = models.CharField(max_length=100, blank=True)
    cta_url = models.TextField(blank=True)
    is_dismissed = models.BooleanField(default=False)
    score = models.PositiveSmallIntegerField(default=50)  # relevance 0-100
    metadata = models.JSONField(default=dict, blank=True)
    generated_at = models.DateTimeField(default=timezone.now)
    expires_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        db_table = 'ai_insights'
        ordering = ['-score', '-generated_at']
        indexes = [
            models.Index(fields=['user', 'is_dismissed', '-generated_at']),
        ]

    def __str__(self):
        return f'[{self.type}] {self.title}'

    @property
    def is_expired(self):
        return self.expires_at is not None and self.expires_at < timezone.now()
