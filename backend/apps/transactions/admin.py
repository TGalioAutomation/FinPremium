from django.contrib import admin
from .models import Category, Transaction


@admin.register(Category)
class CategoryAdmin(admin.ModelAdmin):
    list_display = ['name', 'user', 'color', 'is_system']
    list_filter = ['is_system']
    search_fields = ['name']


@admin.register(Transaction)
class TransactionAdmin(admin.ModelAdmin):
    list_display = ['merchant', 'amount', 'type', 'date', 'status', 'user']
    list_filter = ['type', 'status', 'date']
    search_fields = ['merchant', 'description']
    date_hierarchy = 'date'
    raw_id_fields = ['user', 'account', 'category']
