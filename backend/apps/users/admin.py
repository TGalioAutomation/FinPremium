from django.contrib import admin
from django.contrib.auth.admin import UserAdmin as BaseUserAdmin
from .models import (
    User,
    UserSettings,
    OnboardingProgress,
    UserSession,
    SubscriptionHistory,
    WorkspaceInvitation,
)


@admin.register(User)
class UserAdmin(BaseUserAdmin):
    ordering = ['-created_at']
    list_display = ['email', 'full_name', 'plan', 'is_active', 'created_at']
    list_filter = ['plan', 'is_active', 'is_staff']
    search_fields = ['email', 'full_name']
    fieldsets = (
        (None, {'fields': ('email', 'password')}),
        ('Personal', {'fields': ('full_name', 'phone_number', 'bio', 'avatar')}),
        ('Plan', {'fields': ('plan', 'billing_cycle', 'plan_expires_at')}),
        ('Preferences', {'fields': ('currency', 'language', 'timezone')}),
        ('Security', {'fields': ('two_factor_enabled',)}),
        ('Permissions', {'fields': ('is_active', 'is_staff', 'is_superuser', 'groups', 'user_permissions')}),
    )
    add_fieldsets = (
        (None, {
            'classes': ('wide',),
            'fields': ('email', 'full_name', 'password1', 'password2'),
        }),
    )


@admin.register(UserSettings)
class UserSettingsAdmin(admin.ModelAdmin):
    list_display = ['user', 'theme', 'updated_at']
    raw_id_fields = ['user']


@admin.register(OnboardingProgress)
class OnboardingProgressAdmin(admin.ModelAdmin):
    list_display = ['user', 'current_step', 'completed_at', 'skipped']


@admin.register(UserSession)
class UserSessionAdmin(admin.ModelAdmin):
    list_display = ['user', 'device_name', 'ip_address', 'last_active', 'revoked_at']
    list_filter = ['revoked_at']


@admin.register(SubscriptionHistory)
class SubscriptionHistoryAdmin(admin.ModelAdmin):
    list_display = ['user', 'event', 'from_plan', 'to_plan', 'amount_paid', 'created_at']
    list_filter = ['event', 'to_plan']


@admin.register(WorkspaceInvitation)
class WorkspaceInvitationAdmin(admin.ModelAdmin):
    list_display = ['email', 'workspace', 'role', 'status', 'invited_by', 'created_at', 'last_sent_at']
    list_filter = ['role', 'status']
    search_fields = ['email', 'workspace__name', 'invited_by__email']
