"""
Core exception handler for standardized API error responses
"""
from rest_framework.views import exception_handler
from rest_framework.response import Response
from rest_framework import status
import logging

logger = logging.getLogger(__name__)


def custom_exception_handler(exc, context):
    """
    Custom exception handler that returns standardized error responses
    """
    # Call DRF's default exception handler first to get the standard error response
    response = exception_handler(exc, context)
    
    if response is not None:
        # Log the exception
        logger.error(
            f"API Exception: {exc.__class__.__name__} - {str(exc)}",
            exc_info=True,
            extra={'context': context}
        )
        
        # Standardize the error response format
        error_code = get_error_code(exc)
        custom_response = {
            'success': False,
            'error': {
                'code': error_code,
                'message': get_error_message(exc, response),
                'details': response.data if isinstance(response.data, dict) else {'detail': response.data}
            }
        }
        
        return Response(custom_response, status=response.status_code)
    
    # For unhandled exceptions
    logger.exception("Unhandled exception in API", exc_info=True)
    return Response(
        {
            'success': False,
            'error': {
                'code': 'INTERNAL_SERVER_ERROR',
                'message': 'An unexpected error occurred',
                'details': {}
            }
        },
        status=status.HTTP_500_INTERNAL_SERVER_ERROR
    )


def get_error_code(exc):
    """Map exception types to error codes"""
    exception_codes = {
        'NotAuthenticated': 'UNAUTHENTICATED',
        'AuthenticationFailed': 'AUTHENTICATION_FAILED',
        'PermissionDenied': 'PERMISSION_DENIED',
        'NotFound': 'NOT_FOUND',
        'MethodNotAllowed': 'METHOD_NOT_ALLOWED',
        'ValidationError': 'VALIDATION_ERROR',
        'ParseError': 'PARSE_ERROR',
        'Throttled': 'RATE_LIMITED',
    }
    return exception_codes.get(exc.__class__.__name__, 'API_ERROR')


def get_error_message(exc, response):
    """Extract user-friendly error message"""
    if hasattr(exc, 'detail'):
        if isinstance(exc.detail, dict):
            return exc.detail.get('detail', str(exc))
        return str(exc.detail)
    return str(exc)
