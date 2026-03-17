from django.urls import path
from .views import (
    RecurringPaymentListCreateView, RecurringPaymentDetailView,
    RecurringPaymentPauseView, RecurringSummaryView,
)

urlpatterns = [
    path('', RecurringPaymentListCreateView.as_view(), name='recurring-list'),
    path('<uuid:pk>/', RecurringPaymentDetailView.as_view(), name='recurring-detail'),
    path('<uuid:pk>/pause/', RecurringPaymentPauseView.as_view(), name='recurring-pause'),
    path('summary/', RecurringSummaryView.as_view(), name='recurring-summary'),
]
