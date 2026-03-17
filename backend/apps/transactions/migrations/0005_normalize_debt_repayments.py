from django.db import migrations


def _normalize(value: str) -> str:
    return (value or '').strip().lower()


def _is_repayment_like(merchant: str, description: str, category_name: str) -> bool:
    haystack = ' '.join([merchant or '', description or '', category_name or '']).lower()
    return (
        'debt repayment' in haystack
        or 'debt payment' in haystack
        or 'tra no' in haystack
        or 'trả nợ' in haystack
        or 'tra gop' in haystack
        or 'trả góp' in haystack
    )


def forwards(apps, schema_editor):
    Category = apps.get_model('transactions', 'Category')
    Transaction = apps.get_model('transactions', 'Transaction')

    repayment_category, _ = Category.objects.get_or_create(
        user=None,
        workspace=None,
        name='Trả nợ',
        defaults={
            'icon': 'payments',
            'color': '#64748B',
            'is_system': True,
        },
    )

    for tx in Transaction.objects.select_related('category').all():
        category_name = tx.category.name if tx.category_id else ''
        if not _is_repayment_like(tx.merchant, tx.description, category_name):
            continue

        tx.entry_kind = 'debt_principal'
        tx.category = repayment_category
        if _normalize(tx.merchant) == 'debt repayment':
            tx.merchant = 'Trả nợ'
        tx.save(update_fields=['entry_kind', 'category', 'merchant'])


def backwards(apps, schema_editor):
    Transaction = apps.get_model('transactions', 'Transaction')
    Transaction.objects.filter(entry_kind='debt_principal').update(entry_kind='standard')


class Migration(migrations.Migration):

    dependencies = [
        ('accounts', '0006_backfill_installment_loans'),
        ('transactions', '0004_transaction_entry_kind_and_more'),
    ]

    operations = [
        migrations.RunPython(forwards, backwards),
    ]
