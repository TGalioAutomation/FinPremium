import uuid
from django.conf import settings
from django.db import models
from django.utils import timezone


class ExportFormat(models.TextChoices):
    CSV = 'csv', 'CSV'
    PDF = 'pdf', 'PDF'
    XLSX = 'xlsx', 'Excel'


class ExportStatus(models.TextChoices):
    QUEUED = 'queued', 'Queued'
    PROCESSING = 'processing', 'Processing'
    COMPLETED = 'completed', 'Completed'
    FAILED = 'failed', 'Failed'


class ExportJob(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    workspace = models.ForeignKey(
        'users.Workspace',
        on_delete=models.CASCADE,
        null=True,
        blank=True,
        related_name='export_jobs',
    )
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='export_jobs'
    )
    format = models.CharField(max_length=5, choices=ExportFormat.choices)
    status = models.CharField(max_length=12, choices=ExportStatus.choices, default=ExportStatus.QUEUED)
    date_from = models.DateField(null=True, blank=True)
    date_to = models.DateField(null=True, blank=True)
    # Flexible filters: category_ids, account_ids, type, etc.
    filters = models.JSONField(default=dict, blank=True)
    file_url = models.TextField(blank=True)
    file_size = models.BigIntegerField(null=True, blank=True)  # bytes
    error_msg = models.TextField(blank=True)
    requested_at = models.DateTimeField(default=timezone.now)
    completed_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        db_table = 'export_jobs'
        ordering = ['-requested_at']

    def __str__(self):
        return f'Export {self.format} ({self.status})'
