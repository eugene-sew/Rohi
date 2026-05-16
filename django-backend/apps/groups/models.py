from django.db import models
from django.utils import timezone


class Group(models.Model):
    """
    Church group model (Bacenta/Basonta)
    """
    GROUP_TYPES = [
        ('Bacenta', 'Bacenta'),
        ('Basonta', 'Basonta'),
    ]
    
    MEETING_DAYS = [
        ('Monday', 'Monday'),
        ('Tuesday', 'Tuesday'),
        ('Wednesday', 'Wednesday'),
        ('Thursday', 'Thursday'),
        ('Friday', 'Friday'),
        ('Saturday', 'Saturday'),
        ('Sunday', 'Sunday'),
    ]
    
    group_name = models.CharField(max_length=200, db_index=True)
    leader = models.CharField(max_length=200)
    type = models.CharField(max_length=20, choices=GROUP_TYPES, db_index=True)
    meeting_day = models.CharField(max_length=20, choices=MEETING_DAYS, blank=True, null=True)
    description = models.TextField(blank=True, null=True)
    banner_url = models.URLField(blank=True, null=True, help_text="Cloudinary banner image URL")
    
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    created_by = models.ForeignKey(
        'authentication.User',
        on_delete=models.SET_NULL,
        null=True,
        related_name='created_groups'
    )
    
    # Leader user (who can manage this group)
    leader_user = models.ForeignKey(
        'authentication.User',
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='led_groups',
        help_text="User who leads/manages this group"
    )
    
    class Meta:
        verbose_name = 'Group'
        verbose_name_plural = 'Groups'
        ordering = ['type', 'group_name']
        indexes = [
            models.Index(fields=['type', 'group_name']),
        ]
    
    def __str__(self):
        return f"{self.group_name} ({self.type})"
    
    @property
    def stats(self):
        """
        Calculate attendance statistics for this group
        Returns dict with total_members, avg_attendance, and last_percentage
        """
        from apps.attendance.models import AttendanceReport
        from django.db.models import Avg
        
        total_members = self.member_count()
        
        # Get last 4 reports for average
        recent_reports = AttendanceReport.objects.filter(
            group=self
        ).order_by('-date')[:4]
        
        avg_attendance = 0
        last_percentage = 0
        
        if recent_reports.exists():
            # avg_attendance should be the average number of people present
            avg_attendance = int(recent_reports.aggregate(Avg('present_count'))['present_count__avg'] or 0)
            last_percentage = int(recent_reports[0].attendance_percentage)
            
        return {
            'total_members': total_members,
            'avg_attendance': avg_attendance,
            'last_attendance_percentage': last_percentage,
            'attendance': f'{last_percentage}%',
        }
    
    @property
    def leader_name(self):
        """Get the name of the leader (user or text field)"""
        if self.leader_user:
            return f"{self.leader_user.first_name} {self.leader_user.last_name}".strip() or self.leader_user.email
        return self.leader
    
    @property
    def members(self):
        """Combine bacenta and basonta members"""
        from apps.members.models import Member
        from django.db.models import Q
        return Member.objects.filter(Q(bacenta=self) | Q(basonta=self))
        
    def member_count(self):
        """Total number of members in this group"""
        return self.members.count()

