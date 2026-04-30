from django.db.models import Q
from rest_framework import generics, status
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.users.workspaces import get_active_workspace
from .models import FamilyEvent, FamilyEventChecklistItem
from .serializers import (
    FamilyEventChecklistItemSerializer,
    FamilyEventChecklistToggleSerializer,
    FamilyEventSerializer,
    FamilyEventStatusSerializer,
)


class FamilyEventQuerysetMixin:
    def get_queryset(self):
        active_workspace = get_active_workspace(self.request)
        base = FamilyEvent.objects.prefetch_related('checklist')
        if active_workspace:
            return base.filter(
                Q(workspace=active_workspace) |
                Q(workspace__isnull=True, user=self.request.user)
            )
        return base.filter(user=self.request.user)


class FamilyEventListCreateView(FamilyEventQuerysetMixin, generics.ListCreateAPIView):
    serializer_class = FamilyEventSerializer
    pagination_class = None
    filterset_fields = ['status', 'event_type']
    search_fields = ['title', 'location', 'host_name', 'notes']
    ordering_fields = ['date', 'budget', 'created_at', 'updated_at']


class FamilyEventDetailView(FamilyEventQuerysetMixin, generics.RetrieveUpdateDestroyAPIView):
    serializer_class = FamilyEventSerializer


class FamilyEventStatusView(FamilyEventQuerysetMixin, APIView):
    def patch(self, request, pk):
        event = self.get_queryset().filter(pk=pk).first()
        if not event:
            return Response(status=status.HTTP_404_NOT_FOUND)

        serializer = FamilyEventStatusSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        event.status = serializer.validated_data['status']
        event.save(update_fields=['status', 'updated_at'])
        return Response(FamilyEventSerializer(event, context={'request': request}).data)


class FamilyEventChecklistToggleView(FamilyEventQuerysetMixin, APIView):
    def patch(self, request, pk, item_pk):
        event = self.get_queryset().filter(pk=pk).first()
        if not event:
            return Response(status=status.HTTP_404_NOT_FOUND)

        checklist_item = FamilyEventChecklistItem.objects.filter(event=event, pk=item_pk).first()
        if not checklist_item:
            return Response(status=status.HTTP_404_NOT_FOUND)

        serializer = FamilyEventChecklistToggleSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        checklist_item.done = serializer.validated_data['done']
        checklist_item.save(update_fields=['done', 'updated_at'])
        return Response(FamilyEventChecklistItemSerializer(checklist_item).data)
