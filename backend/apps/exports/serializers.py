from rest_framework import serializers
from .models import ExportJob


class ExportJobSerializer(serializers.ModelSerializer):
    class Meta:
        model = ExportJob
        exclude = ['user']
        read_only_fields = [
            'id', 'workspace', 'status', 'file_url', 'file_size',
            'error_msg', 'requested_at', 'completed_at',
        ]


class ExportRequestSerializer(serializers.Serializer):
    format = serializers.ChoiceField(choices=['csv', 'pdf', 'xlsx'])
    date_from = serializers.DateField(required=False)
    date_to = serializers.DateField(required=False)
    filters = serializers.DictField(required=False, default=dict)

    def validate(self, data):
        if data.get('date_from') and data.get('date_to'):
            if data['date_to'] < data['date_from']:
                raise serializers.ValidationError({'date_to': 'Must be after date_from.'})
        return data
