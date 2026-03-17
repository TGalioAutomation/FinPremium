import uuid
from django.contrib.auth.models import AbstractBaseUser, PermissionsMixin
from django.db import models
from django.db.models import Q
from django.utils import timezone as django_timezone
from .managers import UserManager


class PlanType(models.TextChoices):
    FREE = 'free', 'Free'
    PREMIUM = 'premium', 'Premium'


class BillingCycle(models.TextChoices):
    MONTHLY = 'monthly', 'Monthly'
    ANNUAL = 'annual', 'Annual'


class SubscriptionEvent(models.TextChoices):
    UPGRADED = 'upgraded', 'Upgraded'
    DOWNGRADED = 'downgraded', 'Downgraded'
    CANCELLED = 'cancelled', 'Cancelled'
    RENEWED = 'renewed', 'Renewed'
    TRIAL_STARTED = 'trial_started', 'Trial Started'


class WorkspaceRole(models.TextChoices):
    OWNER = 'owner', 'Owner'
    ADMIN = 'admin', 'Admin'
    MEMBER = 'member', 'Member'


# ── User ─────────────────────────────────────────────────────────────────────

class User(AbstractBaseUser, PermissionsMixin):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    email = models.EmailField(unique=True)
    full_name = models.CharField(max_length=100)
    phone_number = models.CharField(max_length=20, blank=True)
    bio = models.TextField(blank=True)
    avatar = models.ImageField(upload_to='avatars/', null=True, blank=True)

    plan = models.CharField(max_length=10, choices=PlanType.choices, default=PlanType.FREE)
    billing_cycle = models.CharField(
        max_length=10, choices=BillingCycle.choices, null=True, blank=True
    )
    plan_expires_at = models.DateTimeField(null=True, blank=True)

    currency = models.CharField(max_length=3, default='USD')
    language = models.CharField(max_length=10, default='en')
    timezone = models.CharField(max_length=50, default='America/New_York')

    two_factor_enabled = models.BooleanField(default=False)
    two_factor_secret = models.TextField(blank=True)  # Fernet-encrypted TOTP secret

    is_active = models.BooleanField(default=True)
    is_staff = models.BooleanField(default=False)

    created_at = models.DateTimeField(default=django_timezone.now)
    updated_at = models.DateTimeField(auto_now=True)

    USERNAME_FIELD = 'email'
    REQUIRED_FIELDS = ['full_name']

    objects = UserManager()

    class Meta:
        db_table = 'users'

    def __str__(self):
        return f'{self.full_name} <{self.email}>'

    @property
    def is_premium(self):
        if self.plan != PlanType.PREMIUM:
            return False
        if self.plan_expires_at and self.plan_expires_at < django_timezone.now():
            return False
        return True


