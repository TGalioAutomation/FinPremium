import django_filters
from .models import Transaction, TransactionType, TransactionStatus


class TransactionFilter(django_filters.FilterSet):
    date_from = django_filters.DateFilter(field_name='date', lookup_expr='gte')
    date_to = django_filters.DateFilter(field_name='date', lookup_expr='lte')
    amount_min = django_filters.NumberFilter(field_name='amount', lookup_expr='gte')
    amount_max = django_filters.NumberFilter(field_name='amount', lookup_expr='lte')
    merchant = django_filters.CharFilter(lookup_expr='icontains')
    type = django_filters.ChoiceFilter(choices=TransactionType.choices)
    status = django_filters.ChoiceFilter(choices=TransactionStatus.choices)
    category = django_filters.UUIDFilter(field_name='category__id')
    account = django_filters.UUIDFilter(field_name='account__id')
    created_by = django_filters.UUIDFilter(field_name='user__id')
    is_recurring = django_filters.BooleanFilter()

    class Meta:
        model = Transaction
        fields = [
            'date_from', 'date_to', 'amount_min', 'amount_max',
            'merchant', 'type', 'status', 'category', 'account', 'created_by', 'is_recurring',
        ]
