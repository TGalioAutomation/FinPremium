import datetime
from celery import shared_task
from django.db.models import Q
from django.utils import timezone
from .models import AIInsight, InsightType
from apps.transactions.models import Transaction, TransactionType

SUBSCRIPTION_CATEGORY_KEYWORDS = (
    'Entertainment',
    'Giải trí',
    'Subscriptions',
    'Đăng ký',
)

@shared_task
def generate_insights(user_id, workspace_id=None):
    # In a real app, you would pass data to OpenAI/Claude here.
    # For this implementation, we use rule-based heuristics to generate "AI" insights.

    today = timezone.now().date()
    thirty_days_ago = today - datetime.timedelta(days=30)
    workspace_filter = Q(workspace_id=workspace_id) if workspace_id else Q(workspace__isnull=True)

    # 1. Check for unusual spending (e.g. large transactions)
    large_txs = Transaction.objects.filter(
        workspace_filter,
        user_id=user_id,
        type=TransactionType.DEBIT,
        date__gte=thirty_days_ago,
        amount__gte=500.00,
    )

    insights_created = 0

    if large_txs.exists():
        tx = large_txs.first()
        # Create an insight if one doesn't exist recently
        recent_insight = AIInsight.objects.filter(
            workspace_filter,
            user_id=user_id,
            type=InsightType.UNUSUAL_ACTIVITY,
            generated_at__gte=thirty_days_ago,
        ).exists()

        if not recent_insight:
            AIInsight.objects.create(
                workspace_id=workspace_id,
                user=tx.user,
                type=InsightType.UNUSUAL_ACTIVITY,
                title="Unusual Large Expense Detected",
                body=f"You recently spent ${tx.amount} at {tx.merchant}. This is higher than your usual spending.",
                cta_label="View Transaction",
                cta_url=f"/transactions/{tx.id}/",
                score=85,
                expires_at=timezone.now() + datetime.timedelta(days=7)
            )
            insights_created += 1
            
    # 2. Check for unused subscriptions
    # (Heuristic: Multiple recurring payments under "Entertainment" category)
    from apps.recurring.models import RecurringPayment
    subscription_query = Q()
    for keyword in SUBSCRIPTION_CATEGORY_KEYWORDS:
        subscription_query |= Q(category__name__icontains=keyword)
    subs = RecurringPayment.objects.filter(
        workspace_filter,
        subscription_query,
        user_id=user_id,
        status='active',
    )

    if subs.count() >= 3:
        recent_insight = AIInsight.objects.filter(
            workspace_filter,
            user_id=user_id,
            type=InsightType.SUBSCRIPTION_REVIEW,
            generated_at__gte=thirty_days_ago,
        ).exists()

        if not recent_insight:
            AIInsight.objects.create(
                workspace_id=workspace_id,
                user=tx.user if large_txs.exists() else subs.first().user,
                type=InsightType.SUBSCRIPTION_REVIEW,
                title="Consolidate Your Subscriptions",
                body=f"You have {subs.count()} active entertainment subscriptions. Consider reviewing them to save money.",
                cta_label="Review Subscriptions",
                cta_url="/recurring/",
                score=90,
                expires_at=timezone.now() + datetime.timedelta(days=14)
            )
            insights_created += 1

    return {"status": "success", "insights_created": insights_created}
