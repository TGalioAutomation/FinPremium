from rest_framework import serializers

from apps.users.workspaces import get_active_workspace
from .models import FamilyEvent, FamilyEventChecklistItem, FamilyEventChecklistKey


class FamilyEventChecklistItemSerializer(serializers.ModelSerializer):
    class Meta:
        model = FamilyEventChecklistItem
        fields = ['id', 'key', 'done']
        read_only_fields = ['id', 'key']


class FamilyEventSerializer(serializers.ModelSerializer):
    checklist = FamilyEventChecklistItemSerializer(many=True, read_only=True)

    class Meta:
        model = FamilyEvent
        exclude = ['user']
        read_only_fields = ['id', 'workspace', 'status', 'created_at', 'updated_at', 'checklist']

    def create(self, validated_data):
        validated_data['user'] = self.context['request'].user
        validated_data['workspace'] = get_active_workspace(self.context['request'])
        event = super().create(validated_data)
        FamilyEventChecklistItem.objects.bulk_create(
            [
                FamilyEventChecklistItem(event=event, key=key)
                for key in FamilyEventChecklistKey.values
            ]
        )
        return event

    def validate_title(self, value):
        title = value.strip()
        if not title:
            raise serializers.ValidationError('Title is required.')
        return title

    def validate_host_name(self, value):
        host_name = value.strip()
        if not host_name:
            raise serializers.ValidationError('Host name is required.')
        return host_name

    def validate_location(self, value):
        return value.strip()

    def validate_notes(self, value):
        return value.strip()

    def validate_attendee_names(self, value):
        if not isinstance(value, list):
            raise serializers.ValidationError('Attendees must be a list.')

        normalized = []
        seen = set()
        for item in value:
            if not isinstance(item, str):
                raise serializers.ValidationError('Attendee names must be strings.')
            attendee = item.strip()
            if not attendee or attendee in seen:
                continue
            seen.add(attendee)
            normalized.append(attendee)
        return normalized

    def validate_budget(self, value):
        if value < 0:
            raise serializers.ValidationError('Budget must be non-negative.')
        return value


class FamilyEventStatusSerializer(serializers.Serializer):
    status = serializers.ChoiceField(choices=FamilyEvent._meta.get_field('status').choices)


class FamilyEventChecklistToggleSerializer(serializers.Serializer):
    done = serializers.BooleanField()
