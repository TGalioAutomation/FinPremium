from django.urls import path
from .views import (
    CategoryListCreateView, CategoryDetailView,
    TransactionListCreateView, TransactionDetailView,
    SpendingByCategoryView, MonthlyTrendView, DashboardSummaryView,
)
from .webhooks import PlaidWebhookView

urlpatterns = [
    path('', TransactionListCreateView.as_view(), name='transaction-list'),
    path('<uuid:pk>/', TransactionDetailView.as_view(), name='transaction-detail'),
    path('categories/', CategoryListCreateView.as_view(), name='category-list'),
    path('categories/<uuid:pk>/', CategoryDetailView.as_view(), name='category-detail'),
    path('analytics/by-category/', SpendingByCategoryView.as_view(), name='analytics-by-category'),
    path('analytics/monthly-trend/', MonthlyTrendView.as_view(), name='analytics-monthly-trend'),
    path('analytics/dashboard/', DashboardSummaryView.as_view(), name='analytics-dashboard'),
    
    # Webhooks
    path('webhooks/plaid/', PlaidWebhookView.as_view(), name='webhook-plaid'),
]
