from __future__ import annotations

import calendar
from dataclasses import dataclass
from datetime import date, timedelta
from decimal import Decimal

from django.contrib.sessions.models import Session
from django.core.management import call_command
from django.core.management.base import BaseCommand, CommandError
from django.db import transaction
from django.utils import timezone

from apps.accounts.models import Account, AccountStatus, AccountType, PaymentMethod, PaymentMethodType
from apps.budgets.models import Budget, BudgetPeriod, BudgetStatus, GoalStatus, SavingsGoal
from apps.exports.models import ExportFormat, ExportJob, ExportStatus
from apps.insights.models import AIInsight, InsightType
from apps.notifications.models import Notification, NotificationType
from apps.recurring.models import RecurringFrequency, RecurringPayment, RecurringStatus
from apps.transactions.models import (
    Category,
    Transaction,
    TransactionEntryKind,
    TransactionStatus,
    TransactionType,
)
from apps.users.models import (
    OnboardingProgress,
    User,
    UserSettings,
    Workspace,
    WorkspaceMembership,
    WorkspaceRole,
)

try:
    from rest_framework_simplejwt.token_blacklist.models import BlacklistedToken, OutstandingToken
except Exception:  # pragma: no cover - optional app in local environments
    BlacklistedToken = None
    OutstandingToken = None


DEFAULT_PASSWORD = 'Admin@123456'


@dataclass(frozen=True)
class SeedUsers:
    owner_email: str
    member_email: str


