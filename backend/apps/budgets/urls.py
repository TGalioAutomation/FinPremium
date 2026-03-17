from django.urls import path
from .views import (
    BudgetListCreateView, BudgetDetailView,
    SavingsGoalListCreateView, SavingsGoalDetailView, SavingsGoalContributeView,
)

urlpatterns = [
    path('', BudgetListCreateView.as_view(), name='budget-list'),
    path('<uuid:pk>/', BudgetDetailView.as_view(), name='budget-detail'),
    path('goals/', SavingsGoalListCreateView.as_view(), name='goal-list'),
    path('goals/<uuid:pk>/', SavingsGoalDetailView.as_view(), name='goal-detail'),
    path('goals/<uuid:pk>/contribute/', SavingsGoalContributeView.as_view(), name='goal-contribute'),
]
