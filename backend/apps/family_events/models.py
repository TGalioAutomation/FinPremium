import uuid

from django.conf import settings
from django.db import models
from django.utils import timezone


class FamilyEventStatus(models.TextChoices):
    PLANNING = 'planning', 'Planning'
    BOOKING = 'booking', 'Booking'
    READY = 'ready', 'Ready'
    COMPLETED = 'completed', 'Completed'


class FamilyEventType(models.TextChoices):
    BIRTHDAY = 'birthday', 'Birthday'
    ANNIVERSARY = 'anniversary', 'Anniversary'
    TRIP = 'trip', 'Family Trip'
    GATHERING = 'gathering', 'Family Gathering'
    SCHOOL = 'school', 'School Event'
    OTHER = 'other', 'Other'


class FamilyEventChecklistKey(models.TextChoices):
    GUEST_LIST = 'guest_list', 'Guest list'
    BUDGET = 'budget', 'Budget locked'
    VENUE = 'venue', 'Venue confirmed'
    FOOD = 'food', 'Food planned'
    REMINDERS = 'reminders', 'Reminders sent'


class FamilyEvent(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    workspace = models.ForeignKey(
        'users.Workspace',
        on_delete=models.CASCADE,
        null=True,
        blank=True,
        related_name='family_events',
    )
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='family_events'
    )
    title = models.CharField(max_length=160)
    event_type = models.CharField(max_length=20, choices=FamilyEventType.choices)
    status = models.CharField(
        max_length=20, choices=FamilyEventStatus.choices, default=FamilyEventStatus.PLANNING
    )
    date = models.DateField()
    location = models.CharField(max_length=160, blank=True)
    budget = models.DecimalField(max_digits=12, decimal_places=2, default=0)
    host_name = models.CharField(max_length=120)
    attendee_names = models.JSONField(default=list, blank=True)
    notes = models.TextField(blank=True)
    created_at = models.DateTimeField(default=timezone.now)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'family_events'
        ordering = ['date', 'created_at']
        indexes = [
            models.Index(fields=['user', 'date']),
            models.Index(fields=['workspace', 'date']),
            models.Index(fields=['status']),
        ]

    def __str__(self):
        return f'{self.title} ({self.date})'


class FamilyEventChecklistItem(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    event = models.ForeignKey(
        FamilyEvent,
        on_delete=models.CASCADE,
        related_name='checklist',
    )
    key = models.CharField(max_length=20, choices=FamilyEventChecklistKey.choices)
    done = models.BooleanField(default=False)
    created_at = models.DateTimeField(default=timezone.now)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'family_event_checklist_items'
        unique_together = [('event', 'key')]
        ordering = ['created_at']

    def __str__(self):
        return f'{self.event.title}: {self.key}'
