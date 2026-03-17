"""
Global pytest fixtures — dùng trong mọi test.
Import factories từ các app vào đây để tiện dùng cross-app.
"""
import pytest
from rest_framework.test import APIClient
from rest_framework_simplejwt.tokens import RefreshToken


# ── User factory import ───────────────────────────────────────────────────────
@pytest.fixture
def api_client():
    """Unauthenticated DRF API client."""
    return APIClient()


@pytest.fixture
def make_user(db):
    """
    Factory fixture tạo user.
    Dùng: user = make_user() hoặc make_user(email='x@x.com', plan='premium')
    """
    from apps.users.models import User, UserSettings, OnboardingProgress

    def _make(
        email='test@example.com',
        full_name='Test User',
        password='TestPass!1',
        plan='free',
        **kwargs,
    ):
        user = User.objects.create_user(
            email=email,
            full_name=full_name,
            password=password,
            plan=plan,
            **kwargs,
        )
        UserSettings.objects.get_or_create(user=user)
        OnboardingProgress.objects.get_or_create(user=user)
        return user

    return _make


@pytest.fixture
def user(make_user):
    """User mặc định (free plan)."""
    return make_user()


@pytest.fixture
def premium_user(make_user):
    """User premium."""
    from django.utils import timezone
    from datetime import timedelta
    return make_user(
        email='premium@example.com',
        plan='premium',
        plan_expires_at=timezone.now() + timedelta(days=30),
    )


@pytest.fixture
def other_user(make_user):
    """User thứ 2 — test ownership isolation."""
    return make_user(email='other@example.com')


@pytest.fixture
def auth_client(user):
    """APIClient đã authenticate với JWT token."""
    client = APIClient()
    refresh = RefreshToken.for_user(user)
    client.credentials(HTTP_AUTHORIZATION=f'Bearer {refresh.access_token}')
    return client


@pytest.fixture
def other_client(other_user):
    """APIClient của user khác — test data isolation."""
    client = APIClient()
    refresh = RefreshToken.for_user(other_user)
    client.credentials(HTTP_AUTHORIZATION=f'Bearer {refresh.access_token}')
    return client


# ── Shared model factories ────────────────────────────────────────────────────

@pytest.fixture
def make_category(db):
    """Tạo category (system hoặc custom)."""
    from apps.transactions.models import Category

    def _make(name='Ăn uống', color='#10B981', icon='restaurant',
              user=None, is_system=False):
        return Category.objects.create(
            name=name, color=color, icon=icon,
            user=user, is_system=is_system,
        )
    return _make


@pytest.fixture
def system_category(db):
    """System category dùng xuyên suốt test."""
    from apps.transactions.models import Category
    return Category.objects.create(
        name='Ăn uống', color='#10B981',
        icon='restaurant', is_system=True,
    )


@pytest.fixture
def make_account(db):
    """Tạo Account."""
    from apps.accounts.models import Account

    def _make(user, institution_name='Chase', account_name='Chase Checking',
              account_type='checking', balance='1000.00', last4='4242', **kwargs):
        return Account.objects.create(
            user=user,
            institution_name=institution_name,
            account_name=account_name,
            account_type=account_type,
            balance=balance,
            last4=last4,
            **kwargs,
        )
    return _make


@pytest.fixture
def account(user, make_account):
    """Account mặc định của user."""
    return make_account(user=user)


@pytest.fixture
def make_transaction(db):
    """Tạo Transaction."""
    from apps.transactions.models import Transaction
    from datetime import date

    def _make(user, merchant='Blue Bottle Coffee', amount='10.00',
              type='debit', status='completed',
              date_val=None, category=None, account=None, **kwargs):
        return Transaction.objects.create(
            user=user,
            merchant=merchant,
            amount=amount,
            type=type,
            status=status,
            date=date_val or date.today(),
            category=category,
            account=account,
            **kwargs,
        )
    return _make
