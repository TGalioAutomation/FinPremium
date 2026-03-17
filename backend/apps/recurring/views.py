from datetime import date, timedelta
from decimal import Decimal
from django.db.models import Sum, Q
from rest_framework import generics, status
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import RecurringPayment, RecurringStatus, RecurringFrequency
from .serializers import RecurringPaymentSerializer, RecurringSummarySerializer
from apps.users.workspaces import get_active_workspace

# Monthly multipliers for normalizing different frequencies
MONTHLY_MULTIPLIER = {
    RecurringFrequency.DAILY: Decimal('30'),
    RecurringFrequency.WEEKLY: Decimal('4.33'),
    RecurringFrequency.BIWEEKLY: Decimal('2.17'),
    RecurringFrequency.MONTHLY: Decimal('1'),
    RecurringFrequency.QUARTERLY: Decimal('0.33'),
    RecurringFrequency.YEARLY: Decimal('0.083'),
}


class RecurringPaymentListCreateView(generics.ListCreateAPIView):
    """GET/POST /api/v1/recurring/"""
    serializer_class = RecurringPaymentSerializer
    filterset_fields = ['status', 'frequency', 'category', 'account', 'auto_pay']
    search_fields = ['merchant', 'description']
    ordering_fields = ['next_due_date', 'amount', 'merchant']

    def get_queryset(self):
        active_workspace = get_active_workspace(self.request)
        base = RecurringPayment.objects.select_related('category', 'account')
        if active_workspace:
            return base.filter(
                Q(workspace=active_workspace) |
                Q(workspace__isnull=True, user=self.request.user)
            )
        return base.filter(user=self.request.user)


class RecurringPaymentDetailView(generics.RetrieveUpdateDestroyAPIView):
    """GET/PATCH/DELETE /api/v1/recurring/<pk>/"""
    serializer_class = RecurringPaymentSerializer

    def get_queryset(self):
        active_workspace = get_active_workspace(self.request)
        if active_workspace:
            return RecurringPayment.objects.filter(
                Q(workspace=active_workspace) |
                Q(workspace__isnull=True, user=self.request.user)
            )
        return RecurringPayment.objects.filter(user=self.request.user)


class RecurringPaymentPauseView(APIView):
    """POST /api/v1/recurring/<pk>/pause/"""

    def post(self, request, pk):
        active_workspace = get_active_workspace(request)
        try:
            if active_workspace:
                payment = RecurringPayment.objects.get(
                    Q(workspace=active_workspace) |
                    Q(workspace__isnull=True, user=request.user),
                    pk=pk,
                )
            else:
                payment = RecurringPayment.objects.get(pk=pk, user=request.user)
        except RecurringPayment.DoesNotExist:
            return Response(status=status.HTTP_404_NOT_FOUND)

        new_status = (
            RecurringStatus.ACTIVE
            if payment.status == RecurringStatus.PAUSED
            else RecurringStatus.PAUSED
        )
        payment.status = new_status
        payment.save(update_fields=['status'])
        return Response(RecurringPaymentSerializer(payment).data)


class RecurringSummaryView(APIView):
    """GET /api/v1/recurring/summary/"""

    def get(self, request):
        active_workspace = get_active_workspace(request)
        if active_workspace:
            active = RecurringPayment.objects.filter(
                Q(workspace=active_workspace) |
                Q(workspace__isnull=True, user=request.user),
                status=RecurringStatus.ACTIVE,
            )
        else:
            active = RecurringPayment.objects.filter(
                user=request.user, status=RecurringStatus.ACTIVE
            )
        today = date.today()
        week_end = today + timedelta(days=7)

        # Normalize all to monthly amounts
        total_monthly = sum(
            p.amount * MONTHLY_MULTIPLIER.get(p.frequency, Decimal('1'))
            for p in active
        )

        due_this_week = active.filter(
            next_due_date__gte=today,
            next_due_date__lte=week_end,
        ).count()

        data = {
            'total_monthly': round(total_monthly, 2),
            'active_count': active.count(),
            'due_this_week': due_this_week,
        }
        serializer = RecurringSummarySerializer(data)
        return Response(serializer.data)
