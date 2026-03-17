from datetime import timedelta

from django.db import transaction
from django.db.models import Q
from django.utils import timezone
from rest_framework import generics, status
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.accounts.models import Account
from apps.users.workspaces import get_active_workspace
from .models import Budget, BudgetStatus, BudgetPeriod, SavingsGoal, GoalStatus
from .serializers import BudgetSerializer, SavingsGoalSerializer, SavingsGoalContributeSerializer


class BudgetListCreateView(generics.ListCreateAPIView):
    """GET/POST /api/v1/budgets/"""
    serializer_class = BudgetSerializer

    def get_queryset(self):
        active_workspace = get_active_workspace(self.request)
        if active_workspace:
            queryset = Budget.objects.filter(
                Q(workspace=active_workspace) |
                Q(workspace__isnull=True, user=self.request.user)
            ).select_related('category')
        else:
            queryset = Budget.objects.filter(user=self.request.user).select_related('category')
        params = self.request.query_params

        scope = params.get('scope')
        today = timezone.localdate()

        if scope == 'current':
            current_month_start = today.replace(day=1)
            if current_month_start.month == 12:
                next_month_start = current_month_start.replace(
                    year=current_month_start.year + 1,
                    month=1,
                )
            else:
                next_month_start = current_month_start.replace(month=current_month_start.month + 1)

            queryset = queryset.filter(
                start_date__lt=next_month_start,
                end_date__gte=current_month_start,
            )
        elif scope == 'previous':
            current_month_start = today.replace(day=1)
            previous_month_end = current_month_start - timedelta(days=1)
            previous_month_start = previous_month_end.replace(day=1)
            queryset = queryset.filter(
                start_date__lte=previous_month_end,
                end_date__gte=previous_month_start,
            )

        period = params.get('period')
        if period in BudgetPeriod.values:
            queryset = queryset.filter(period=period)

        status_param = params.get('status')
        if status_param in BudgetStatus.values:
            queryset = queryset.filter(status=status_param)

        category_id = params.get('category')
        if category_id:
            queryset = queryset.filter(category_id=category_id)

        return queryset


class BudgetDetailView(generics.RetrieveUpdateDestroyAPIView):
    """GET/PATCH/DELETE /api/v1/budgets/<pk>/"""
    serializer_class = BudgetSerializer

    def get_queryset(self):
        active_workspace = get_active_workspace(self.request)
        if active_workspace:
            return Budget.objects.filter(
                Q(workspace=active_workspace) |
                Q(workspace__isnull=True, user=self.request.user)
            )
        return Budget.objects.filter(user=self.request.user)


class SavingsGoalListCreateView(generics.ListCreateAPIView):
    """GET/POST /api/v1/budgets/goals/"""
    serializer_class = SavingsGoalSerializer

    def get_queryset(self):
        active_workspace = get_active_workspace(self.request)
        if active_workspace:
            return SavingsGoal.objects.filter(
                Q(workspace=active_workspace) |
                Q(workspace__isnull=True, user=self.request.user)
            ).select_related('savings_account')
        return SavingsGoal.objects.filter(user=self.request.user).select_related('savings_account')


class SavingsGoalDetailView(generics.RetrieveUpdateDestroyAPIView):
    """GET/PATCH/DELETE /api/v1/budgets/goals/<pk>/"""
    serializer_class = SavingsGoalSerializer

    def get_queryset(self):
        active_workspace = get_active_workspace(self.request)
        if active_workspace:
            return SavingsGoal.objects.filter(
                Q(workspace=active_workspace) |
                Q(workspace__isnull=True, user=self.request.user)
            ).select_related('savings_account')
        return SavingsGoal.objects.filter(user=self.request.user).select_related('savings_account')


class SavingsGoalContributeView(APIView):
    """POST /api/v1/budgets/goals/<pk>/contribute/"""

    def post(self, request, pk):
        active_workspace = get_active_workspace(request)
        try:
            if active_workspace:
                goal = SavingsGoal.objects.get(
                    Q(workspace=active_workspace) |
                    Q(workspace__isnull=True, user=request.user),
                    pk=pk,
                )
            else:
                goal = SavingsGoal.objects.get(pk=pk, user=request.user)
        except SavingsGoal.DoesNotExist:
            return Response(status=status.HTTP_404_NOT_FOUND)

        serializer = SavingsGoalContributeSerializer(data=request.data, context={'request': request})
        serializer.is_valid(raise_exception=True)
        amount = serializer.validated_data['amount']
        source_account_id = serializer.validated_data.get('source_account_id')

        source_account = None
        if source_account_id:
            if active_workspace:
                source_account = Account.objects.filter(
                    Q(workspace=active_workspace) |
                    Q(workspace__isnull=True, user=request.user),
                    pk=source_account_id,
                ).first()
            else:
                source_account = Account.objects.filter(user=request.user, pk=source_account_id).first()
            if not source_account:
                return Response(
                    {'source_account_id': ['Invalid source account.']},
                    status=status.HTTP_400_BAD_REQUEST,
                )
            if source_account.balance < amount:
                return Response(
                    {'amount': ['Insufficient source account balance.']},
                    status=status.HTTP_400_BAD_REQUEST,
                )
            if goal.savings_account_id and str(goal.savings_account_id) == str(source_account_id):
                return Response(
                    {'source_account_id': ['Source account must differ from goal savings account.']},
                    status=status.HTTP_400_BAD_REQUEST,
                )

        with transaction.atomic():
            if source_account:
                source_account.balance = source_account.balance - amount
                source_account.save(update_fields=['balance', 'updated_at'])

            if goal.savings_account_id:
                destination_query = Account.objects.select_for_update().filter(pk=goal.savings_account_id)
                if active_workspace:
                    destination_query = destination_query.filter(
                        Q(workspace=active_workspace) |
                        Q(workspace__isnull=True, user=request.user)
                    )
                else:
                    destination_query = destination_query.filter(user=request.user)
                destination = destination_query.get()
                destination.balance = destination.balance + amount
                destination.save(update_fields=['balance', 'updated_at'])

            goal.current_amount = goal.current_amount + amount
            if goal.current_amount >= goal.target_amount:
                goal.status = GoalStatus.COMPLETED
            goal.save(update_fields=['current_amount', 'status'])

        return Response(SavingsGoalSerializer(goal).data)
