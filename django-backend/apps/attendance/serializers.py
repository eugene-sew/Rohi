"""
Serializers for Attendance app
"""
from rest_framework import serializers
from apps.attendance.models import AttendanceRecord, AttendanceReport


class AttendanceRecordSerializer(serializers.ModelSerializer):
    """Attendance record serializer"""
    member_name = serializers.CharField(source='member.name', read_only=True)
    member_phone = serializers.CharField(source='member.phone', read_only=True, allow_null=True)
    group_name = serializers.CharField(source='group.group_name', read_only=True)

    class Meta:
        model = AttendanceRecord
        fields = [
            'id', 'member', 'member_name', 'member_phone', 'group', 'group_name',
            'date', 'present', 'service_type', 'meeting_photo', 'notes',
            'created_at'
        ]
        read_only_fields = ['id', 'created_at', 'member_name', 'member_phone', 'group_name']
        # Remove unique_together validation to allow update_or_create in views
        validators = []


class AttendanceMemberItem(serializers.Serializer):
    """Single member attendance item within a mark request"""
    member_id = serializers.IntegerField()
    present = serializers.BooleanField()


class AttendanceMarkSerializer(serializers.Serializer):
    """Serializer for marking attendance (bulk operation)"""
    group = serializers.IntegerField()
    date = serializers.DateField()
    service_type = serializers.CharField(max_length=50, default='regular')
    attendance = AttendanceMemberItem(many=True)
    notes = serializers.CharField(required=False, allow_blank=True, allow_null=True)


class AttendanceReportSerializer(serializers.ModelSerializer):
    """Attendance report serializer"""
    group_name = serializers.CharField(source='group.group_name', read_only=True)

    class Meta:
        model = AttendanceReport
        fields = [
            'id', 'group', 'group_name', 'date', 'service_type',
            'total_members', 'present_count', 'absent_count',
            'attendance_percentage', 'meeting_photo', 'notes',
            'created_at'
        ]
        read_only_fields = ['id', 'created_at', 'group_name']
        # Remove unique_together validation to allow update_or_create in views
        validators = []


class ChurchServiceReportSerializer(serializers.ModelSerializer):
    """Church service report serializer"""

    class Meta:
        model = __import__('apps.attendance.models', fromlist=['ChurchServiceReport']).ChurchServiceReport
        fields = [
            'id', 'title', 'date', 'service_type', 'status',
            'physical_attendance', 'online_attendance', 'total_attendance',
            'first_timers', 'new_converts', 'tithe_payers',
            'notes', 'created_at'
        ]
        read_only_fields = ['id', 'created_at']
