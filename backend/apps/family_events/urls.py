from django.urls import path

from .views import (
    FamilyEventChecklistToggleView,
    FamilyEventDetailView,
    FamilyEventListCreateView,
    FamilyEventStatusView,
)


urlpatterns = [
    path('', FamilyEventListCreateView.as_view(), name='family-event-list'),
    path('<uuid:pk>/', FamilyEventDetailView.as_view(), name='family-event-detail'),
    path('<uuid:pk>/status/', FamilyEventStatusView.as_view(), name='family-event-status'),
    path(
        '<uuid:pk>/checklist/<uuid:item_pk>/',
        FamilyEventChecklistToggleView.as_view(),
        name='family-event-checklist-toggle',
    ),
]
