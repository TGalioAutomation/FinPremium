from django.core.management.base import BaseCommand
from apps.transactions.models import Category

SYSTEM_CATEGORIES = [
    {'name': 'Ăn uống', 'legacy_names': ['Food & Dining'], 'icon': 'restaurant', 'color': '#10B981'},
    {'name': 'Di chuyển', 'legacy_names': ['Transport'], 'icon': 'directions_car', 'color': '#F97316'},
    {'name': 'Mua sắm', 'legacy_names': ['Shopping'], 'icon': 'shopping_bag', 'color': '#2563EB'},
    {'name': 'Điện nước & tiện ích', 'legacy_names': ['Utilities'], 'icon': 'bolt', 'color': '#6B7280'},
    {'name': 'Giải trí', 'legacy_names': ['Entertainment'], 'icon': 'movie', 'color': '#8B5CF6'},
    {'name': 'Sức khỏe', 'legacy_names': ['Health'], 'icon': 'favorite', 'color': '#EF4444'},
    {'name': 'Du lịch', 'legacy_names': ['Travel'], 'icon': 'flight', 'color': '#0EA5E9'},
    {'name': 'Giáo dục', 'legacy_names': ['Education'], 'icon': 'school', 'color': '#D97706'},
    {'name': 'Thu nhập', 'legacy_names': ['Income'], 'icon': 'payments', 'color': '#10B981'},
    {'name': 'Tiết kiệm', 'legacy_names': ['Savings'], 'icon': 'savings', 'color': '#2563EB'},
    {'name': 'Đăng ký định kỳ', 'legacy_names': ['Subscriptions'], 'icon': 'subscriptions', 'color': '#A855F7'},
    {'name': 'Khác', 'legacy_names': ['Other'], 'icon': 'more_horiz', 'color': '#9CA3AF'},
]


class Command(BaseCommand):
    help = 'Seed system categories into the database'

    def handle(self, *args, **options):
        created = 0
        updated = 0
        target_names = [cat['name'] for cat in SYSTEM_CATEGORIES]
        for cat in SYSTEM_CATEGORIES:
            legacy_names = cat.get('legacy_names', [])
            existing = Category.objects.filter(
                user=None,
                is_system=True,
                name__in=[cat['name'], *legacy_names],
            ).order_by('name').first()
            if existing:
                changed = False
                for field, value in (
                    ('name', cat['name']),
                    ('icon', cat['icon']),
                    ('color', cat['color']),
                    ('is_system', True),
                ):
                    if getattr(existing, field) != value:
                        setattr(existing, field, value)
                        changed = True
                if changed:
                    existing.save(update_fields=['name', 'icon', 'color', 'is_system'])
                    updated += 1
            else:
                Category.objects.create(
                    name=cat['name'],
                    user=None,
                    icon=cat['icon'],
                    color=cat['color'],
                    is_system=True,
                )
                created += 1

        Category.objects.filter(
            user=None,
            is_system=True,
        ).exclude(
            name__in=target_names,
        ).delete()

        self.stdout.write(
            self.style.SUCCESS(
                f'Done. {created} new categories created, {updated} categories updated.'
            )
        )
