"""
Serializers for Follow-ups app
"""
from rest_framework import serializers
from apps.followups.models import FollowUp


class FollowUpSerializer(serializers.ModelSerializer):
    """Follow-up serializer"""
    member_name = serializers.CharField(source='member.name', read_only=True)
    member_phone = serializers.CharField(source='member.phone', read_only=True)
    status_display = serializers.CharField(source='get_status_display', read_only=True)
    priority_display = serializers.CharField(source='get_priority_display', read_only=True)
    
    class Meta:
        model = FollowUp
        fields = [
            'id', 'member', 'member_name', 'member_phone',
            'reason', 'method', 'priority', 'priority_display',
            'status', 'status_display', 'report', 'completed_method',
            'due_date', 'completed_date', 'created_at', 'updated_at',
            'created_by', 'assigned_to'
        ]
        read_only_fields = [
            'id', 'created_at', 'updated_at', 'member_name',
            'member_phone', 'status_display', 'priority_display'
        ]


class FollowUpCreateSerializer(serializers.ModelSerializer):
    """Serializer for creating follow-ups"""
    
    class Meta:
        model = FollowUp
        fields = [
            'member', 'reason', 'method', 'priority', 'due_date', 
            'assigned_to', 'status', 'report', 'completed_method', 'completed_date'
        ]
        extra_kwargs = {
            'reason': {'required': False},
        }


class FollowUpCompleteSerializer(serializers.Serializer):
    """Serializer for completing a follow-up"""
    report = serializers.CharField()
    completed_method = serializers.CharField(required=False, allow_blank=True)
