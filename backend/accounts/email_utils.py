from django.core.mail import send_mail
from django.conf import settings


def send_otp_email(user, otp, purpose='verification'):

    if purpose == 'verification':
        subject = "DermaAI – Verify Your Email Address"
        message = f"""
Dear {user.first_name or user.username},

Welcome to DermaAI – Intelligent Skin Analysis Platform!

Your email verification code is:

    {otp}

This code expires in 10 minutes.

If you did not create a DermaAI account, please ignore this email.

Best regards,
The DermaAI Team
        """.strip()

        html_message = f"""
<!DOCTYPE html>
<html>
<head><meta charset="utf-8"></head>
<body style="margin:0;padding:0;background:#F0F7FF;font-family:'Segoe UI',Arial,sans-serif;">
  <div style="max-width:560px;margin:40px auto;background:#fff;border-radius:16px;overflow:hidden;box-shadow:0 4px 24px rgba(21,101,192,0.10);">
    <div style="background:linear-gradient(135deg,#1565C0 0%,#00ACC1 100%);padding:36px 40px;text-align:center;">
      <h1 style="color:#fff;margin:0;font-size:28px;font-weight:800;letter-spacing:-0.5px;">DermaAI</h1>
      <p style="color:rgba(255,255,255,0.85);margin:6px 0 0;font-size:14px;">Intelligent Skin Analysis Platform</p>
    </div>
    <div style="padding:40px;">
      <h2 style="color:#0D1B2A;font-size:22px;margin:0 0 12px;">Verify Your Email</h2>
      <p style="color:#546E7A;font-size:15px;line-height:1.6;margin:0 0 28px;">
        Hello <strong>{user.first_name or user.username}</strong>, welcome to DermaAI!<br>
        Use the code below to verify your email address:
      </p>
      <div style="background:#F0F7FF;border:2px dashed #BBDEFB;border-radius:12px;padding:28px;text-align:center;margin-bottom:28px;">
        <div style="font-size:42px;font-weight:900;letter-spacing:10px;color:#1565C0;font-family:monospace;">{otp}</div>
        <p style="color:#90A4AE;font-size:13px;margin:10px 0 0;">Expires in 10 minutes</p>
      </div>
      <p style="color:#90A4AE;font-size:13px;line-height:1.6;margin:0;">
        If you did not create a DermaAI account, please ignore this email.
      </p>
    </div>
    <div style="background:#F8FAFC;padding:20px 40px;border-top:1px solid #E3F2FD;text-align:center;">
      <p style="color:#B0BEC5;font-size:12px;margin:0;">© 2026 DermaAI. This is an automated message, please do not reply.</p>
    </div>
  </div>
</body>
</html>
        """.strip()

    elif purpose == 'reset':
        subject = "DermaAI – Password Reset Code"
        message = f"""
Dear {user.first_name or user.username},

You requested a password reset for your DermaAI account.

Your password reset code is:

    {otp}

This code expires in 10 minutes.

If you did not request a password reset, please ignore this email.

Best regards,
The DermaAI Team
        """.strip()

        html_message = f"""
<!DOCTYPE html>
<html>
<head><meta charset="utf-8"></head>
<body style="margin:0;padding:0;background:#F0F7FF;font-family:'Segoe UI',Arial,sans-serif;">
  <div style="max-width:560px;margin:40px auto;background:#fff;border-radius:16px;overflow:hidden;box-shadow:0 4px 24px rgba(21,101,192,0.10);">
    <div style="background:linear-gradient(135deg,#1565C0 0%,#00ACC1 100%);padding:36px 40px;text-align:center;">
      <h1 style="color:#fff;margin:0;font-size:28px;font-weight:800;">DermaAI</h1>
      <p style="color:rgba(255,255,255,0.85);margin:6px 0 0;font-size:14px;">Intelligent Skin Analysis Platform</p>
    </div>
    <div style="padding:40px;">
      <h2 style="color:#0D1B2A;font-size:22px;margin:0 0 12px;">Reset Your Password</h2>
      <p style="color:#546E7A;font-size:15px;line-height:1.6;margin:0 0 28px;">
        Hello <strong>{user.first_name or user.username}</strong>,<br>
        Use the code below to reset your password:
      </p>
      <div style="background:#FFF3E0;border:2px dashed #FFE0B2;border-radius:12px;padding:28px;text-align:center;margin-bottom:28px;">
        <div style="font-size:42px;font-weight:900;letter-spacing:10px;color:#E65100;font-family:monospace;">{otp}</div>
        <p style="color:#90A4AE;font-size:13px;margin:10px 0 0;">Expires in 10 minutes</p>
      </div>
      <p style="color:#90A4AE;font-size:13px;line-height:1.6;margin:0;">
        If you did not request this, please ignore this email. Your account is safe.
      </p>
    </div>
    <div style="background:#F8FAFC;padding:20px 40px;border-top:1px solid #E3F2FD;text-align:center;">
      <p style="color:#B0BEC5;font-size:12px;margin:0;">© 2026 DermaAI. This is an automated message, please do not reply.</p>
    </div>
  </div>
</body>
</html>
        """.strip()

    try:
        send_mail(
            subject=subject,
            message=message,
            from_email=settings.DEFAULT_FROM_EMAIL,
            recipient_list=[user.email],
            html_message=html_message,
            fail_silently=False,
        )
        return True
    except Exception as e:
        import logging
        logging.getLogger(__name__).error(f"Failed to send email: {e}")
        return False


