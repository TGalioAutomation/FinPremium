from django.contrib import admin
from .models import BankConnection, Account, PaymentMethod


@admin.register(BankConnection)
class BankConnectionAdmin(admin.ModelAdmin):
    list_display = ['institution_name', 'user', 'provider', 'status', 'last_synced_at']
    list_filter = ['status', 'provider']
    search_fields = ['institution_name', 'user__email']
    exclude = ['access_token_encrypted']


@admin.register(Account)
class AccountAdmin(admin.ModelAdmin):
    list_display = ['account_name', 'institution_name', 'user', 'account_type', 'balance', 'status']
    list_filter = ['account_type', 'status']
    search_fields = ['account_name', 'institution_name', 'user__email']


@admin.register(PaymentMethod)
class PaymentMethodAdmin(admin.ModelAdmin):
    list_display = ['display_name', 'type', 'user', 'is_default']
    list_filter = ['type', 'is_default']
