from decimal import Decimal

from rest_framework import serializers
from .models import BankConnection, Account, PaymentMethod, DEBT_ACCOUNT_TYPES
from apps.users.workspaces import get_active_workspace
from apps.accounts.models import AccountType


class RepayDebtSerializer(serializers.Serializer):
    source_account_id = serializers.UUIDField()
    debt_account_id = serializers.UUIDField()
    amount = serializers.DecimalField(max_digits=12, decimal_places=2, required=False)
    principal_amount = serializers.DecimalField(max_digits=12, decimal_places=2, required=False)
    interest_amount = serializers.DecimalField(max_digits=12, decimal_places=2, required=False)
    fee_amount = serializers.DecimalField(max_digits=12, decimal_places=2, required=False)
    date = serializers.DateField(required=False)
    note = serializers.CharField(required=False, allow_blank=True)

    def validate(self, data):
        request = self.context['request']
        active_workspace = get_active_workspace(request)
        source_account = Account.objects.filter(id=data['source_account_id']).first()
        debt_account = Account.objects.filter(id=data['debt_account_id']).first()

        if not source_account or not debt_account:
            raise serializers.ValidationError('Invalid account.')

        def is_allowed(account: Account) -> bool:
            if active_workspace:
                return account.workspace_id == active_workspace.id or (
                    account.workspace_id is None and account.user_id == request.user.id
                )
            return account.user_id == request.user.id

        if not is_allowed(source_account) or not is_allowed(debt_account):
            raise serializers.ValidationError('Invalid account.')

        if source_account.id == debt_account.id:
            raise serializers.ValidationError('Source and debt account must be different.')

        if debt_account.account_type not in DEBT_ACCOUNT_TYPES:
            raise serializers.ValidationError('Debt account must be a supported debt account.')

        if source_account.account_type in DEBT_ACCOUNT_TYPES:
            raise serializers.ValidationError('Source account cannot be a debt account.')

        principal_amount = data.get('principal_amount')
        legacy_amount = data.get('amount')
        interest_amount = data.get('interest_amount') or Decimal('0')
        fee_amount = data.get('fee_amount') or Decimal('0')

        if principal_amount is None:
            principal_amount = legacy_amount or Decimal('0')

        components = {
            'principal_amount': principal_amount,
            'interest_amount': interest_amount,
            'fee_amount': fee_amount,
        }
        for field_name, value in components.items():
            if value < 0:
                raise serializers.ValidationError({field_name: 'Amount must be non-negative.'})

        total_amount = principal_amount + interest_amount + fee_amount
        if total_amount <= 0:
            raise serializers.ValidationError('At least one repayment amount must be positive.')

        if principal_amount > debt_account.balance:
            raise serializers.ValidationError('Principal amount cannot exceed outstanding debt balance.')

        if source_account.balance < total_amount:
            raise serializers.ValidationError('Insufficient source account balance.')

        data['source_account'] = source_account
        data['debt_account'] = debt_account
        data['principal_amount'] = principal_amount
        data['interest_amount'] = interest_amount
        data['fee_amount'] = fee_amount
        data['total_amount'] = total_amount
        return data


class BankConnectionSerializer(serializers.ModelSerializer):
    class Meta:
        model = BankConnection
        exclude = ['user', 'access_token_encrypted']
        read_only_fields = ['id', 'workspace', 'status', 'last_synced_at', 'created_at', 'updated_at']


class AccountSerializer(serializers.ModelSerializer):
    connection_provider = serializers.CharField(source='connection.provider', read_only=True)

    class Meta:
        model = Account
        exclude = ['user']
        read_only_fields = ['id', 'workspace', 'last_synced_at', 'created_at', 'updated_at']

    def validate_balance(self, value):
        if value < 0:
            raise serializers.ValidationError('Balance must be non-negative.')
        return value

    def validate_interest_rate(self, value):
        if value < 0:
            raise serializers.ValidationError('Interest rate must be non-negative.')
        return value

    def validate_original_balance(self, value):
        if value is not None and value < 0:
            raise serializers.ValidationError('Original balance must be non-negative.')
        return value

    def validate_minimum_payment(self, value):
        if value < 0:
            raise serializers.ValidationError('Minimum payment must be non-negative.')
        return value


class AccountCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Account
        fields = [
            'institution_name', 'account_name', 'account_type',
            'last4', 'balance', 'interest_rate', 'original_balance',
            'minimum_payment', 'next_due_date', 'term_months',
            'remaining_term_months', 'currency', 'color', 'is_primary',
        ]

    def create(self, validated_data):
        validated_data['user'] = self.context['request'].user
        validated_data['workspace'] = get_active_workspace(self.context['request'])
        return super().create(validated_data)


class PaymentMethodSerializer(serializers.ModelSerializer):
    class Meta:
        model = PaymentMethod
        exclude = ['user']
        read_only_fields = ['id', 'workspace', 'created_at']

    def create(self, validated_data):
        validated_data['user'] = self.context['request'].user
        validated_data['workspace'] = get_active_workspace(self.context['request'])
        return super().create(validated_data)

    def validate_account(self, value):
        if value is None:
            return value
        request = self.context['request']
        active_workspace = get_active_workspace(request)
        if active_workspace:
            is_workspace_account = value.workspace_id == active_workspace.id
            is_legacy_account = value.workspace_id is None and value.user_id == request.user.id
            if not is_workspace_account and not is_legacy_account:
                raise serializers.ValidationError('Invalid account.')
        elif value.user_id != request.user.id:
            raise serializers.ValidationError('Invalid account.')
        return value


# ── Dashboard aggregate ───────────────────────────────────────────────────────

class AccountTotalsSerializer(serializers.Serializer):
    total_assets = serializers.DecimalField(max_digits=15, decimal_places=2)
    total_credit_used = serializers.DecimalField(max_digits=15, decimal_places=2)
    total_debt_used = serializers.DecimalField(max_digits=15, decimal_places=2)
    net_balance = serializers.DecimalField(max_digits=15, decimal_places=2)
    account_count = serializers.IntegerField()
