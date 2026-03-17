from rest_framework import serializers
from .models import AIInsight


class AIInsightSerializer(serializers.ModelSerializer):
    is_expired = serializers.BooleanField(read_only=True)

    class Meta:
        model = AIInsight
        exclude = ['user', 'workspace']
        read_only_fields = [
            'id', 'type', 'title', 'body', 'cta_label', 'cta_url',
            'score', 'metadata', 'generated_at', 'expires_at', 'is_expired',
        ]
