"""
Views for Members app
"""
from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.parsers import MultiPartParser, FormParser, JSONParser
from drf_spectacular.utils import extend_schema

from apps.members.models import Member
from apps.members.serializers import MemberSerializer, MemberCreateSerializer, MemberListSerializer


class MemberViewSet(viewsets.ModelViewSet):
    """
    ViewSet for Member CRUD operations
    """
    queryset = Member.objects.select_related('bacenta', 'basonta').all()
    serializer_class = MemberSerializer
    parser_classes = (MultiPartParser, FormParser, JSONParser)
    
    def get_serializer_class(self):
        if self.action == 'list':
            return MemberListSerializer
        elif self.action in ['create', 'update', 'partial_update']:
            return MemberCreateSerializer
        return MemberSerializer
    
    @extend_schema(tags=['Members'])
    def list(self, request, *args, **kwargs):
        """List members (filtered by group leader permissions)"""
        queryset = self.filter_queryset(self.get_queryset())
        
        # Security: If not staff, only show members in groups the user leads
        if not request.user.is_staff:
            from django.db.models import Q
            queryset = queryset.filter(
                Q(bacenta__leader_user=request.user) | Q(basonta__leader_user=request.user)
            )
        
        # Filter by group if provided
        group_id = request.query_params.get('group')
        if group_id:
            try:
                from django.db.models import Q
                group_id_int = int(group_id)
                queryset = queryset.filter(
                    Q(bacenta_id=group_id_int) | Q(basonta_id=group_id_int)
                )
            except (ValueError, TypeError):
                # Ignore invalid group IDs instead of crashing
                pass
        
        # Filter by status if provided
        status_filter = request.query_params.get('status')
        if status_filter:
            queryset = queryset.filter(status=status_filter)
        
        serializer = self.get_serializer(queryset, many=True)
        return Response({'success': True, 'data': serializer.data})
    
    @extend_schema(tags=['Members'])
    def retrieve(self, request, *args, **kwargs):
        """Get a single member by ID"""
        instance = self.get_object()
        serializer = self.get_serializer(instance)
        return Response({'success': True, 'data': serializer.data})
    
    @extend_schema(tags=['Members'])
    def create(self, request, *args, **kwargs):
        """Create a new member"""
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        member = serializer.save(created_by=request.user)
        return Response(
            {'success': True, 'data': MemberSerializer(member).data},
            status=status.HTTP_201_CREATED
        )
    
    @extend_schema(tags=['Members'])
    def update(self, request, *args, **kwargs):
        """Update a member"""
        partial = kwargs.pop('partial', False)
        instance = self.get_object()
        serializer = self.get_serializer(instance, data=request.data, partial=partial)
        serializer.is_valid(raise_exception=True)
        member = serializer.save()
        return Response({'success': True, 'data': MemberSerializer(member).data})
    
    @extend_schema(tags=['Members'])
    def partial_update(self, request, *args, **kwargs):
        """Partially update a member"""
        kwargs['partial'] = True
        return self.update(request, *args, **kwargs)
    
    @extend_schema(tags=['Members'])
    def destroy(self, request, *args, **kwargs):
        """Delete a member"""
        instance = self.get_object()
        instance.delete()
        return Response({'success': True, 'message': 'Member deleted'}, status=status.HTTP_204_NO_CONTENT)
    
    @extend_schema(tags=['Members'])
    @action(detail=True, methods=['post'], parser_classes=[MultiPartParser])
    def upload_photo(self, request, pk=None):
        """Upload a photo for a member"""
        member = self.get_object()
        if 'photo' not in request.FILES:
            return Response(
                {'success': False, 'error': {'code': 'NO_FILE', 'message': 'No photo provided'}},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        member.photo = request.FILES['photo']
        member.save()
        
        return Response({
            'success': True,
            'data': MemberSerializer(member).data
        })
