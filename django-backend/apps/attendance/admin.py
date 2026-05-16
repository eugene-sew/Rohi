from django.contrib import admin
from apps.attendance.models import AttendanceRecord, AttendanceReport

@admin.register(AttendanceRecord)
class AttendanceRecordAdmin(admin.ModelAdmin):
    list_display = ['member', 'group', 'date', 'present', 'service_type', 'created_at']
    list_filter = ['present', 'service_type', 'date', 'group']
    search_fields = ['member__first_name', 'member__last_name', 'group__group_name']
    ordering = ['-date', 'group']

@admin.register(AttendanceReport)
class AttendanceReportAdmin(admin.ModelAdmin):
    list_display = ['group', 'date', 'service_type', 'total_members', 'present_count', 'attendance_percentage']
    list_filter = ['service_type', 'date', 'group']
    search_fields = ['group__group_name']
    ordering = ['-date']