class Workspace(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    name = models.CharField(max_length=120)
    owner = models.ForeignKey(
        'User',
        on_delete=models.CASCADE,
        related_name='owned_workspaces',
    )
    created_at = models.DateTimeField(default=django_timezone.now)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'workspaces'
        ordering = ['-created_at']

    def __str__(self):
        return self.name


class WorkspaceMembership(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    workspace = models.ForeignKey(
        Workspace,
        on_delete=models.CASCADE,
        related_name='memberships',
    )
    user = models.ForeignKey(
        'User',
        on_delete=models.CASCADE,
        related_name='workspace_memberships',
    )
    role = models.CharField(
        max_length=10,
        choices=WorkspaceRole.choices,
        default=WorkspaceRole.MEMBER,
    )
    is_default = models.BooleanField(default=False)
    is_active = models.BooleanField(default=True)
    joined_at = models.DateTimeField(default=django_timezone.now)

    class Meta:
        db_table = 'workspace_memberships'
        unique_together = [('workspace', 'user')]
        indexes = [
            models.Index(fields=['user', 'is_active']),
            models.Index(fields=['workspace', 'role']),
        ]

    def __str__(self):
        return f'{self.user.email} @ {self.workspace.name} ({self.role})'


class WorkspaceInvitationStatus(models.TextChoices):
    PENDING = 'pending', 'Pending'
    ACCEPTED = 'accepted', 'Accepted'
    REVOKED = 'revoked', 'Revoked'


class WorkspaceInvitation(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    workspace = models.ForeignKey(
        Workspace,
        on_delete=models.CASCADE,
        related_name='invitations',
    )
    email = models.EmailField()
    role = models.CharField(
        max_length=10,
        choices=WorkspaceRole.choices,
        default=WorkspaceRole.MEMBER,
    )
    invited_by = models.ForeignKey(
        'User',
        on_delete=models.CASCADE,
        related_name='sent_workspace_invitations',
    )
    accepted_by = models.ForeignKey(
        'User',
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='accepted_workspace_invitations',
    )
    status = models.CharField(
        max_length=10,
        choices=WorkspaceInvitationStatus.choices,
        default=WorkspaceInvitationStatus.PENDING,
    )
    created_at = models.DateTimeField(default=django_timezone.now)
    last_sent_at = models.DateTimeField(default=django_timezone.now)
    responded_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        db_table = 'workspace_invitations'
        ordering = ['-created_at']
        indexes = [
            models.Index(fields=['email', 'status']),
            models.Index(fields=['workspace', 'status']),
        ]
        constraints = [
            models.UniqueConstraint(
                fields=['workspace', 'email'],
                condition=Q(status='pending'),
                name='unique_pending_workspace_invitation_per_email',
            ),
        ]

    def __str__(self):
        return f'{self.email} invited to {self.workspace.name} ({self.status})'


# ── UserSettings ─────────────────────────────────────────────────────────────

class UserSettings(models.Model):
    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name='settings')

    # Notification prefs
    notif_budget_alerts = models.BooleanField(default=True)
    notif_unusual_spending = models.BooleanField(default=True)
    notif_bill_reminders = models.BooleanField(default=True)
    notif_goal_milestones = models.BooleanField(default=True)
    notif_weekly_summary = models.BooleanField(default=True)
    notif_email = models.BooleanField(default=True)
    notif_push = models.BooleanField(default=False)

    # Display prefs
    theme = models.CharField(max_length=10, default='light')   # light | dark | system
    date_format = models.CharField(max_length=20, default='MMM DD, YYYY')
    number_format = models.CharField(max_length=10, default='1,234.56')

    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'user_settings'

    def __str__(self):
        return f'Settings({self.user.email})'


# ── OnboardingProgress ────────────────────────────────────────────────────────

class OnboardingProgress(models.Model):
    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name='onboarding')
    current_step = models.PositiveSmallIntegerField(default=1)  # 1=Welcome 2=Connect 3=Personalize 4=Done
    completed_at = models.DateTimeField(null=True, blank=True)
    skipped = models.BooleanField(default=False)
    metadata = models.JSONField(default=dict, blank=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = 'onboarding_progress'

    @property
    def is_complete(self):
        return self.completed_at is not None or self.skipped


# ── UserSession ───────────────────────────────────────────────────────────────

class UserSession(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='sessions')
    device_name = models.CharField(max_length=100, blank=True)
    ip_address = models.GenericIPAddressField(null=True, blank=True)
    user_agent = models.TextField(blank=True)
    last_active = models.DateTimeField(default=django_timezone.now)
    created_at = models.DateTimeField(default=django_timezone.now)
    expires_at = models.DateTimeField()
    revoked_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        db_table = 'user_sessions'
        indexes = [
            models.Index(fields=['user', 'expires_at']),
        ]

    @property
    def is_active(self):
        return self.revoked_at is None and self.expires_at > django_timezone.now()


# ── AuthToken (refresh / password-reset / email-verify) ──────────────────────

class AuthToken(models.Model):
    class TokenType(models.TextChoices):
        REFRESH = 'refresh', 'Refresh'
        RESET_PASSWORD = 'reset_password', 'Reset Password'
        VERIFY_EMAIL = 'verify_email', 'Verify Email'

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='auth_tokens')
    token_hash = models.TextField(unique=True)
    type = models.CharField(max_length=20, choices=TokenType.choices, default=TokenType.REFRESH)
    expires_at = models.DateTimeField()
    used_at = models.DateTimeField(null=True, blank=True)
    created_at = models.DateTimeField(default=django_timezone.now)

    class Meta:
        db_table = 'auth_tokens'

    @property
    def is_valid(self):
        return self.used_at is None and self.expires_at > django_timezone.now()


# ── SubscriptionHistory ───────────────────────────────────────────────────────

class SubscriptionHistory(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='subscription_history')
    event = models.CharField(max_length=20, choices=SubscriptionEvent.choices)
    from_plan = models.CharField(max_length=10, choices=PlanType.choices, null=True, blank=True)
    to_plan = models.CharField(max_length=10, choices=PlanType.choices)
    billing_cycle = models.CharField(
        max_length=10, choices=BillingCycle.choices, null=True, blank=True
    )
    amount_paid = models.DecimalField(max_digits=8, decimal_places=2, null=True, blank=True)
    currency = models.CharField(max_length=3, default='USD')
    payment_ref = models.CharField(max_length=100, blank=True)  # Stripe charge ID
    created_at = models.DateTimeField(default=django_timezone.now)

    class Meta:
        db_table = 'subscription_history'
        ordering = ['-created_at']
