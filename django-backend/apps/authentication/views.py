"""
Authentication views
"""
from rest_framework import status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework_simplejwt.tokens import RefreshToken
from django.contrib.auth import authenticate, get_user_model

User = get_user_model()
from django.core.mail import send_mail
from django.conf import settings
from drf_spectacular.utils import extend_schema, OpenApiResponse

from apps.authentication.models import PasswordResetOTP
from apps.authentication.serializers import (
    UserSerializer, UserCreateSerializer, LoginSerializer, TokenSerializer,
    ForgotPasswordSerializer, VerifyOTPSerializer, ResetPasswordSerializer,
)


@extend_schema(
    tags=['Authentication'],
    request=LoginSerializer,
    responses={
        200: TokenSerializer,
        401: OpenApiResponse(description='Invalid credentials')
    }
)
@api_view(['POST'])
@permission_classes([AllowAny])
def login_view(request):
    """
    User login endpoint - returns JWT tokens
    """
    serializer = LoginSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)
    
    user = authenticate(
        email=serializer.validated_data['email'],
        password=serializer.validated_data['password']
    )
    
    if user is None:
        return Response(
            {'success': False, 'error': {'code': 'INVALID_CREDENTIALS', 'message': 'Invalid email or password'}},
            status=status.HTTP_401_UNAUTHORIZED
        )
    
    if not user.is_active:
        return Response(
            {'success': False, 'error': {'code': 'ACCOUNT_DISABLED', 'message': 'Account is disabled'}},
            status=status.HTTP_401_UNAUTHORIZED
        )
    
    refresh = RefreshToken.for_user(user)
    
    return Response({
        'success': True,
        'data': {
            'access_token': str(refresh.access_token),
            'refresh_token': str(refresh),
            'user': UserSerializer(user).data
        }
    })


@extend_schema(
    tags=['Authentication'],
    request=UserCreateSerializer,
    responses={201: UserSerializer}
)
@api_view(['POST'])
@permission_classes([AllowAny])
def register_view(request):
    """
    User registration endpoint
    """
    serializer = UserCreateSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)
    user = serializer.save()
    
    return Response(
        {'success': True, 'data': UserSerializer(user).data},
        status=status.HTTP_201_CREATED
    )


@extend_schema(
    tags=['Authentication'],
    responses={200: UserSerializer}
)
@api_view(['GET'])
def me_view(request):
    """
    Get current user profile
    """
    return Response({
        'success': True,
        'data': UserSerializer(request.user).data
    })


# ---------------------------------------------------------------------------
# Forgot / Reset Password
# ---------------------------------------------------------------------------

@extend_schema(tags=['Authentication'], request=ForgotPasswordSerializer)
@api_view(['POST'])
@permission_classes([AllowAny])
def forgot_password_view(request):
    """
    Step 1 — generate a 6-digit OTP and email it to the user.
    Always returns 200 to avoid leaking which emails are registered.
    """
    serializer = ForgotPasswordSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)
    email = serializer.validated_data['email']

    try:
        user = User.objects.get(email=email, is_active=True)
    except User.DoesNotExist:
        # Silent success — don't reveal whether the email exists
        return Response({'success': True, 'data': {'message': 'If that email is registered, an OTP has been sent.'}})

    otp_record = PasswordResetOTP.generate_for(user)

    send_mail(
        subject='Rohi — Password Reset OTP',
        message=(
            f'Hi {user.first_name},\n\n'
            f'Your password reset code is: {otp_record.otp}\n\n'
            f'This code expires in {PasswordResetOTP.OTP_EXPIRY_MINUTES} minutes.\n'
            f'If you did not request this, please ignore this email.\n\n'
            f'— Rohi / FCC Footscray'
        ),
        from_email=settings.DEFAULT_FROM_EMAIL,
        recipient_list=[email],
        fail_silently=False,
    )

    return Response({'success': True, 'data': {'message': 'If that email is registered, an OTP has been sent.'}})


@extend_schema(tags=['Authentication'], request=VerifyOTPSerializer)
@api_view(['POST'])
@permission_classes([AllowAny])
def verify_otp_view(request):
    """
    Step 2 — verify the OTP is correct and not expired.
    Does NOT consume the OTP — that happens in reset_password_view.
    """
    serializer = VerifyOTPSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)
    email = serializer.validated_data['email']
    otp_code = serializer.validated_data['otp']

    try:
        user = User.objects.get(email=email, is_active=True)
        record = PasswordResetOTP.objects.filter(user=user, otp=otp_code).latest('created_at')
    except (User.DoesNotExist, PasswordResetOTP.DoesNotExist):
        return Response(
            {'success': False, 'error': {'code': 'INVALID_OTP', 'message': 'Invalid or expired code.'}},
            status=status.HTTP_400_BAD_REQUEST,
        )

    if not record.is_valid():
        return Response(
            {'success': False, 'error': {'code': 'EXPIRED_OTP', 'message': 'This code has expired. Please request a new one.'}},
            status=status.HTTP_400_BAD_REQUEST,
        )

    return Response({'success': True, 'data': {'message': 'OTP verified.'}})


@extend_schema(tags=['Authentication'], request=ResetPasswordSerializer)
@api_view(['POST'])
@permission_classes([AllowAny])
def reset_password_view(request):
    """
    Step 3 — verify OTP one final time, reset the password, and consume the OTP.
    """
    serializer = ResetPasswordSerializer(data=request.data)
    serializer.is_valid(raise_exception=True)
    email = serializer.validated_data['email']
    otp_code = serializer.validated_data['otp']
    new_password = serializer.validated_data['new_password']

    try:
        user = User.objects.get(email=email, is_active=True)
        record = PasswordResetOTP.objects.filter(user=user, otp=otp_code).latest('created_at')
    except (User.DoesNotExist, PasswordResetOTP.DoesNotExist):
        return Response(
            {'success': False, 'error': {'code': 'INVALID_OTP', 'message': 'Invalid or expired code.'}},
            status=status.HTTP_400_BAD_REQUEST,
        )

    if not record.is_valid():
        return Response(
            {'success': False, 'error': {'code': 'EXPIRED_OTP', 'message': 'This code has expired. Please request a new one.'}},
            status=status.HTTP_400_BAD_REQUEST,
        )

    user.set_password(new_password)
    user.save()
    record.is_used = True
    record.save()

    return Response({'success': True, 'data': {'message': 'Password reset successfully. Please log in.'}})

