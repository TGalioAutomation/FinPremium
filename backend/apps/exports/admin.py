from django.contrib import admin
from .models import ExportJob


@admin.register(ExportJob)
class ExportJobAdmin(admin.ModelAdmin):
    list_display = ['user', 'format', 'status', 'requested_at', 'completed_at']
    list_filter = ['format', 'status']
