import logging

from django.db.models import Q
from rest_framework import generics, status
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import ExportJob
from .serializers import ExportJobSerializer, ExportRequestSerializer
from apps.users.workspaces import get_active_workspace

logger = logging.getLogger(__name__)


class ExportJobListView(generics.ListAPIView):
    """GET /api/v1/exports/"""
    serializer_class = ExportJobSerializer

    def get_queryset(self):
        active_workspace = get_active_workspace(self.request)
        if active_workspace:
            return ExportJob.objects.filter(
                Q(workspace=active_workspace) |
                Q(workspace__isnull=True, user=self.request.user)
            )
        return ExportJob.objects.filter(user=self.request.user)


class ExportRequestView(APIView):
    """POST /api/v1/exports/request/"""

    def post(self, request):
        serializer = ExportRequestSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data
        active_workspace = get_active_workspace(request)

        job = ExportJob.objects.create(
            user=request.user,
            workspace=active_workspace,
            format=data['format'],
            date_from=data.get('date_from'),
            date_to=data.get('date_to'),
            filters=data.get('filters', {}),
        )
        
        from .tasks import process_export

        try:
            process_export.delay(str(job.id))
        except Exception as exc:
            # Local/dev environments may not run a Celery broker.
            # Fall back to direct execution so the request stays functional.
            logger.warning(
                'Export queue unavailable, processing export synchronously.',
                exc_info=exc,
            )
            process_export(str(job.id))

        job.refresh_from_db()
        
        return Response(ExportJobSerializer(job).data, status=status.HTTP_201_CREATED)


class ExportJobDetailView(generics.RetrieveAPIView):
    """GET /api/v1/exports/<pk>/ — poll job status"""
    serializer_class = ExportJobSerializer

    def get_queryset(self):
        active_workspace = get_active_workspace(self.request)
        if active_workspace:
            return ExportJob.objects.filter(
                Q(workspace=active_workspace) |
                Q(workspace__isnull=True, user=self.request.user)
            )
        return ExportJob.objects.filter(user=self.request.user)
