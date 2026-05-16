"""
Serializers for Groups app
"""
from rest_framework import serializers
from drf_spectacular.utils import extend_schema_field
from drf_spectacular.types import OpenApiTypes
from apps.groups.models import Group


class GroupSerializer(serializers.ModelSerializer):
    """Group serializer with computed stats"""
    stats = serializers.SerializerMethodField()
    member_count = serializers.SerializerMethodField()
    leader_name = serializers.ReadOnlyField()
    
    @extend_schema_field(OpenApiTypes.OBJECT)
    def get_stats(self, obj):
        return obj.stats
    
    @extend_schema_field(OpenApiTypes.INT)
    def get_member_count(self, obj):
        return obj.member_count()  # member_count is a method, not a property
    
    class Meta:
        model = Group
        fields = [
            'id', 'group_name', 'leader', 'leader_name', 'type', 'meeting_day',
            'description', 'banner_url', 'stats', 'member_count',
            'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'created_at', 'updated_at', 'stats', 'member_count', 'leader_name']


class GroupCreateSerializer(serializers.ModelSerializer):
    """Serializer for creating groups"""

    class Meta:
        model = Group
        fields = ['group_name', 'leader', 'type', 'meeting_day', 'description', 'banner_url']


class GroupListSerializer(serializers.ModelSerializer):
    """Lightweight serializer for group lists"""
    stats = serializers.SerializerMethodField()
    leader_name = serializers.ReadOnlyField()
    
    @extend_schema_field(OpenApiTypes.OBJECT)
    def get_stats(self, obj):
        return obj.stats
    
    class Meta:
        model = Group
        fields = ['id', 'group_name', 'leader', 'leader_name', 'type', 'meeting_day', 'banner_url', 'stats']
