from django.db import models
from django.utils import timezone


class AttendanceRecord(models.Model):
    """
    Individual attendance record for a member at a service
    """
    member = models.ForeignKey(
        'members.Member',
        on_delete=models.CASCADE,
        related_name='attendance_records'
    )
    group = models.ForeignKey(
        'groups.Group',
        on_delete=models.CASCADE,
        related_name='attendance_records'
    )
    date = models.DateField(db_index=True)
    present = models.BooleanField(default=False)
    
    # Optional service type
    service_type = models.CharField(
        max_length=50,
        default='regular',
        choices=[
            ('regular', 'Regular Service'),
            ('special', 'Special Service'),
            ('prayer', 'Prayer Meeting'),
            ('other', 'Other'),
        ]
    )
    
    # Photo of the meeting from Cloudinary (optional)
    meeting_photo = models.URLField(max_length=500, blank=True, null=True, help_text="Cloudinary URL for meeting photo")
    
    notes = models.TextField(blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)
    created_by = models.ForeignKey(
        'authentication.User',
        on_delete=models.SET_NULL,
        null=True,
        related_name='attendance_records_created'
    )
    
    class Meta:
        verbose_name = 'Attendance Record'
        verbose_name_plural = 'Attendance Records'
        ordering = ['-date', 'group', 'member']
        unique_together = ['member', 'group', 'date', 'service_type']
        indexes = [
            models.Index(fields=['date', 'group']),
            models.Index(fields=['date', 'present']),
        ]
    
    def __str__(self):
        status = "Present" if self.present else "Absent"
        return f"{self.member.name} - {self.date} ({status})"


class AttendanceReport(models.Model):
    """
    Aggregated attendance report for a group on a specific date
    """
    group = models.ForeignKey(
        'groups.Group',
        on_delete=models.CASCADE,
        related_name='attendance_reports'
    )
    date = models.DateField(db_index=True)
    service_type = models.CharField(max_length=50, default='regular')
    
    total_members = models.IntegerField()
    present_count = models.IntegerField()
    absent_count = models.IntegerField()
    attendance_percentage = models.DecimalField(max_digits=5, decimal_places=2)
    
    # Photo URL from Cloudinary
    meeting_photo = models.URLField(max_length=500, blank=True, null=True, help_text="Cloudinary URL for meeting photo")
    notes = models.TextField(blank=True, null=True)
    
    created_at = models.DateTimeField(auto_now_add=True)
    created_by = models.ForeignKey(
        'authentication.User',
        on_delete=models.SET_NULL,
        null=True,
        related_name='attendance_reports_created'
    )
    
    class Meta:
        verbose_name = 'Attendance Report'
        verbose_name_plural = 'Attendance Reports'
        ordering = ['-date']
        unique_together = ['group', 'date', 'service_type']
        indexes = [
            models.Index(fields=['group', 'date']),
        ]
    
    def __str__(self):
        return f"{self.group.group_name} - {self.date} ({self.attendance_percentage}%)"


class ChurchServiceReport(models.Model):
    """
    Global attendance and statistic report for an entire church service.
    """
    title = models.CharField(max_length=200, help_text="e.g. Sunday Service, Midweek Encounter")
    date = models.DateField(db_index=True)
    service_type = models.CharField(
        max_length=50,
        choices=[
            ('Sunday', 'Sunday Service'),
            ('Midweek', 'Midweek Service'),
            ('Special', 'Special Service'),
        ]
    )
    
    physical_attendance = models.IntegerField(default=0)
    online_attendance = models.IntegerField(default=0)
    total_attendance = models.IntegerField(default=0)
    
    first_timers = models.IntegerField(default=0)
    new_converts = models.IntegerField(default=0)
    tithe_payers = models.IntegerField(default=0)
    
    STATUS_CHOICES = [
        ('draft', 'Draft'),
        ('submitted', 'Submitted'),
    ]
    status = models.CharField(
        max_length=20,
        choices=STATUS_CHOICES,
        default='submitted',
        db_index=True,
    )

    notes = models.TextField(blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)
    created_by = models.ForeignKey(
        'authentication.User',
        on_delete=models.SET_NULL,
        null=True,
        related_name='service_reports_created'
    )

    class Meta:
        verbose_name = 'Church Service Report'
        verbose_name_plural = 'Church Service Reports'
        ordering = ['-date']
        indexes = [
            models.Index(fields=['date', 'service_type']),
        ]
        
    def __str__(self):
        return f"{self.title} - {self.date}"

