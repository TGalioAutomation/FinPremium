from django.urls import path
from .views import ExportJobListView, ExportRequestView, ExportJobDetailView

urlpatterns = [
    path('', ExportJobListView.as_view(), name='export-list'),
    path('request/', ExportRequestView.as_view(), name='export-request'),
    path('<uuid:pk>/', ExportJobDetailView.as_view(), name='export-detail'),
]
