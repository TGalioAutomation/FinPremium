from celery import shared_task
from django.core.mail import send_mail
from django.conf import settings
from django.utils import timezone
from .models import User, WorkspaceInvitation


def _get_frontend_url():
    return getattr(settings, 'FRONTEND_URL', 'http://127.0.0.1:5173')


def _get_default_from_email():
    return getattr(settings, 'DEFAULT_FROM_EMAIL', 'no-reply@finpremium.local')

@shared_task
def send_password_reset_email(user_id, token):
    try:
        user = User.objects.get(id=user_id)
        
        # In a real app, this would be a URL to the frontend reset password page
        reset_link = f"{_get_frontend_url()}/reset-password?token={token}"
        
        subject = "Reset Your FinPremium Password"
        message = f"""
        Hello {user.full_name},
        
        You requested to reset your password. Click the link below to set a new password:
        
        {reset_link}
        
        If you didn't request this, please ignore this email.
        
        Thanks,
        The FinPremium Team
        """
        
        send_mail(
            subject=subject,
            message=message,
            from_email=_get_default_from_email(),
            recipient_list=[user.email],
            fail_silently=False,
        )
        return {"status": "success", "email": user.email}
    except User.DoesNotExist:
        return {"status": "failed", "error": "User not found"}
    except Exception as e:
        return {"status": "failed", "error": str(e)}


@shared_task
def send_workspace_invitation_email(invitation_id):
    try:
        invitation = WorkspaceInvitation.objects.select_related(
            'workspace',
            'invited_by',
        ).get(id=invitation_id)

        signup_link = f"{_get_frontend_url()}/register"
        login_link = f"{_get_frontend_url()}/login"
        subject = f"Invitation to join {invitation.workspace.name} on FinPremium"
        message = f"""
        Hello,

        {invitation.invited_by.full_name} invited you to join the workspace "{invitation.workspace.name}" on FinPremium as a {invitation.role}.

        If you already have an account, sign in here:
        {login_link}

        If you're new to FinPremium, create your account with this email address here:
        {signup_link}

        After you sign in or register with {invitation.email}, open Workspace Settings to review and accept the invitation.

        Thanks,
        The FinPremium Team
        """

        send_mail(
            subject=subject,
            message=message,
            from_email=_get_default_from_email(),
            recipient_list=[invitation.email],
            fail_silently=False,
        )
        invitation.last_sent_at = timezone.now()
        invitation.save(update_fields=['last_sent_at'])
        return {"status": "success", "email": invitation.email}
    except WorkspaceInvitation.DoesNotExist:
        return {"status": "failed", "error": "Invitation not found"}
    except Exception as e:
        return {"status": "failed", "error": str(e)}
