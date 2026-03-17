from django.db.models import Q
from rest_framework import generics, status
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import Notification
from .serializers import NotificationSerializer
from apps.users.workspaces import get_active_workspace


def get_notification_queryset(request):
    active_workspace = get_active_workspace(request)
    queryset = Notification.objects.filter(user=request.user)
    if active_workspace:
        return queryset.filter(
            Q(workspace=active_workspace) |
            Q(workspace__isnull=True)
        )
    return queryset


class NotificationListView(generics.ListAPIView):
    """GET /api/v1/notifications/"""
    serializer_class = NotificationSerializer
    filterset_fields = ['type', 'is_read']

    def get_queryset(self):
        return get_notification_queryset(self.request)


class NotificationMarkReadView(APIView):
    """PATCH /api/v1/notifications/<pk>/read/"""

    def patch(self, request, pk):
        notif = get_notification_queryset(request).filter(pk=pk).first()
        if not notif:
            return Response(status=status.HTTP_404_NOT_FOUND)
        notif.is_read = True
        notif.save(update_fields=['is_read'])
        return Response(NotificationSerializer(notif).data)


class NotificationMarkAllReadView(APIView):
    """POST /api/v1/notifications/mark-all-read/"""

    def post(self, request):
        get_notification_queryset(request).filter(is_read=False).update(is_read=True)
        return Response({'detail': 'All notifications marked as read.'})


class NotificationUnreadCountView(APIView):
    """GET /api/v1/notifications/unread-count/"""

    def get(self, request):
        count = get_notification_queryset(request).filter(is_read=False).count()
        return Response({'unread_count': count})
