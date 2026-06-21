import secrets
from django.contrib.auth.models import User
from rest_framework import status, generics
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework_simplejwt.tokens import RefreshToken
from rest_framework_simplejwt.exceptions import TokenError
from .serializers import UserRegistrationSerializer, UserSerializer, ContactMessageSerializer
from .models import EmailVerificationOTP, PasswordResetOTP, ContactMessage
from .email_utils import send_otp_email, send_contact_notification, send_welcome_email


class RegisterView(generics.CreateAPIView):
    serializer_class = UserRegistrationSerializer
    permission_classes = [AllowAny]

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.save()

        # Send verification OTP
        otp_obj = EmailVerificationOTP.generate_otp(user)
        email_sent = send_otp_email(user, otp_obj.otp, purpose='verification')

        return Response({
            'message': 'Account created. Please check your email for the verification code.',
            'user_id': user.id,
            'email': user.email,
            'email_sent': email_sent,
        }, status=status.HTTP_201_CREATED)


class VerifyEmailView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        user_id = request.data.get('user_id')
        otp = request.data.get('otp')

        if not user_id or not otp:
            return Response({'error': 'User ID and OTP are required.'}, status=400)

        try:
            user = User.objects.get(id=user_id)
        except User.DoesNotExist:
            return Response({'error': 'Invalid user.'}, status=400)

        try:
            otp_obj = EmailVerificationOTP.objects.filter(
                user=user, otp=otp, is_used=False
            ).latest('created_at')
        except EmailVerificationOTP.DoesNotExist:
            return Response({'error': 'Invalid verification code.'}, status=400)

        if otp_obj.is_expired():
            return Response({'error': 'Verification code has expired. Please request a new one.'}, status=400)

        # Mark verified
        otp_obj.is_used = True
        otp_obj.save()
        user.profile.is_email_verified = True
        user.profile.save()

        # Send welcome email
        send_welcome_email(user)

        # Return tokens
        refresh = RefreshToken.for_user(user)
        return Response({
            'message': 'Email verified successfully! Welcome to DermaAI.',
            'user': UserSerializer(user).data,
            'tokens': {
                'access': str(refresh.access_token),
                'refresh': str(refresh),
            }
        })


class ResendVerificationOTPView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        user_id = request.data.get('user_id')
        try:
            user = User.objects.get(id=user_id)
            if user.profile.is_email_verified:
                return Response({'error': 'Email already verified.'}, status=400)
            otp_obj = EmailVerificationOTP.generate_otp(user)
            send_otp_email(user, otp_obj.otp, purpose='verification')
            return Response({'message': 'New verification code sent to your email.'})
        except User.DoesNotExist:
            return Response({'error': 'Invalid user.'}, status=400)


class LoginView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        username = request.data.get('username') or request.data.get('email')
        password = request.data.get('password')

        if not username or not password:
            return Response({'error': 'Username and password are required.'}, status=400)

        # Support login via email
        if '@' in str(username):
            try:
                user_obj = User.objects.get(email=username)
                username = user_obj.username
            except User.DoesNotExist:
                return Response({'error': 'Invalid credentials.'}, status=401)

        from django.contrib.auth import authenticate
        user = authenticate(request, username=username, password=password)

        if not user:
            return Response({'error': 'Invalid credentials.'}, status=401)

        # Check email verification
        try:
            if not user.profile.is_email_verified:
                # Re-send OTP
                otp_obj = EmailVerificationOTP.generate_otp(user)
                send_otp_email(user, otp_obj.otp, purpose='verification')
                return Response({
                    'error': 'Email not verified.',
                    'requires_verification': True,
                    'user_id': user.id,
                    'email': user.email,
                    'message': 'A new verification code has been sent to your email.',
                }, status=403)
        except Exception:
            pass

        refresh = RefreshToken.for_user(user)
        return Response({
            'message': 'Login successful.',
            'user': UserSerializer(user).data,
            'tokens': {
                'access': str(refresh.access_token),
                'refresh': str(refresh),
            }
        })


class LogoutView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        try:
            refresh_token = request.data.get('refresh')
            if refresh_token:
                token = RefreshToken(refresh_token)
                token.blacklist()
            return Response({'message': 'Logged out successfully.'})
        except TokenError:
            return Response({'error': 'Invalid token.'}, status=400)


class UserProfileView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        return Response(UserSerializer(request.user).data)

    def put(self, request):
        serializer = UserSerializer(request.user, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(serializer.data)


class ChangePasswordView(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):
        old_password = request.data.get('old_password')
        new_password = request.data.get('new_password')

        if not request.user.check_password(old_password):
            return Response({'error': 'Current password is incorrect.'}, status=400)

        if len(new_password) < 8:
            return Response({'error': 'New password must be at least 8 characters.'}, status=400)

        request.user.set_password(new_password)
        request.user.save()
        return Response({'message': 'Password updated successfully.'})


class PasswordResetRequestView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        email = request.data.get('email')
        if not email:
            return Response({'error': 'Email is required.'}, status=400)

        try:
            user = User.objects.get(email=email)
            otp_obj = PasswordResetOTP.generate(user)
            send_otp_email(user, otp_obj.otp, purpose='reset')
            return Response({
                'message': 'Password reset code sent to your email.',
                'user_id': user.id,
            })
        except User.DoesNotExist:
            # Don't reveal if email exists
            return Response({'message': 'If this email exists, a reset code has been sent.'})


class PasswordResetVerifyOTPView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        user_id = request.data.get('user_id')
        otp = request.data.get('otp')
        new_password = request.data.get('new_password')

        if not all([user_id, otp, new_password]):
            return Response({'error': 'All fields are required.'}, status=400)

        try:
            user = User.objects.get(id=user_id)
            otp_obj = PasswordResetOTP.objects.filter(
                user=user, otp=otp, is_used=False
            ).latest('created_at')
        except (User.DoesNotExist, PasswordResetOTP.DoesNotExist):
            return Response({'error': 'Invalid reset code.'}, status=400)

        if otp_obj.is_expired():
            return Response({'error': 'Reset code has expired. Please request a new one.'}, status=400)

        if len(new_password) < 8:
            return Response({'error': 'Password must be at least 8 characters.'}, status=400)

        user.set_password(new_password)
        user.save()
        otp_obj.is_used = True
        otp_obj.save()

        return Response({'message': 'Password reset successfully. You can now login.'})


class ContactView(generics.CreateAPIView):
    serializer_class = ContactMessageSerializer
    permission_classes = [AllowAny]

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        serializer.save()

        # Send email notification to admin
        send_contact_notification(
            name=request.data.get('name'),
            email=request.data.get('email'),
            subject=request.data.get('subject'),
            message=request.data.get('message'),
        )

        return Response({'message': 'Message sent successfully.'}, status=201)
