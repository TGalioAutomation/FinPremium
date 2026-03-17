import os
from celery import Celery

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'config.settings.development')

app = Celery('finpremium')
app.config_from_object('django.conf:settings', namespace='CELERY')
app.autodiscover_tasks()

from celery.schedules import crontab

app.conf.beat_schedule = {
    'process-recurring-payments-daily': {
        'task': 'apps.recurring.tasks.process_upcoming_recurring_payments',
        'schedule': crontab(hour=0, minute=0),  # Run daily at midnight
    },
}
