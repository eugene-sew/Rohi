"""
Main URL Configuration with API v1 routing
"""
from django.urls import path, include
from rest_framework.routers import DefaultRouter
from drf_spectacular.views import SpectacularAPIView, SpectacularSwaggerView, SpectacularRedocView

from apps.groups.views import GroupViewSet
from apps.members.views import MemberViewSet
from apps.attendance.views import AttendanceViewSet, AttendanceReportViewSet, ChurchServiceReportViewSet
from apps.followups.views import FollowUpViewSet

# Create routers
router = DefaultRouter()
router.register(r'groups', GroupViewSet, basename='group')
router.register(r'members', MemberViewSet, basename='member')
router.register(r'attendance', AttendanceViewSet, basename='attendance')
router.register(r'attendance-reports', AttendanceReportViewSet, basename='attendance-report')
router.register(r'service-reports', ChurchServiceReportViewSet, basename='service-report')
router.register(r'followups', FollowUpViewSet, basename='followup')

urlpatterns = [
    # Authentication endpoints
    path('auth/', include('apps.authentication.urls')),
    
    # API v1 endpoints
    path('', include(router.urls)),
    
    # OpenAPI Schema
    path('schema/', SpectacularAPIView.as_view(), name='schema'),
    path('schema/swagger/', SpectacularSwaggerView.as_view(url_name='schema'), name='swagger-ui'),
    path('schema/redoc/', SpectacularRedocView.as_view(url_name='schema'), name='redoc'),
]
