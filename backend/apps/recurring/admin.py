from django.contrib import admin
from .models import RecurringPayment


@admin.register(RecurringPayment)
class RecurringPaymentAdmin(admin.ModelAdmin):
    list_display = ['merchant', 'user', 'amount', 'frequency', 'next_due_date', 'status']
    list_filter = ['status', 'frequency']
    search_fields = ['merchant']
