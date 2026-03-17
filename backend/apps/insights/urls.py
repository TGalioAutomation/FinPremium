from django.urls import path
from .views import InsightListView, InsightDismissView, InsightGenerateView

urlpatterns = [
    path('', InsightListView.as_view(), name='insight-list'),
    path('generate/', InsightGenerateView.as_view(), name='insight-generate'),
    path('<uuid:pk>/dismiss/', InsightDismissView.as_view(), name='insight-dismiss'),
]
