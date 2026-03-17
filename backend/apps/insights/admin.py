from django.contrib import admin
from .models import AIInsight


@admin.register(AIInsight)
class AIInsightAdmin(admin.ModelAdmin):
    list_display = ['title', 'type', 'user', 'score', 'is_dismissed', 'generated_at']
    list_filter = ['type', 'is_dismissed']
