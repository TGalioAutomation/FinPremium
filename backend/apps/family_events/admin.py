from django.contrib import admin

from .models import FamilyEvent, FamilyEventChecklistItem


class FamilyEventChecklistItemInline(admin.TabularInline):
    model = FamilyEventChecklistItem
    extra = 0


@admin.register(FamilyEvent)
class FamilyEventAdmin(admin.ModelAdmin):
    list_display = ['title', 'user', 'workspace', 'event_type', 'status', 'date', 'budget']
    list_filter = ['event_type', 'status', 'date']
    search_fields = ['title', 'host_name', 'location']
    inlines = [FamilyEventChecklistItemInline]
