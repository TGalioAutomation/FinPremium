from datetime import date
from django.db.models import Sum, Count, Q
from django.db.models.functions import TruncDay, TruncMonth
from rest_framework import generics, status
from rest_framework.response import Response
from rest_framework.views import APIView

from .filters import TransactionFilter
from .models import Category, Transaction, TransactionType, TransactionEntryKind
from .serializers import (
    CategorySerializer, TransactionSerializer,
    SpendingByCategorySerializer, MonthlyTrendSerializer,
)
from apps.users.workspaces import get_active_workspace


# ── Category ──────────────────────────────────────────────────────────────────

class CategoryListCreateView(generics.ListCreateAPIView):
    """GET/POST /api/v1/transactions/categories/"""
    serializer_class = CategorySerializer

    def get_queryset(self):
        active_workspace = get_active_workspace(self.request)
        # Return system categories + user's custom categories
        if active_workspace:
            return Category.objects.filter(
                Q(is_system=True) |
                Q(workspace=active_workspace) |
                Q(workspace__isnull=True, user=self.request.user)
            ).order_by('is_system', 'name')
        return Category.objects.filter(
            Q(is_system=True) | Q(user=self.request.user)
        ).order_by('is_system', 'name')


class CategoryDetailView(generics.RetrieveUpdateDestroyAPIView):
    """GET/PATCH/DELETE /api/v1/transactions/categories/<pk>/"""
    serializer_class = CategorySerializer

    def get_queryset(self):
        active_workspace = get_active_workspace(self.request)
        # User can only edit their own custom categories
        if active_workspace:
            return Category.objects.filter(
                Q(workspace=active_workspace) |
                Q(workspace__isnull=True, user=self.request.user),
                is_system=False,
            )
        return Category.objects.filter(user=self.request.user, is_system=False)


# ── Transaction ───────────────────────────────────────────────────────────────

class TransactionListCreateView(generics.ListCreateAPIView):
    """GET/POST /api/v1/transactions/"""
    serializer_class = TransactionSerializer
    filterset_class = TransactionFilter
    search_fields = ['merchant', 'description', 'note']
    ordering_fields = ['date', 'amount', 'merchant']
    ordering = ['-date']

    def get_queryset(self):
        active_workspace = get_active_workspace(self.request)
        base = Transaction.objects.select_related('category', 'account', 'recurring')
        if active_workspace:
            return base.filter(
                Q(workspace=active_workspace) |
                Q(workspace__isnull=True, user=self.request.user)
            )
        return base.filter(user=self.request.user)


class TransactionDetailView(generics.RetrieveUpdateDestroyAPIView):
    """GET/PATCH/DELETE /api/v1/transactions/<pk>/"""
    serializer_class = TransactionSerializer

    def get_queryset(self):
        active_workspace = get_active_workspace(self.request)
        if active_workspace:
            return Transaction.objects.filter(
                Q(workspace=active_workspace) |
                Q(workspace__isnull=True, user=self.request.user)
            )
        return Transaction.objects.filter(user=self.request.user)


# ── Analytics ─────────────────────────────────────────────────────────────────

class SpendingByCategoryView(APIView):
    """GET /api/v1/transactions/analytics/by-category/
    Query params: date_from, date_to
    """

    def get(self, request):
        active_workspace = get_active_workspace(request)
        if active_workspace:
            qs = Transaction.objects.filter(
                Q(workspace=active_workspace) |
                Q(workspace__isnull=True, user=request.user),
                type=TransactionType.DEBIT,
                status='completed',
            ).exclude(entry_kind=TransactionEntryKind.DEBT_PRINCIPAL)
        else:
            qs = Transaction.objects.filter(
                user=request.user,
                type=TransactionType.DEBIT,
                status='completed',
            ).exclude(entry_kind=TransactionEntryKind.DEBT_PRINCIPAL)
        date_from = request.query_params.get('date_from')
        date_to = request.query_params.get('date_to')
        if date_from:
            qs = qs.filter(date__gte=date_from)
        if date_to:
            qs = qs.filter(date__lte=date_to)

        agg = qs.values(
            'category__id', 'category__name', 'category__color'
        ).annotate(
            total=Sum('amount'),
            count=Count('id'),
        ).order_by('-total')

        grand_total = sum(row['total'] for row in agg) or 1

        data = [
            {
                'category_id': row['category__id'],
                'category_name': row['category__name'] or 'Uncategorized',
                'category_color': row['category__color'] or '#9CA3AF',
                'total': row['total'],
                'count': row['count'],
                'percentage': round(float(row['total']) / float(grand_total) * 100, 1),
            }
            for row in agg
        ]
        serializer = SpendingByCategorySerializer(data, many=True)
        return Response(serializer.data)


