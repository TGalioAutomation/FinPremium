import pytest
from unittest.mock import patch
from apps.users.models import User
from apps.insights.models import AIInsight, InsightType
from apps.insights.tasks import generate_insights
from apps.transactions.models import Transaction, TransactionType

@pytest.mark.django_db
class TestInsightsTasks:
    def test_generate_insights_large_transaction(self):
        user = User.objects.create(email='test@example.com', full_name='Test User')
        from django.utils import timezone
        
        Transaction.objects.create(
            user=user,
            date=timezone.now().date(),
            merchant='Apple Store',
            amount=1200.00,
            type=TransactionType.DEBIT,
            status='completed'
        )
        
        result = generate_insights(user.id)
        
        assert result['status'] == 'success'
        assert result['insights_created'] > 0
        assert AIInsight.objects.filter(user=user, type=InsightType.UNUSUAL_ACTIVITY).exists()
