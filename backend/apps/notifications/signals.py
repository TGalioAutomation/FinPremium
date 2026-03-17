from django.db.models.signals import post_save
from django.core.exceptions import ObjectDoesNotExist
from django.dispatch import receiver
from django.db.models import Sum
from apps.transactions.models import Transaction, TransactionType
from apps.budgets.models import Budget, BudgetStatus
from .models import Notification

@receiver(post_save, sender=Transaction)
def check_budget_thresholds(sender, instance, created, **kwargs):
    if not created or instance.type != TransactionType.DEBIT:
        return
        
    # Check if user has budget alerts enabled
    try:
        if not getattr(instance.user.settings, 'notif_budget_alerts', True):
            return
    except ObjectDoesNotExist:
        pass
        
    if not instance.category:
        return
        
    # Find active budgets for this category
    budgets = Budget.objects.filter(
        user=instance.user,
        category=instance.category,
        start_date__lte=instance.date,
        end_date__gte=instance.date
    )
    if instance.workspace_id:
        budgets = budgets.filter(workspace_id=instance.workspace_id)
    else:
        budgets = budgets.filter(workspace__isnull=True)
    
    for budget in budgets:
        # Calculate spent for this budget period
        spent_qs = Transaction.objects.filter(
            user=budget.user,
            category=budget.category,
            type=TransactionType.DEBIT,
            date__gte=budget.start_date,
            date__lte=budget.end_date,
        )
        if budget.workspace_id:
            spent_qs = spent_qs.filter(workspace_id=budget.workspace_id)
        else:
            spent_qs = spent_qs.filter(workspace__isnull=True)
        spent = spent_qs.aggregate(total=Sum('amount'))['total'] or 0.0

        limit = float(budget.amount)
        spent = float(spent)
        
        if limit > 0:
            percent = (spent / limit) * 100
            
            # Threshold checks: 80%, 100%
            threshold_passed = None
            if percent >= 100 and budget.status != BudgetStatus.OVER_BUDGET:
                threshold_passed = 100
                budget.status = BudgetStatus.OVER_BUDGET
            elif percent >= 80 and budget.status == BudgetStatus.ON_TRACK:
                threshold_passed = 80
                budget.status = BudgetStatus.AT_RISK
                
            if threshold_passed:
                budget.save(update_fields=['status'])
                
                # Create notification
                Notification.objects.create(
                    workspace=budget.workspace,
                    user=budget.user,
                    type='budget_alert',
                    title=f"{budget.name} at {threshold_passed}%",
                    body=f"You've spent ${spent:.2f} of your ${limit:.2f} {budget.name}.",
                    action_url=f"/budgets/{budget.id}/",
                    metadata={"budget_id": str(budget.id), "percent": round(percent, 1)}
                )
