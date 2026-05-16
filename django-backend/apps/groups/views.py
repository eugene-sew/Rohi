"""
Views for Groups app
"""
from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from drf_spectacular.utils import extend_schema

from apps.groups.models import Group
from apps.groups.serializers import GroupSerializer, GroupCreateSerializer, GroupListSerializer


class GroupViewSet(viewsets.ModelViewSet):
    """
    ViewSet for Group CRUD operations
    """
    queryset = Group.objects.all()
    serializer_class = GroupSerializer
    
    def get_serializer_class(self):
        if self.action == 'list':
            return GroupListSerializer
        elif self.action == 'create':
            return GroupCreateSerializer
        return GroupSerializer
    
    @extend_schema(tags=['Groups'])
    def list(self, request, *args, **kwargs):
        """List groups led by the current user"""
        queryset = self.filter_queryset(self.get_queryset())
        
        # Security: If not staff, only show groups the user leads
        if not request.user.is_staff:
            queryset = queryset.filter(leader_user=request.user)
            
        serializer = self.get_serializer(queryset, many=True)
        return Response({'success': True, 'data': serializer.data})
    
    @extend_schema(tags=['Groups'])
    def retrieve(self, request, *args, **kwargs):
        """Get a single group by ID"""
        instance = self.get_object()
        serializer = self.get_serializer(instance)
        return Response({'success': True, 'data': serializer.data})
    
    @extend_schema(tags=['Groups'])
    def create(self, request, *args, **kwargs):
        """Create a new group"""
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        group = serializer.save(created_by=request.user)
        return Response(
            {'success': True, 'data': GroupSerializer(group).data},
            status=status.HTTP_201_CREATED
        )
    
    @extend_schema(tags=['Groups'])
    def update(self, request, *args, **kwargs):
        """Update a group"""
        partial = kwargs.pop('partial', False)
        instance = self.get_object()
        serializer = GroupCreateSerializer(instance, data=request.data, partial=partial)
        serializer.is_valid(raise_exception=True)
        group = serializer.save()
        return Response({'success': True, 'data': GroupSerializer(group).data})
    
    @extend_schema(tags=['Groups'])
    def partial_update(self, request, *args, **kwargs):
        """Partially update a group"""
        kwargs['partial'] = True
        return self.update(request, *args, **kwargs)
    
    @extend_schema(tags=['Groups'])
    def destroy(self, request, *args, **kwargs):
        """Delete a group"""
        instance = self.get_object()
        instance.delete()
        return Response({'success': True, 'message': 'Group deleted'}, status=status.HTTP_204_NO_CONTENT)
