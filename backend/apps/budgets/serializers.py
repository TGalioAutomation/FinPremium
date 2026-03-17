import unicodedata

from django.db.models import Sum, Q
from rest_framework import serializers
from apps.transactions.models import Transaction, TransactionType, TransactionEntryKind
from apps.accounts.models import Account, AccountType
from apps.users.workspaces import get_active_workspace
from .models import Budget, SavingsGoal


def _normalize_label(value: str | None) -> str:
    return unicodedata.normalize('NFD', value or '').encode('ascii', 'ignore').decode('ascii').lower().strip()


def _is_principal_repayment_category(value: str | None) -> bool:
    normalized = _normalize_label(value)
    return (
        'tra no' in normalized
        or 'tra gop' in normalized
        or 'debt repayment' in normalized
        or 'loan repayment' in normalized
    )


class BudgetSerializer(serializers.ModelSerializer):
    spent = serializers.SerializerMethodField()
    remaining = serializers.SerializerMethodField()
    progress_percent = serializers.SerializerMethodField()
    category_name = serializers.CharField(source='category.name', read_only=True)

    class Meta:
        model = Budget
        exclude = ['user']
        read_only_fields = ['id', 'workspace', 'status', 'created_at', 'updated_at']

    def get_spent(self, obj):
        query = Transaction.objects.filter(
            category=obj.category,
            type=TransactionType.DEBIT,
            status='completed',
            date__gte=obj.start_date,
            date__lte=obj.end_date,
        ).exclude(entry_kind=TransactionEntryKind.DEBT_PRINCIPAL)
        if obj.workspace_id:
            query = query.filter(workspace_id=obj.workspace_id)
        else:
            query = query.filter(user=obj.user)
        total = query.aggregate(total=Sum('amount'))['total'] or 0
        return total

    def get_remaining(self, obj):
        return max(float(obj.amount) - float(self.get_spent(obj)), 0)

    def get_progress_percent(self, obj):
        spent = float(self.get_spent(obj))
        limit = float(obj.amount) or 1
        return min(round(spent / limit * 100, 1), 100)

    def create(self, validated_data):
        validated_data['user'] = self.context['request'].user
        validated_data['workspace'] = get_active_workspace(self.context['request'])
        return super().create(validated_data)

    def validate(self, data):
        if data.get('end_date') and data.get('start_date'):
            if data['end_date'] <= data['start_date']:
                raise serializers.ValidationError({'end_date': 'Must be after start_date.'})
        return data

    def validate_category(self, value):
        if value and _is_principal_repayment_category(value.name):
            raise serializers.ValidationError('Debt principal repayment categories cannot be used for budgets.')
        return value


class SavingsGoalSerializer(serializers.ModelSerializer):
    progress_percent = serializers.FloatField(read_only=True)
    remaining_amount = serializers.DecimalField(max_digits=12, decimal_places=2, read_only=True)
    savings_account_name = serializers.CharField(source='savings_account.account_name', read_only=True)

    class Meta:
        model = SavingsGoal
        exclude = ['user']
        read_only_fields = ['id', 'workspace', 'created_at', 'updated_at', 'progress_percent', 'remaining_amount']

    def create(self, validated_data):
        validated_data['user'] = self.context['request'].user
        validated_data['workspace'] = get_active_workspace(self.context['request'])
        return super().create(validated_data)

    def validate_savings_account(self, value):
        if value is None:
            return value

        request_user = self.context['request'].user
        active_workspace = get_active_workspace(self.context['request'])
        if active_workspace:
            is_workspace_account = value.workspace_id == active_workspace.id
            is_legacy_account = value.workspace_id is None and value.user_id == request_user.id
            if not is_workspace_account and not is_legacy_account:
                raise serializers.ValidationError('Invalid savings account.')
        if value.account_type != AccountType.SAVINGS:
            raise serializers.ValidationError('Goal destination account must be a savings account.')
        return value


class SavingsGoalContributeSerializer(serializers.Serializer):
    amount = serializers.DecimalField(max_digits=12, decimal_places=2)
    source_account_id = serializers.UUIDField(required=False)

    def validate_amount(self, value):
        if value <= 0:
            raise serializers.ValidationError('Amount must be positive.')
        return value

    def validate_source_account_id(self, value):
        request = self.context['request']
        active_workspace = get_active_workspace(request)
        query = Account.objects.filter(id=value)
        if active_workspace:
            query = query.filter(
                Q(workspace=active_workspace) |
                Q(workspace__isnull=True, user=request.user)
            )
        else:
            query = query.filter(user=request.user)
        account_exists = query.exists()
        if not account_exists:
            raise serializers.ValidationError('Invalid source account.')
        return value