def send_contact_notification(name, email, subject, message):
    """Send contact form notification to admin."""
    admin_subject = f"DermaAI Contact Form: {subject}"
    admin_message = f"""
New contact message received on DermaAI:

From: {name}
Email: {email}
Subject: {subject}

Message:
{message}

---
Received via DermaAI Contact Form
    """.strip()

    html_message = f"""
<!DOCTYPE html>
<html>
<head><meta charset="utf-8"></head>
<body style="margin:0;padding:0;background:#F0F7FF;font-family:'Segoe UI',Arial,sans-serif;">
  <div style="max-width:560px;margin:40px auto;background:#fff;border-radius:16px;overflow:hidden;box-shadow:0 4px 24px rgba(21,101,192,0.10);">
    <div style="background:linear-gradient(135deg,#1565C0 0%,#00ACC1 100%);padding:28px 40px;">
      <h1 style="color:#fff;margin:0;font-size:22px;font-weight:800;">📬 New Contact Message</h1>
      <p style="color:rgba(255,255,255,0.85);margin:4px 0 0;font-size:13px;">DermaAI Platform</p>
    </div>
    <div style="padding:32px 40px;">
      <table style="width:100%;border-collapse:collapse;">
        <tr>
          <td style="padding:10px 0;border-bottom:1px solid #E3F2FD;color:#90A4AE;font-size:13px;width:80px;">From</td>
          <td style="padding:10px 0;border-bottom:1px solid #E3F2FD;color:#0D1B2A;font-weight:600;">{name}</td>
        </tr>
        <tr>
          <td style="padding:10px 0;border-bottom:1px solid #E3F2FD;color:#90A4AE;font-size:13px;">Email</td>
          <td style="padding:10px 0;border-bottom:1px solid #E3F2FD;color:#1565C0;">{email}</td>
        </tr>
        <tr>
          <td style="padding:10px 0;border-bottom:1px solid #E3F2FD;color:#90A4AE;font-size:13px;">Subject</td>
          <td style="padding:10px 0;border-bottom:1px solid #E3F2FD;color:#0D1B2A;font-weight:600;">{subject}</td>
        </tr>
      </table>
      <div style="margin-top:24px;">
        <p style="color:#90A4AE;font-size:12px;text-transform:uppercase;letter-spacing:0.08em;margin:0 0 10px;">Message</p>
        <div style="background:#F0F7FF;border-left:4px solid #1565C0;padding:16px 20px;border-radius:0 8px 8px 0;color:#0D1B2A;font-size:15px;line-height:1.7;">
          {message.replace(chr(10), '<br>')}
        </div>
      </div>
    </div>
    <div style="background:#F8FAFC;padding:16px 40px;border-top:1px solid #E3F2FD;text-align:center;">
      <p style="color:#B0BEC5;font-size:12px;margin:0;">Reply directly to {email} to respond.</p>
    </div>
  </div>
</body>
</html>
    """.strip()

    try:
        send_mail(
            subject=admin_subject,
            message=admin_message,
            from_email=settings.DEFAULT_FROM_EMAIL,
            recipient_list=[settings.ADMIN_EMAIL],
            html_message=html_message,
            fail_silently=False,
        )
        return True
    except Exception as e:
        import logging
        logging.getLogger(__name__).error(f"Failed to send contact notification: {e}")
        return False


def send_welcome_email(user):
    """Send welcome email after email verification."""
    subject = "Welcome to DermaAI! 🎉"
    html_message = f"""
<!DOCTYPE html>
<html>
<head><meta charset="utf-8"></head>
<body style="margin:0;padding:0;background:#F0F7FF;font-family:'Segoe UI',Arial,sans-serif;">
  <div style="max-width:560px;margin:40px auto;background:#fff;border-radius:16px;overflow:hidden;box-shadow:0 4px 24px rgba(21,101,192,0.10);">
    <div style="background:linear-gradient(135deg,#1565C0 0%,#00ACC1 100%);padding:36px 40px;text-align:center;">
      <div style="font-size:48px;margin-bottom:12px;">🎉</div>
      <h1 style="color:#fff;margin:0;font-size:28px;font-weight:800;">Welcome to DermaAI!</h1>
      <p style="color:rgba(255,255,255,0.85);margin:6px 0 0;font-size:14px;">Your account is now verified</p>
    </div>
    <div style="padding:40px;">
      <p style="color:#0D1B2A;font-size:16px;line-height:1.7;margin:0 0 20px;">
        Hello <strong>{user.first_name or user.username}</strong>!<br><br>
        Your email has been verified and your DermaAI account is now fully active.
        You can now use our AI-powered skin analysis platform.
      </p>
      <div style="background:#E8F5E9;border-radius:10px;padding:20px;margin-bottom:24px;">
        <p style="color:#2E7D32;font-weight:700;margin:0 0 10px;">✅ What you can do now:</p>
        <ul style="color:#546E7A;margin:0;padding-left:20px;line-height:1.9;">
          <li>Upload skin images for AI analysis</li>
          <li>Get detailed condition information</li>
          <li>Download professional PDF reports</li>
          <li>Track your analysis history</li>
        </ul>
      </div>
      <p style="color:#90A4AE;font-size:13px;line-height:1.6;margin:0;">
        <strong>⚠ Remember:</strong> DermaAI is an educational tool only. Always consult a qualified dermatologist for medical advice.
      </p>
    </div>
    <div style="background:#F8FAFC;padding:20px 40px;border-top:1px solid #E3F2FD;text-align:center;">
      <p style="color:#B0BEC5;font-size:12px;margin:0;">© 2026 DermaAI. All rights reserved.</p>
    </div>
  </div>
</body>
</html>
    """.strip()

    try:
        send_mail(
            subject=subject,
            message=f"Welcome to DermaAI, {user.first_name or user.username}! Your account is now verified.",
            from_email=settings.DEFAULT_FROM_EMAIL,
            recipient_list=[user.email],
            html_message=html_message,
            fail_silently=True,
        )
    except Exception:
        pass
