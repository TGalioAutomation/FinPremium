from django.urls import path
from .views import (
    AccountListCreateView, AccountDetailView, AccountTotalsView,
    BankConnectionListView, BankConnectionDeleteView,
    LinkTokenView, ExchangePublicTokenView,
    PaymentMethodListCreateView, PaymentMethodDetailView,
    DebtRepaymentView,
)

urlpatterns = [
    path('', AccountListCreateView.as_view(), name='account-list'),
    path('<uuid:pk>/', AccountDetailView.as_view(), name='account-detail'),
    path('totals/', AccountTotalsView.as_view(), name='account-totals'),
    path('connections/', BankConnectionListView.as_view(), name='connection-list'),
    path('connections/link-token/', LinkTokenView.as_view(), name='link-token'),
    path('connections/exchange/', ExchangePublicTokenView.as_view(), name='exchange-token'),
    path('connections/<uuid:pk>/', BankConnectionDeleteView.as_view(), name='connection-delete'),
    path('payment-methods/', PaymentMethodListCreateView.as_view(), name='payment-method-list'),
    path('payment-methods/<uuid:pk>/', PaymentMethodDetailView.as_view(), name='payment-method-detail'),
    path('repayments/', DebtRepaymentView.as_view(), name='account-repayments'),
]