class Command(BaseCommand):
    help = (
        'Reset demo/test data and seed a shared family workspace for '
        'tien@admin.com and phuong@admin.com.'
    )

    def add_arguments(self, parser):
        parser.add_argument('--owner-email', default='tien@admin.com')
        parser.add_argument('--member-email', default='phuong@admin.com')
        parser.add_argument('--password', default=DEFAULT_PASSWORD)
        parser.add_argument(
            '--workspace-name',
            default='Gia dinh Tien & Phuong',
            help='Display name for the shared workspace.',
        )

    def handle(self, *args, **options):
        seed_users = SeedUsers(
            owner_email=options['owner_email'].strip().lower(),
            member_email=options['member_email'].strip().lower(),
        )
        password = options['password']
        workspace_name = options['workspace_name'].strip()

        if seed_users.owner_email == seed_users.member_email:
            raise CommandError('owner-email and member-email must be different.')
        if not workspace_name:
            raise CommandError('workspace-name must not be empty.')

        with transaction.atomic():
            self._clean_database()
            call_command('seed_categories', stdout=self.stdout)
            result = self._seed_workspace(seed_users, password, workspace_name)

        self.stdout.write(self.style.SUCCESS('Seeded shared family workspace successfully.'))
        self.stdout.write(f"Workspace: {result['workspace'].name}")
        self.stdout.write(
            f"Users: {result['owner'].email}, {result['member'].email} | password: {password}"
        )
        self.stdout.write(
            'Counts: '
            f"accounts={result['account_count']}, "
            f"transactions={result['transaction_count']}, "
            f"budgets={result['budget_count']}, "
            f"recurring={result['recurring_count']}, "
            f"goals={result['goal_count']}, "
            f"notifications_per_user={result['notification_count']}, "
            f"insights_per_user={result['insight_count']}"
        )

    def _clean_database(self):
        if BlacklistedToken is not None:
            BlacklistedToken.objects.all().delete()
        if OutstandingToken is not None:
            OutstandingToken.objects.all().delete()

        Session.objects.all().delete()
        Workspace.objects.all().delete()
        User.objects.all().delete()
        Category.objects.filter(is_system=False).delete()

    def _seed_workspace(self, seed_users: SeedUsers, password: str, workspace_name: str):
        now = timezone.now()
        today = timezone.localdate()
        current_month_start = today.replace(day=1)
        previous_month_start = self._shift_month(current_month_start, -1)
        two_months_ago_start = self._shift_month(current_month_start, -2)

        owner = User.objects.create_user(
            email=seed_users.owner_email,
            full_name='Tien Nguyen',
            password=password,
            currency='VND',
            language='vi',
            timezone='Asia/Ho_Chi_Minh',
            phone_number='0901000001',
            bio='Gia dinh 5 nguoi, song cung bo me, uu tien hoc phi cho be va no xe oto.',
        )
        member = User.objects.create_user(
            email=seed_users.member_email,
            full_name='Phuong Nguyen',
            password=password,
            currency='VND',
            language='vi',
            timezone='Asia/Ho_Chi_Minh',
            phone_number='0901000002',
            bio='Quan ly chi tieu gia dinh va dong hanh cung workspace chung.',
        )

        household_metadata = {
            'household_size': 5,
            'children': [{'age_years': 2.5, 'school_fee_monthly': 2800000}],
            'living_with_parents': True,
            'car_loan_balance': 200000000,
            'office_distance_km': 5,
            'company_lunch_provided': True,
        }
        for user in (owner, member):
            UserSettings.objects.create(
                user=user,
                notif_budget_alerts=True,
                notif_unusual_spending=True,
                notif_bill_reminders=True,
                notif_goal_milestones=True,
                notif_weekly_summary=True,
                notif_email=True,
                notif_push=False,
                theme='light',
                date_format='DD/MM/YYYY',
                number_format='1,234.56',
            )
            OnboardingProgress.objects.create(
                user=user,
                current_step=4,
                completed_at=now,
                skipped=False,
                metadata=household_metadata,
            )

        workspace = Workspace.objects.create(name=workspace_name, owner=owner)
        WorkspaceMembership.objects.bulk_create(
            [
                WorkspaceMembership(
                    workspace=workspace,
                    user=owner,
                    role=WorkspaceRole.OWNER,
                    is_default=True,
                    is_active=True,
                ),
                WorkspaceMembership(
                    workspace=workspace,
                    user=member,
                    role=WorkspaceRole.ADMIN,
                    is_default=True,
                    is_active=True,
                ),
            ]
        )

        categories = {cat.name: cat for cat in Category.objects.filter(is_system=True)}
        repayment_category = categories.get('Trả nợ')
        if repayment_category is None:
            repayment_category = Category.objects.create(
                workspace=None,
                user=None,
                name='Trả nợ',
                icon='payments',
                color='#64748B',
                is_system=True,
            )
            categories['Trả nợ'] = repayment_category
        categories.update(
            {
                'Đi chợ & thực phẩm': Category.objects.create(
                    workspace=workspace,
                    user=owner,
                    name='Đi chợ & thực phẩm',
                    icon='local_grocery_store',
                    color='#10B981',
                    is_system=False,
                ),
                'Đóng góp cho bố mẹ': Category.objects.create(
                    workspace=workspace,
                    user=owner,
                    name='Đóng góp cho bố mẹ',
                    icon='home',
                    color='#2563EB',
                    is_system=False,
                ),
                'Chi phí cho bé': Category.objects.create(
                    workspace=workspace,
                    user=owner,
                    name='Chi phí cho bé',
                    icon='child_care',
                    color='#D97706',
                    is_system=False,
                ),
            }
        )

        checking = Account.objects.create(
            user=owner,
            workspace=workspace,
            institution_name='Vietcombank',
            account_name='VCB Luong Gia Dinh',
            account_type=AccountType.CHECKING,
            last4='1208',
            balance=Decimal('22400000'),
            currency='VND',
            status=AccountStatus.CONNECTED,
            color='#2563EB',
            is_primary=True,
            last_synced_at=now,
        )
        savings = Account.objects.create(
            user=owner,
            workspace=workspace,
            institution_name='MB Bank',
            account_name='Quy Du Phong',
            account_type=AccountType.SAVINGS,
            last4='8836',
            balance=Decimal('35000000'),
            currency='VND',
            status=AccountStatus.CONNECTED,
            color='#10B981',
            last_synced_at=now,
        )
        Account.objects.create(
            user=owner,
            workspace=workspace,
            institution_name='Tien mat',
            account_name='Vi Gia Dinh',
            account_type=AccountType.CASH,
            balance=Decimal('2500000'),
            currency='VND',
            status=AccountStatus.CONNECTED,
            color='#F97316',
            last_synced_at=now,
        )
        Account.objects.create(
            user=owner,
            workspace=workspace,
            institution_name='Toyota Finance',
            account_name='Du No Xe O To',
            account_type=AccountType.LOAN,
            last4='0246',
            balance=Decimal('200000000'),
            original_balance=Decimal('240000000'),
            minimum_payment=Decimal('5500000'),
            next_due_date=self._next_due_date(today, 25),
            term_months=48,
            remaining_term_months=36,
            interest_rate=Decimal('13.00'),
            currency='VND',
            status=AccountStatus.CONNECTED,
            color='#EF4444',
            last_synced_at=now,
        )

        PaymentMethod.objects.create(
            user=owner,
            workspace=workspace,
            account=checking,
            type=PaymentMethodType.DEBIT_CARD,
            display_name='VCB Debit ****1208',
            last4='1208',
            brand='Visa',
            is_default=True,
        )
        PaymentMethod.objects.create(
            user=owner,
            workspace=workspace,
            account=None,
            type=PaymentMethodType.CASH,
            display_name='Tien mat gia dinh',
            last4='',
            brand='',
            is_default=False,
        )

        recurring_items = [
            {
                'merchant': 'Hoc phi mam non',
                'description': 'Hoc phi hang thang cho be 2.5 tuoi',
                'amount': Decimal('2800000'),
                'category': categories['Chi phí cho bé'],
                'next_due_date': self._next_due_date(today, 5),
            },
            {
                'merchant': 'Tra gop xe oto',
                'description': 'Ky tra no xe oto hang thang, du no con lai 200 trieu',
                'amount': Decimal('5500000'),
                'category': repayment_category,
                'next_due_date': self._next_due_date(today, 25),
            },
            {
                'merchant': 'Gop sinh hoat cho bo me',
                'description': 'Dong gop tien an o, dien nuoc va sinh hoat chung',
                'amount': Decimal('6000000'),
                'category': categories['Đóng góp cho bố mẹ'],
                'next_due_date': self._next_due_date(today, 10),
            },
            {
                'merchant': 'Internet va dien nuoc phu',
                'description': 'Tien internet va phu phi dien nuoc hang thang',
                'amount': Decimal('1200000'),
                'category': categories['Điện nước & tiện ích'],
                'next_due_date': self._next_due_date(today, 20),
            },
            {
                'merchant': 'Tiet kiem quy khan cap',
                'description': 'Chuyen tien deu hang thang vao quy du phong',
                'amount': Decimal('4000000'),
                'category': categories['Tiết kiệm'],
                'next_due_date': self._next_due_date(today, 28),
            },
        ]
        recurring_records = {}
        for item in recurring_items:
            recurring = RecurringPayment.objects.create(
                user=owner,
                workspace=workspace,
                account=checking,
                category=item['category'],
                merchant=item['merchant'],
                description=item['description'],
                amount=item['amount'],
                frequency=RecurringFrequency.MONTHLY,
                next_due_date=item['next_due_date'],
                last_charged_at=self._last_month_day(item['next_due_date']),
                status=RecurringStatus.ACTIVE,
                auto_pay=True,
            )
            recurring_records[item['merchant']] = recurring

        transactions = []
        for month_start, salary_amount, side_income in (
            (two_months_ago_start, Decimal('27000000'), Decimal('8000000')),
            (previous_month_start, Decimal('27000000'), Decimal('8500000')),
            (current_month_start, Decimal('27000000'), Decimal('8000000')),
        ):
            transactions.extend(
                [
                    self._tx(
                        owner,
                        workspace,
                        checking,
                        categories['Thu nhập'],
                        self._visible_day(month_start, 15, today),
                        'Luong cong ty',
                        salary_amount,
                        TransactionType.CREDIT,
                        description='Luong thang cua Tien, lam cong ty cach nha 5km.',
                    ),
                    self._tx(
                        owner,
                        workspace,
                        checking,
                        categories['Thu nhập'],
                        self._visible_day(month_start, 18, today),
                        'Thu nhap bo sung cua Phuong',
                        side_income,
                        TransactionType.CREDIT,
                        description='Thu nhap part-time/onl cua Phuong.',
                    ),
                    self._tx(
                        owner,
                        workspace,
                        checking,
                        categories['Chi phí cho bé'],
                        self._visible_day(month_start, 5, today),
                        'Hoc phi mam non',
                        Decimal('2800000'),
                        TransactionType.DEBIT,
                        recurring=recurring_records['Hoc phi mam non'],
                        is_recurring=True,
                    ),
                    self._tx(
                        owner,
                        workspace,
                        checking,
                        categories['Đóng góp cho bố mẹ'],
                        self._visible_day(month_start, 10, today),
                        'Gop sinh hoat cho bo me',
                        Decimal('6000000'),
                        TransactionType.DEBIT,
                        recurring=recurring_records['Gop sinh hoat cho bo me'],
                        is_recurring=True,
                    ),
                    self._tx(
                        owner,
                        workspace,
                        checking,
                        repayment_category,
                        self._visible_day(month_start, 25 if month_start != current_month_start else 14, today),
                        'Tra gop xe oto',
                        Decimal('5500000'),
                        TransactionType.DEBIT,
                        recurring=recurring_records['Tra gop xe oto'],
                        is_recurring=True,
                        note='No goc con lai 200 trieu.',
                        entry_kind=TransactionEntryKind.DEBT_PRINCIPAL,
                    ),
                    self._tx(
                        owner,
                        workspace,
                        checking,
                        categories['Điện nước & tiện ích'],
                        self._visible_day(month_start, 20 if month_start != current_month_start else 3, today),
                        'Internet va dien nuoc phu',
                        Decimal('1200000'),
                        TransactionType.DEBIT,
                        recurring=recurring_records['Internet va dien nuoc phu'],
                        is_recurring=True,
                    ),
                    self._tx(
                        owner,
                        workspace,
                        checking,
                        categories['Đi chợ & thực phẩm'],
                        self._visible_day(month_start, 7, today),
                        'Co.opmart',
                        Decimal('1250000'),
                        TransactionType.DEBIT,
                    ),
                    self._tx(
                        owner,
                        workspace,
                        checking,
                        categories['Đi chợ & thực phẩm'],
                        self._visible_day(month_start, 14, today),
                        'Bach hoa xanh',
                        Decimal('980000'),
                        TransactionType.DEBIT,
                    ),
                    self._tx(
                        owner,
                        workspace,
                        checking,
                        categories['Di chuyển'],
                        self._visible_day(month_start, 8, today),
                        'Do xang xe',
                        Decimal('450000'),
                        TransactionType.DEBIT,
                        description='Chi phi di lam gan nha, 5km moi ngay.',
                    ),
                    self._tx(
                        owner,
                        workspace,
                        checking,
                        categories['Di chuyển'],
                        self._visible_day(month_start, 23 if month_start != current_month_start else 12, today),
                        'Gui xe va bao duong nho',
                        Decimal('320000'),
                        TransactionType.DEBIT,
                    ),
                    self._tx(
                        owner,
                        workspace,
                        checking,
                        categories['Ăn uống'],
                        self._visible_day(month_start, 12, today),
                        'An ngoai cuoi tuan',
                        Decimal('420000'),
                        TransactionType.DEBIT,
                        description='Bua trua ngay di lam da an tai cong ty, chi giu muc an ngoai thap.',
                    ),
                    self._tx(
                        owner,
                        workspace,
                        checking,
                        categories['Mua sắm'],
                        self._visible_day(month_start, 16 if month_start != current_month_start else 15, today),
                        'Do dung cho be',
                        Decimal('750000'),
                        TransactionType.DEBIT,
                    ),
                ]
            )

        transactions.extend(
            [
                self._tx(
                    owner,
                    workspace,
                    checking,
                    categories['Sức khỏe'],
                    self._visible_day(previous_month_start, 11, today),
                    'Kham nhi',
                    Decimal('650000'),
                    TransactionType.DEBIT,
                ),
                self._tx(
                    owner,
                    workspace,
                    checking,
                    categories['Sức khỏe'],
                    self._visible_day(current_month_start, 11, today),
                    'Thuoc cam va vitamin',
                    Decimal('380000'),
                    TransactionType.DEBIT,
                ),
                self._tx(
                    owner,
                    workspace,
                    checking,
                    categories['Giải trí'],
                    self._visible_day(previous_month_start, 26, today),
                    'Di choi cuoi tuan',
                    Decimal('500000'),
                    TransactionType.DEBIT,
                ),
            ]
        )
        Transaction.objects.bulk_create(transactions)

        month_end = self._month_end(current_month_start)
        Budget.objects.bulk_create(
            [
                Budget(
                    user=owner,
                    workspace=workspace,
                    category=categories['Đi chợ & thực phẩm'],
                    name='Ngan sach di cho va thuc pham',
                    amount=Decimal('8500000'),
                    period=BudgetPeriod.MONTHLY,
                    start_date=current_month_start,
                    end_date=month_end,
                    status=BudgetStatus.ON_TRACK,
                ),
                Budget(
                    user=owner,
                    workspace=workspace,
                    category=categories['Di chuyển'],
                    name='Di chuyen va xang xe',
                    amount=Decimal('2500000'),
                    period=BudgetPeriod.MONTHLY,
                    start_date=current_month_start,
                    end_date=month_end,
                    status=BudgetStatus.ON_TRACK,
                ),
                Budget(
                    user=owner,
                    workspace=workspace,
                    category=categories['Chi phí cho bé'],
                    name='Hoc phi va chi phi cho be',
                    amount=Decimal('3800000'),
                    period=BudgetPeriod.MONTHLY,
                    start_date=current_month_start,
                    end_date=month_end,
                    status=BudgetStatus.ON_TRACK,
                ),
                Budget(
                    user=owner,
                    workspace=workspace,
                    category=categories['Đóng góp cho bố mẹ'],
                    name='Dong gop sinh hoat cho bo me',
                    amount=Decimal('6000000'),
                    period=BudgetPeriod.MONTHLY,
                    start_date=current_month_start,
                    end_date=month_end,
                    status=BudgetStatus.COMPLETED,
                ),
                Budget(
                    user=owner,
                    workspace=workspace,
                    category=categories['Điện nước & tiện ích'],
                    name='Internet va dien nuoc phu',
                    amount=Decimal('1500000'),
                    period=BudgetPeriod.MONTHLY,
                    start_date=current_month_start,
                    end_date=month_end,
                    status=BudgetStatus.ON_TRACK,
                ),
            ]
        )

        SavingsGoal.objects.bulk_create(
            [
                SavingsGoal(
                    user=owner,
                    workspace=workspace,
                    savings_account=savings,
                    name='Quy khan cap gia dinh',
                    description='Du phong cho 5 nguoi trong nha, uu tien suc khoe va chi phi phat sinh.',
                    target_amount=Decimal('80000000'),
                    current_amount=Decimal('35000000'),
                    deadline=current_month_start.replace(month=12, day=31),
                    status=GoalStatus.IN_PROGRESS,
                    icon='shield',
                    color='#10B981',
                ),
                SavingsGoal(
                    user=owner,
                    workspace=workspace,
                    savings_account=savings,
                    name='Quy hoc tap cho be',
                    description='Tich luy cho hoc phi va chi phi hoc tap trong 12 thang toi.',
                    target_amount=Decimal('25000000'),
                    current_amount=Decimal('8000000'),
                    deadline=self._shift_month(current_month_start, 9).replace(day=28),
                    status=GoalStatus.IN_PROGRESS,
                    icon='school',
                    color='#D97706',
                ),
            ]
        )

        for user in (owner, member):
            Notification.objects.bulk_create(
                [
                    Notification(
                        user=user,
                        workspace=workspace,
                        type=NotificationType.BILL_REMINDER,
                        title='Ky tra no xe oto sap den han',
                        body='Khoan tra gop xe 5.500.000 VND den han vao ngay 25 hang thang.',
                        is_read=False,
                        action_url='/recurring',
                        metadata={'amount': 5500000, 'remaining_balance': 200000000},
                    ),
                    Notification(
                        user=user,
                        workspace=workspace,
                        type=NotificationType.BUDGET_ALERT,
                        title='Ngan sach thuc pham dang di dung huong',
                        body='Chi tieu mua sam thuc pham dang o muc on dinh nhờ an trua tai cong ty va di lam gan nha.',
                        is_read=False,
                        action_url='/budget',
                        metadata={'category': 'Đi chợ & thực phẩm', 'usage_percent': 53},
                    ),
                    Notification(
                        user=user,
                        workspace=workspace,
                        type=NotificationType.GOAL_MILESTONE,
                        title='Quy khan cap dat 43.8%',
                        body='Quy du phong da dat 35.000.000/80.000.000 VND.',
                        is_read=True,
                        action_url='/budget',
                        metadata={'goal': 'Quy khan cap gia dinh', 'progress_percent': 43.8},
                    ),
                    Notification(
                        user=user,
                        workspace=workspace,
                        type=NotificationType.TIP,
                        title='Giu rieng nhom chi phi song cung bo me',
                        body='Tach rieng dong gop sinh hoat se giup theo doi ro loi the khong phai tra tien thue nha.',
                        is_read=True,
                        action_url='/reports',
                        metadata={'category': 'Đóng góp cho bố mẹ'},
                    ),
                ]
            )

            AIInsight.objects.bulk_create(
                [
                    AIInsight(
                        user=user,
                        workspace=workspace,
                        type=InsightType.SPENDING_TREND,
                        title='Chi phi di chuyen dang duoc kiem soat tot',
                        body='Vi noi lam cach nha khoang 5km va bua trua da co tai cong ty, nhom chi phi di chuyen va an trua giu o muc thap so voi tong thu nhap.',
                        cta_label='Xem bao cao',
                        cta_url='/reports',
                        score=91,
                        metadata={'office_distance_km': 5, 'company_lunch': True},
                        expires_at=now + timedelta(days=30),
                    ),
                    AIInsight(
                        user=user,
                        workspace=workspace,
                        type=InsightType.BUDGET_SUGGESTION,
                        title='Nen giu ngan sach rieng cho hoc phi va chi phi cho be',
                        body='Hoc phi co dinh 2.800.000 VND/thang, nen duy tri danh muc Childcare rieng de theo doi ro hoc phi, sua, ta va do dung cho be.',
                        cta_label='Mo budget',
                        cta_url='/budget',
                        score=95,
                        metadata={'child_age_years': 2.5, 'monthly_school_fee': 2800000},
                        expires_at=now + timedelta(days=45),
                    ),
                    AIInsight(
                        user=user,
                        workspace=workspace,
                        type=InsightType.SAVING_OPPORTUNITY,
                        title='Co the tang toc dong tien tra no xe',
                        body='Neu giu muc chi tieu hien tai, gia dinh co the danh them 2-3 trieu/thang de giam du no xe oto nhanh hon ma van duy tri quy khan cap.',
                        cta_label='Xem recurring',
                        cta_url='/recurring',
                        score=88,
                        metadata={'car_loan_balance': 200000000},
                        expires_at=now + timedelta(days=30),
                    ),
                ]
            )

        ExportJob.objects.bulk_create(
            [
                ExportJob(
                    user=owner,
                    workspace=workspace,
                    format=ExportFormat.CSV,
                    status=ExportStatus.COMPLETED,
                    date_from=current_month_start,
                    date_to=today,
                    filters={'scope': 'family-monthly', 'workspace': workspace.name},
                    file_url='https://example.com/exports/family-monthly-march.csv',
                    file_size=182340,
                    requested_at=now - timedelta(days=2),
                    completed_at=now - timedelta(days=2, minutes=-4),
                ),
                ExportJob(
                    user=owner,
                    workspace=workspace,
                    format=ExportFormat.PDF,
                    status=ExportStatus.PROCESSING,
                    date_from=previous_month_start,
                    date_to=self._month_end(previous_month_start),
                    filters={'scope': 'family-summary', 'workspace': workspace.name},
                    requested_at=now - timedelta(hours=6),
                ),
            ]
        )

        return {
            'workspace': workspace,
            'owner': owner,
            'member': member,
            'account_count': Account.objects.count(),
            'transaction_count': Transaction.objects.count(),
            'budget_count': Budget.objects.count(),
            'recurring_count': RecurringPayment.objects.count(),
            'goal_count': SavingsGoal.objects.count(),
            'notification_count': Notification.objects.filter(user=owner).count(),
            'insight_count': AIInsight.objects.filter(user=owner).count(),
        }

    def _tx(
        self,
        user: User,
        workspace: Workspace,
        account: Account,
        category: Category,
        tx_date: date,
        merchant: str,
        amount: Decimal,
        tx_type: str,
        *,
        description: str = '',
        note: str = '',
        recurring: RecurringPayment | None = None,
        is_recurring: bool = False,
        entry_kind: str = TransactionEntryKind.STANDARD,
    ) -> Transaction:
        return Transaction(
            user=user,
            workspace=workspace,
            account=account,
            category=category,
            recurring=recurring,
            date=tx_date,
            merchant=merchant,
            description=description,
            amount=amount,
            type=tx_type,
            entry_kind=entry_kind,
            status=TransactionStatus.COMPLETED,
            note=note,
            is_recurring=is_recurring,
        )

    def _shift_month(self, month_start: date, delta: int) -> date:
        month_index = (month_start.year * 12 + month_start.month - 1) + delta
        year, month_zero = divmod(month_index, 12)
        return date(year, month_zero + 1, 1)

    def _month_end(self, month_start: date) -> date:
        return self._shift_month(month_start, 1) - timedelta(days=1)

    def _safe_day(self, month_start: date, day: int) -> date:
        day = min(day, calendar.monthrange(month_start.year, month_start.month)[1])
        return month_start.replace(day=day)

    def _visible_day(self, month_start: date, day: int, today: date) -> date:
        candidate = self._safe_day(month_start, day)
        if candidate.year == today.year and candidate.month == today.month and candidate > today:
            return today
        return candidate

    def _next_due_date(self, today: date, day: int) -> date:
        candidate = self._safe_day(today.replace(day=1), day)
        if candidate >= today:
            return candidate
        return self._safe_day(self._shift_month(today.replace(day=1), 1), day)

    def _last_month_day(self, due_date: date) -> date:
        previous_month = self._shift_month(due_date.replace(day=1), -1)
        return self._safe_day(previous_month, due_date.day)
