from rest_framework import serializers
from .models import Notification


class NotificationSerializer(serializers.ModelSerializer):
    class Meta:
        model = Notification
        exclude = ['user', 'workspace']
        read_only_fields = ['id', 'type', 'title', 'body', 'metadata', 'created_at']