class MonthlyTrendView(APIView):
    """GET /api/v1/transactions/analytics/monthly-trend/
    Query params: months (default 6), date_from, date_to, group_by(day|month)
    """

    def get(self, request):
        try:
            months = max(1, int(request.query_params.get('months', 6)))
        except (TypeError, ValueError):
            months = 6

        group_by = request.query_params.get('group_by', 'month')
        if group_by not in {'day', 'month'}:
            group_by = 'month'
        trunc_fn = TruncDay if group_by == 'day' else TruncMonth

        active_workspace = get_active_workspace(request)
        if active_workspace:
            qs = Transaction.objects.filter(
                Q(workspace=active_workspace) |
                Q(workspace__isnull=True, user=request.user),
                status='completed',
            ).annotate(period=trunc_fn('date'))
        else:
            qs = Transaction.objects.filter(
                user=request.user,
                status='completed',
            ).annotate(period=trunc_fn('date'))

        date_from = request.query_params.get('date_from')
        date_to = request.query_params.get('date_to')
        if date_from:
            qs = qs.filter(date__gte=date_from)
        if date_to:
            qs = qs.filter(date__lte=date_to)

        qs = qs.filter(
            Q(type=TransactionType.CREDIT) |
            ~Q(entry_kind=TransactionEntryKind.DEBT_PRINCIPAL)
        )
        rows = qs.values('period', 'type').annotate(total=Sum('amount')).order_by('period')

        # Pivot into period → {income, expenses}
        pivot = {}
        for row in rows:
            period_value = row['period']
            if period_value is None:
                continue

            # Trunc functions may return either a date or a datetime depending on DB backend.
            if hasattr(period_value, 'date'):
                period_date = period_value.date()
            else:
                period_date = period_value

            if group_by == 'month':
                period_date = period_date.replace(day=1)

            pivot.setdefault(period_date, {'income': 0, 'expenses': 0})
            if row['type'] == TransactionType.CREDIT:
                pivot[period_date]['income'] = row['total']
            else:
                pivot[period_date]['expenses'] = row['total']

        data = [
            {
                'month': m,
                'income': vals['income'],
                'expenses': vals['expenses'],
                'net': vals['income'] - vals['expenses'],
            }
            for m, vals in sorted(pivot.items())
        ]

        if group_by == 'month':
            data = data[-months:]

        serializer = MonthlyTrendSerializer(data, many=True)
        return Response(serializer.data)


class DashboardSummaryView(APIView):
    """GET /api/v1/transactions/analytics/dashboard/
    Returns KPI stats for the current month.
    """

    def get(self, request):
        today = date.today()
        month_start = today.replace(day=1)

        active_workspace = get_active_workspace(request)
        if active_workspace:
            qs = Transaction.objects.filter(
                Q(workspace=active_workspace) |
                Q(workspace__isnull=True, user=request.user),
                status='completed',
                date__gte=month_start,
                date__lte=today,
            )
        else:
            qs = Transaction.objects.filter(
                user=request.user,
                status='completed',
                date__gte=month_start,
                date__lte=today,
            )

        monthly_spend = qs.filter(
            type=TransactionType.DEBIT
        ).exclude(
            entry_kind=TransactionEntryKind.DEBT_PRINCIPAL
        ).aggregate(total=Sum('amount'))['total'] or 0

        monthly_income = qs.filter(
            type=TransactionType.CREDIT
        ).aggregate(total=Sum('amount'))['total'] or 0

        days_elapsed = (today - month_start).days + 1
        daily_avg = round(float(monthly_spend) / days_elapsed, 2) if days_elapsed else 0

        return Response({
            'monthly_spend': monthly_spend,
            'monthly_income': monthly_income,
            'daily_average': daily_avg,
            'month': month_start,
        })
