from django.contrib import admin
from .models import UserProfile, EmailVerificationOTP, PasswordResetOTP, ContactMessage


@admin.register(UserProfile)
class UserProfileAdmin(admin.ModelAdmin):
    list_display = ['user', 'is_email_verified', 'created_at']
    list_filter = ['is_email_verified']
    search_fields = ['user__username', 'user__email']


@admin.register(EmailVerificationOTP)
class EmailVerificationOTPAdmin(admin.ModelAdmin):
    list_display = ['user', 'otp', 'is_used', 'created_at']
    list_filter = ['is_used']


@admin.register(PasswordResetOTP)
class PasswordResetOTPAdmin(admin.ModelAdmin):
    list_display = ['user', 'otp', 'is_used', 'created_at']
    list_filter = ['is_used']


@admin.register(ContactMessage)
class ContactMessageAdmin(admin.ModelAdmin):
    list_display = ['name', 'email', 'subject', 'is_read', 'created_at']
    list_filter = ['is_read']
    search_fields = ['name', 'email', 'subject']
