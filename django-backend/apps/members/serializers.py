"""
Serializers for Members app
"""
from rest_framework import serializers
from drf_spectacular.utils import extend_schema_field
from drf_spectacular.types import OpenApiTypes
from apps.members.models import Member


class MemberSerializer(serializers.ModelSerializer):
    """Full member serializer"""
    bacenta_name = serializers.CharField(source='bacenta.group_name', read_only=True)
    basonta_name = serializers.CharField(source='basonta.group_name', read_only=True)
    photo_display = serializers.SerializerMethodField()
    
    @extend_schema_field(OpenApiTypes.URI)
    def get_photo_display(self, obj):
        if obj.photo:
            return obj.photo.url
        return obj.photo_url
    
    class Meta:
        model = Member
        fields = [
            'id', 'first_name', 'last_name', 'name', 'role', 'dob', 'phone', 'address',
            'lat', 'lng', 'photo', 'photo_url', 'photo_display',
            'bacenta', 'bacenta_name', 'basonta', 'basonta_name', 'status',
            'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'created_at', 'updated_at', 'bacenta_name', 'basonta_name', 'photo_display', 'name']


class MemberListSerializer(serializers.ModelSerializer):
    """Lightweight serializer for member lists"""
    bacenta_name = serializers.CharField(source='bacenta.group_name', read_only=True)
    basonta_name = serializers.CharField(source='basonta.group_name', read_only=True)
    photo_display = serializers.SerializerMethodField()
    
    @extend_schema_field(OpenApiTypes.URI)
    def get_photo_display(self, obj):
        if obj.photo:
            return obj.photo.url
        return obj.photo_url
    
    class Meta:
        model = Member
        fields = ['id', 'first_name', 'last_name', 'name', 'role', 'phone', 'bacenta', 'bacenta_name', 'basonta', 'basonta_name', 'photo_display', 'status', 'lat', 'lng']


class MemberCreateSerializer(serializers.ModelSerializer):
    """Serializer for creating members"""
    
    class Meta:
        model = Member
        fields = [
            'first_name', 'last_name', 'role', 'dob', 'phone', 'address',
            'lat', 'lng', 'photo_url', 'bacenta', 'basonta', 'status'
        ]
