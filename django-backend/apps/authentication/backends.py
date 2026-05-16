"""
Custom authentication backend for email login
"""
from django.contrib.auth import get_user_model
from django.contrib.auth.backends import ModelBackend

User = get_user_model()


class EmailBackend(ModelBackend):
    """
    Custom authentication backend that allows users to log in using their email address
    """
    def authenticate(self, request, username=None, password=None, **kwargs):
        # Allow login with email field
        email = kwargs.get('email', username)
        if email is None:
            return None
        
        try:
            user = User.objects.get(email=email)
            if user.check_password(password):
                return user
        except User.DoesNotExist:
            return None
