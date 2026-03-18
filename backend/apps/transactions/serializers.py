from rest_framework import serializers
from .models import Category, Transaction
from apps.users.workspaces import get_active_workspace


class CategorySerializer(serializers.ModelSerializer):
    class Meta:
        model = Category
        fields = ['id', 'name', 'icon', 'color', 'is_system', 'created_at']
        read_only_fields = ['id', 'is_system', 'created_at']

    def create(self, validated_data):
        validated_data['user'] = self.context['request'].user
        validated_data['workspace'] = get_active_workspace(self.context['request'])
        validated_data['is_system'] = False
        return super().create(validated_data)


class TransactionSerializer(serializers.ModelSerializer):
    category_name = serializers.CharField(source='category.name', read_only=True)
    category_color = serializers.CharField(source='category.color', read_only=True)
    account_name = serializers.CharField(source='account.account_name', read_only=True)
    account_currency = serializers.CharField(source='account.currency', read_only=True)
    created_by_name = serializers.CharField(source='user.full_name', read_only=True)
    created_by_email = serializers.EmailField(source='user.email', read_only=True)
    signed_amount = serializers.DecimalField(
        max_digits=12, decimal_places=2, read_only=True
    )

    class Meta:
        model = Transaction
        exclude = ['user']
        read_only_fields = ['id', 'workspace', 'created_at', 'updated_at', 'signed_amount']

    def create(self, validated_data):
        validated_data['user'] = self.context['request'].user
        validated_data['workspace'] = get_active_workspace(self.context['request'])
        return super().create(validated_data)

    def validate_amount(self, value):
        if value <= 0:
            raise serializers.ValidationError('Amount must be positive.')
        return value

    def validate(self, data):
        active_workspace = get_active_workspace(self.context['request'])
        request_user = self.context['request'].user
        # Ensure account belongs to active workspace
        account = data.get('account')
        if account and active_workspace:
            is_workspace_account = account.workspace_id == active_workspace.id
            is_legacy_account = account.workspace_id is None and account.user_id == request_user.id
            if not is_workspace_account and not is_legacy_account:
                raise serializers.ValidationError({'account': 'Invalid account.'})
        # Ensure category belongs to user or is a system category
        category = data.get('category')
        if category and not category.is_system and active_workspace:
            is_workspace_category = category.workspace_id == active_workspace.id
            is_legacy_category = category.workspace_id is None and category.user_id == request_user.id
            if not is_workspace_category and not is_legacy_category:
                raise serializers.ValidationError({'category': 'Invalid category.'})
        return data


# ── Aggregates (for Reports / Dashboard) ─────────────────────────────────────

class SpendingByCategorySerializer(serializers.Serializer):
    category_id = serializers.UUIDField()
    category_name = serializers.CharField()
    category_color = serializers.CharField()
    total = serializers.DecimalField(max_digits=12, decimal_places=2)
    count = serializers.IntegerField()
    percentage = serializers.FloatField()


class MonthlyTrendSerializer(serializers.Serializer):
    month = serializers.DateField()
    income = serializers.DecimalField(max_digits=12, decimal_places=2)
    expenses = serializers.DecimalField(max_digits=12, decimal_places=2)
    net = serializers.DecimalField(max_digits=12, decimal_places=2)
