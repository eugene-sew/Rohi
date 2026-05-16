"""
Views for Attendance app
"""
from rest_framework import viewsets, status
from rest_framework.decorators import action, api_view
from rest_framework.response import Response
from drf_spectacular.utils import extend_schema
from django.utils import timezone

from apps.attendance.models import AttendanceRecord, AttendanceReport
from apps.attendance.serializers import (
    AttendanceRecordSerializer, AttendanceMarkSerializer, AttendanceReportSerializer
)
from apps.members.models import Member
from apps.groups.models import Group


class AttendanceViewSet(viewsets.ModelViewSet):
    """
    ViewSet for Attendance operations
    """
    queryset = AttendanceRecord.objects.select_related('member', 'group').all()
    serializer_class = AttendanceRecordSerializer
    
    @extend_schema(tags=['Attendance'])
    def list(self, request, *args, **kwargs):
        """List attendance records"""
        queryset = self.filter_queryset(self.get_queryset())
        
        # Filter by group
        group_id = request.query_params.get('group')
        if group_id:
            queryset = queryset.filter(group_id=group_id)
        
        # Filter by date
        date = request.query_params.get('date')
        if date:
            queryset = queryset.filter(date=date)
            
        # Filter by member
        member_id = request.query_params.get('member')
        if member_id:
            queryset = queryset.filter(member_id=member_id)

        # Filter by service type
        service_type = request.query_params.get('service_type')
        if service_type:
            queryset = queryset.filter(service_type=service_type)

        serializer = self.get_serializer(queryset, many=True)
        return Response({'success': True, 'data': serializer.data})
    
    @extend_schema(
        tags=['Attendance'],
        request=AttendanceMarkSerializer,
    )
    @action(detail=False, methods=['post'])
    def mark(self, request):
        """Mark attendance for multiple members"""
        serializer = AttendanceMarkSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        
        group_id = serializer.validated_data['group']
        date = serializer.validated_data['date']
        service_type = serializer.validated_data.get('service_type', 'regular')
        attendance_list = serializer.validated_data['attendance']
        
        try:
            group = Group.objects.get(id=group_id)
        except Group.DoesNotExist:
            return Response(
                {'success': False, 'error': {'code': 'GROUP_NOT_FOUND', 'message': 'Group not found'}},
                status=status.HTTP_404_NOT_FOUND
            )
        
        # Create or update attendance records
        records_created = []
        for item in attendance_list:
            member_id = item.get('member_id')
            present = item.get('present', False)
            
            record, created = AttendanceRecord.objects.update_or_create(
                member_id=member_id,
                group=group,
                date=date,
                service_type=service_type,
                defaults={
                    'present': present,
                    'created_by': request.user
                }
            )
            records_created.append(record)
        
        # Generate attendance report
        total_members = group.members.count()
        present_count = sum(1 for r in records_created if r.present)
        absent_count = total_members - present_count
        attendance_percentage = (present_count / total_members * 100) if total_members > 0 else 0
        
        report, _ = AttendanceReport.objects.update_or_create(
            group=group,
            date=date,
            service_type=service_type,
            defaults={
                'total_members': total_members,
                'present_count': present_count,
                'absent_count': absent_count,
                'attendance_percentage': attendance_percentage,
                'created_by': request.user
            }
        )
        
        return Response({
            'success': True,
            'data': {
                'records': AttendanceRecordSerializer(records_created, many=True).data,
                'report': AttendanceReportSerializer(report).data
            }
        }, status=status.HTTP_201_CREATED)
    
    @extend_schema(
        tags=['Attendance'],
        request={
            'application/json': {
                'type': 'object',
                'properties': {
                    'group': {'type': 'integer'},
                    'records': {
                        'type': 'array',
                        'items': {
                            'type': 'object',
                            'properties': {
                                'member': {'type': 'integer'},
                                'was_present': {'type': 'boolean'},
                                'service_date': {'type': 'string', 'format': 'date'}
                            }
                        }
                    }
                }
            }
        }
    )
    @action(detail=False, methods=['post'])
    def mark_bulk(self, request):
        """Mark attendance for multiple members (mobile app format)"""
        group_id = request.data.get('group')
        records_data = request.data.get('records', [])
        
        if not group_id:
            return Response(
                {'success': False, 'error': {'code': 'MISSING_GROUP', 'message': 'Group ID is required'}},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        try:
            group = Group.objects.get(id=group_id)
        except Group.DoesNotExist:
            return Response(
                {'success': False, 'error': {'code': 'GROUP_NOT_FOUND', 'message': 'Group not found'}},
                status=status.HTTP_404_NOT_FOUND
            )
        
        if not records_data:
            return Response(
                {'success': False, 'error': {'code': 'NO_RECORDS', 'message': 'No attendance records provided'}},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        # Create or update attendance records
        records_created = []
        service_date = records_data[0].get('service_date') if records_data else timezone.now().date()
        
        for item in records_data:
            member_id = item.get('member')
            was_present = item.get('was_present', False)
            record_date = item.get('service_date', service_date)
            
            record, created = AttendanceRecord.objects.update_or_create(
                member_id=member_id,
                group=group,
                date=record_date,
                defaults={
                    'present': was_present,
                    'created_by': request.user
                }
            )
            records_created.append(record)
        
        return Response({
            'success': True,
            'data': {
                'records': AttendanceRecordSerializer(records_created, many=True).data,
                'message': f'{len(records_created)} attendance records saved'
            }
        }, status=status.HTTP_201_CREATED)

    @extend_schema(tags=['Attendance'])
    @action(detail=False, methods=['get'])
    def missing(self, request):
        """Get members who were absent from the most recent meeting for a group"""
        group_id = request.query_params.get('group')
        if not group_id:
            return Response(
                {'success': False, 'error': {'code': 'MISSING_GROUP', 'message': 'Group ID is required'}},
                status=status.HTTP_400_BAD_REQUEST
            )
            
        try:
            group = Group.objects.get(id=group_id)
        except Group.DoesNotExist:
            return Response(
                {'success': False, 'error': {'code': 'GROUP_NOT_FOUND', 'message': 'Group not found'}},
                status=status.HTTP_404_NOT_FOUND
            )
            
        # Get the latest attendance date for this group
        latest_record = AttendanceRecord.objects.filter(group=group).order_by('-date').first()
        
        if not latest_record:
            return Response({'success': True, 'data': [], 'message': 'No attendance records exist yet.'})
            
        latest_date = latest_record.date
        
        # Get IDs of members who were marked present directly
        present_member_ids = AttendanceRecord.objects.filter(
            group=group, date=latest_date, present=True
        ).values_list('member_id', flat=True)
        
        # Find group members who are NOT in the present IDs
        missing_members = group.members.exclude(id__in=present_member_ids)
        
        from apps.members.serializers import MemberListSerializer
        serializer = MemberListSerializer(missing_members, many=True, context={'request': request})
        
        return Response({
            'success': True,
            'data': serializer.data,
            'meta': {'latest_service_date': latest_date}
        })


from core.pagination import StandardResultsSetPagination
from rest_framework import filters


class AttendanceReportViewSet(viewsets.ModelViewSet):
    """
    ViewSet for attendance reports (create and view)
    """
    queryset = AttendanceReport.objects.select_related('group').all()
    serializer_class = AttendanceReportSerializer
    pagination_class = StandardResultsSetPagination
    filter_backends = [filters.OrderingFilter]
    ordering_fields = ['date', 'attendance_percentage']
    ordering = ['-date']
    
    @extend_schema(tags=['Attendance'])
    def list(self, request, *args, **kwargs):
        """List attendance reports"""
        queryset = self.filter_queryset(self.get_queryset())
        
        # Filter by group
        group_id = request.query_params.get('group')
        if group_id:
            queryset = queryset.filter(group_id=group_id)
        
        page = self.paginate_queryset(queryset)
        if page is not None:
            serializer = self.get_serializer(page, many=True)
            return self.get_paginated_response(serializer.data)

        serializer = self.get_serializer(queryset, many=True)
        return Response({'success': True, 'data': serializer.data})
    
    @extend_schema(tags=['Attendance'])
    def retrieve(self, request, *args, **kwargs):
        """Get a single attendance report"""
        instance = self.get_object()
        serializer = self.get_serializer(instance)
        return Response({'success': True, 'data': serializer.data})
    
    @extend_schema(tags=['Attendance'])
    def create(self, request, *args, **kwargs):
        """Create or update an attendance report"""
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        
        # Extract fields for unique identification
        group = serializer.validated_data.get('group')
        date = serializer.validated_data.get('date')
        service_type = serializer.validated_data.get('service_type', 'regular')
        
        # Use update_or_create for idempotency
        report, created = AttendanceReport.objects.update_or_create(
            group=group,
            date=date,
            service_type=service_type,
            defaults={
                **serializer.validated_data,
                'created_by': request.user
            }
        )
        
        response_serializer = self.get_serializer(report)
        status_code = status.HTTP_201_CREATED if created else status.HTTP_200_OK
        return Response({'success': True, 'data': response_serializer.data}, status=status_code)


class ChurchServiceReportViewSet(viewsets.ModelViewSet):
    """
    ViewSet for overall church service reports
    """
    queryset = __import__('apps.attendance.models', fromlist=['ChurchServiceReport']).ChurchServiceReport.objects.all()
    serializer_class = __import__('apps.attendance.serializers', fromlist=['ChurchServiceReportSerializer']).ChurchServiceReportSerializer
    pagination_class = StandardResultsSetPagination
    filter_backends = [filters.OrderingFilter]
    ordering_fields = ['date']
    ordering = ['-date']
    
    @extend_schema(tags=['Attendance'])
    def list(self, request, *args, **kwargs):
        """List church service reports"""
        queryset = self.filter_queryset(self.get_queryset())
        
        # Filter by service type
        service_type = request.query_params.get('type')
        if service_type:
            queryset = queryset.filter(service_type=service_type)
            
        page = self.paginate_queryset(queryset)
        if page is not None:
            serializer = self.get_serializer(page, many=True)
            return self.get_paginated_response(serializer.data)

        serializer = self.get_serializer(queryset, many=True)
        return Response({'success': True, 'data': serializer.data})
        
    @extend_schema(tags=['Attendance'])
    def create(self, request, *args, **kwargs):
        """Create a new service report"""
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        report = serializer.save(created_by=request.user)
        return Response({'success': True, 'data': self.get_serializer(report).data}, status=status.HTTP_201_CREATED)
