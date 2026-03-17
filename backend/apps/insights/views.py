import logging

from django.db.models import Q
from django.utils import timezone
from rest_framework import generics, status
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import AIInsight
from .serializers import AIInsightSerializer
from apps.users.workspaces import get_active_workspace

logger = logging.getLogger(__name__)


def get_insight_queryset(request):
    active_workspace = get_active_workspace(request)
    queryset = AIInsight.objects.filter(user=request.user)
    if active_workspace:
        return queryset.filter(
            Q(workspace=active_workspace) |
            Q(workspace__isnull=True)
        )
    return queryset.filter(workspace__isnull=True)


class InsightListView(generics.ListAPIView):
    """GET /api/v1/insights/"""
    serializer_class = AIInsightSerializer
    filterset_fields = ['type', 'is_dismissed']

    def get_queryset(self):
        return get_insight_queryset(self.request).filter(
            is_dismissed=False,
        ).exclude(
            expires_at__lt=timezone.now()
        )


class InsightDismissView(APIView):
    """POST /api/v1/insights/<pk>/dismiss/"""

    def post(self, request, pk):
        insight = get_insight_queryset(request).filter(pk=pk).first()
        if not insight:
            return Response(status=status.HTTP_404_NOT_FOUND)
        insight.is_dismissed = True
        insight.save(update_fields=['is_dismissed'])
        return Response(status=status.HTTP_204_NO_CONTENT)


class InsightGenerateView(APIView):
    """POST /api/v1/insights/generate/
    Triggers async AI insight generation (Celery task).
    """

    def post(self, request):
        from .tasks import generate_insights
        active_workspace = get_active_workspace(request)
        workspace_id = str(active_workspace.id) if active_workspace else None
        try:
            task = generate_insights.delay(str(request.user.id), workspace_id)
            return Response(
                {
                    'detail': 'Insight generation queued. Check back shortly.',
                    'mode': 'async',
                    'task_id': task.id,
                },
                status=status.HTTP_202_ACCEPTED,
            )
        except Exception as exc:
            logger.warning(
                'Celery dispatch failed for insight generation; falling back to sync execution (user_id=%s, error=%s)',
                request.user.id,
                exc,
            )

        try:
            result = generate_insights(str(request.user.id), workspace_id)
            created = 0
            if isinstance(result, dict):
                created = int(result.get('insights_created') or 0)

            suffix = '' if created == 1 else 's'
            return Response(
                {
                    'detail': f'Insight generation completed immediately ({created} new insight{suffix}).',
                    'mode': 'sync',
                    'insights_created': created,
                },
                status=status.HTTP_202_ACCEPTED,
            )
        except Exception:
            logger.exception(
                'Insight generation failed in both async and sync modes',
                extra={'user_id': str(request.user.id)},
            )
            return Response(
                {'detail': 'Insight generation is temporarily unavailable. Please try again later.'},
                status=status.HTTP_503_SERVICE_UNAVAILABLE,
            )
