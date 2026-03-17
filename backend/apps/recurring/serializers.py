from rest_framework import serializers
from .models import RecurringPayment
from apps.users.workspaces import get_active_workspace


class RecurringPaymentSerializer(serializers.ModelSerializer):
    category_name = serializers.CharField(source='category.name', read_only=True)
    category_color = serializers.CharField(source='category.color', read_only=True)
    account_name = serializers.CharField(source='account.account_name', read_only=True)
    days_until_due = serializers.SerializerMethodField()

    class Meta:
        model = RecurringPayment
        exclude = ['user']
        read_only_fields = ['id', 'workspace', 'last_charged_at', 'created_at', 'updated_at']

    def get_days_until_due(self, obj):
        from datetime import date
        delta = obj.next_due_date - date.today()
        return delta.days

    def create(self, validated_data):
        validated_data['user'] = self.context['request'].user
        validated_data['workspace'] = get_active_workspace(self.context['request'])
        return super().create(validated_data)

    def validate_amount(self, value):
        if value <= 0:
            raise serializers.ValidationError('Amount must be positive.')
        return value

    def validate(self, attrs):
        active_workspace = get_active_workspace(self.context['request'])
        request_user = self.context['request'].user
        account = attrs.get('account')
        category = attrs.get('category')

        if active_workspace and account:
            is_workspace_account = account.workspace_id == active_workspace.id
            is_legacy_account = account.workspace_id is None and account.user_id == request_user.id
            if not is_workspace_account and not is_legacy_account:
                raise serializers.ValidationError({'account': 'Invalid account.'})
        if active_workspace and category:
            is_workspace_category = category.workspace_id == active_workspace.id
            is_legacy_category = category.workspace_id is None and category.user_id == request_user.id
            if not is_workspace_category and not is_legacy_category:
                raise serializers.ValidationError({'category': 'Invalid category.'})
        return attrs


class RecurringSummarySerializer(serializers.Serializer):
    total_monthly = serializers.DecimalField(max_digits=12, decimal_places=2)
    active_count = serializers.IntegerField()
    due_this_week = serializers.IntegerField()
