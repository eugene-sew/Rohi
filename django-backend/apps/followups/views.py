"""
Views for Follow-ups app
"""
from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from drf_spectacular.utils import extend_schema

from apps.followups.models import FollowUp
from apps.followups.serializers import (
    FollowUpSerializer, FollowUpCreateSerializer, FollowUpCompleteSerializer
)


from core.pagination import StandardResultsSetPagination
from rest_framework import filters


class FollowUpViewSet(viewsets.ModelViewSet):
    """
    ViewSet for Follow-up CRUD operations
    """
    queryset = FollowUp.objects.select_related('member', 'created_by', 'assigned_to').all()
    serializer_class = FollowUpSerializer
    pagination_class = StandardResultsSetPagination
    filter_backends = [filters.OrderingFilter]
    ordering_fields = ['created_at', 'completed_date', 'priority']
    ordering = ['-created_at']
    
    def get_serializer_class(self):
        if self.action in ['create', 'update', 'partial_update']:
            return FollowUpCreateSerializer
        return FollowUpSerializer
    
    @extend_schema(tags=['Follow-ups'])
    def list(self, request, *args, **kwargs):
        """List all follow-ups"""
        queryset = self.filter_queryset(self.get_queryset())
        
        # Filter by status
        status_filter = request.query_params.get('status')
        if status_filter:
            queryset = queryset.filter(status=status_filter)
        
        # Filter by priority
        priority = request.query_params.get('priority')
        if priority:
            queryset = queryset.filter(priority=priority)
        
        # Filter by member
        member_id = request.query_params.get('member')
        if member_id:
            queryset = queryset.filter(member_id=member_id)
        
        # Filter by group (member belongs to either bacenta or basonta)
        group_id = request.query_params.get('group')
        if group_id:
            try:
                from django.db.models import Q
                gid = int(group_id)
                queryset = queryset.filter(
                    Q(member__bacenta_id=gid) | Q(member__basonta_id=gid)
                )
            except (ValueError, TypeError):
                pass
        
        # Filter by creator
        creator = request.query_params.get('creator')
        if creator == 'me':
            queryset = queryset.filter(created_by=request.user)
        elif creator:
            try:
                queryset = queryset.filter(created_by_id=int(creator))
            except (ValueError, TypeError):
                pass

        page = self.paginate_queryset(queryset)
        if page is not None:
            serializer = self.get_serializer(page, many=True)
            return self.get_paginated_response(serializer.data)

        serializer = self.get_serializer(queryset, many=True)
        return Response({'success': True, 'data': serializer.data})
    
    @extend_schema(tags=['Follow-ups'])
    def retrieve(self, request, *args, **kwargs):
        """Get a single follow-up by ID"""
        instance = self.get_object()
        serializer = self.get_serializer(instance)
        return Response({'success': True, 'data': serializer.data})
    
    @extend_schema(tags=['Follow-ups'])
    def create(self, request, *args, **kwargs):
        """Create a new follow-up"""
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        followup = serializer.save(created_by=request.user)
        return Response(
            {'success': True, 'data': FollowUpSerializer(followup).data},
            status=status.HTTP_201_CREATED
        )
    
    @extend_schema(tags=['Follow-ups'])
    def update(self, request, *args, **kwargs):
        """Update a follow-up"""
        partial = kwargs.pop('partial', False)
        instance = self.get_object()
        serializer = self.get_serializer(instance, data=request.data, partial=partial)
        serializer.is_valid(raise_exception=True)
        followup = serializer.save()
        return Response({'success': True, 'data': FollowUpSerializer(followup).data})
    
    @extend_schema(tags=['Follow-ups'])
    def partial_update(self, request, *args, **kwargs):
        """Partially update a follow-up"""
        kwargs['partial'] = True
        return self.update(request, *args, **kwargs)
    
    @extend_schema(tags=['Follow-ups'])
    def destroy(self, request, *args, **kwargs):
        """Delete a follow-up"""
        instance = self.get_object()
        instance.delete()
        return Response({'success': True, 'message': 'Follow-up deleted'}, status=status.HTTP_204_NO_CONTENT)
    
    @extend_schema(
        tags=['Follow-ups'],
        request=FollowUpCompleteSerializer,
    )
    @action(detail=True, methods=['post'])
    def complete(self, request, pk=None):
        """Mark a follow-up as completed"""
        followup = self.get_object()
        serializer = FollowUpCompleteSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        
        followup.mark_completed(
            report_text=serializer.validated_data['report'],
            completed_method=serializer.validated_data.get('completed_method')
        )
        
        return Response({
            'success': True,
            'data': FollowUpSerializer(followup).data
        })
