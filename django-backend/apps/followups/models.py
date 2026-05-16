from django.db import models
from django.utils import timezone


class FollowUp(models.Model):
    """
    Follow-up task for a church member
    """
    PRIORITY_CHOICES = [
        ('low', 'Low'),
        ('medium', 'Medium'),
        ('high', 'High'),
        ('urgent', 'Urgent'),
    ]
    
    STATUS_CHOICES = [
        ('pending', 'Pending'),
        ('in_progress', 'In Progress'),
        ('completed', 'Completed'),
        ('cancelled', 'Cancelled'),
    ]
    
    METHOD_CHOICES = [
        ('call', 'Phone Call'),
        ('text', 'Text Message'),
        ('visit', 'In-Person Visit'),
        ('email', 'Email'),
        ('other', 'Other'),
    ]
    
    member = models.ForeignKey(
        'members.Member',
        on_delete=models.CASCADE,
        related_name='followups'
    )
    
    reason = models.TextField(blank=True, null=True, help_text="Reason for follow-up")
    method = models.CharField(max_length=20, choices=METHOD_CHOICES, default='call')
    priority = models.CharField(max_length=20, choices=PRIORITY_CHOICES, default='medium', db_index=True)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='pending', db_index=True)
    
    # Report details (filled when completed)
    report = models.TextField(blank=True, null=True, help_text="Follow-up report/notes")
    completed_method = models.CharField(
        max_length=20,
        choices=METHOD_CHOICES,
        blank=True,
        null=True,
        help_text="Actual method used (may differ from planned)"
    )
    
    # Dates
    due_date = models.DateField(blank=True, null=True)
    completed_date = models.DateField(blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    # User tracking
    created_by = models.ForeignKey(
        'authentication.User',
        on_delete=models.SET_NULL,
        null=True,
        related_name='followups_created'
    )
    assigned_to = models.ForeignKey(
        'authentication.User',
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='followups_assigned'
    )
    
    class Meta:
        verbose_name = 'Follow-up'
        verbose_name_plural = 'Follow-ups'
        ordering = ['-priority', '-created_at']
        indexes = [
            models.Index(fields=['status', 'priority']),
            models.Index(fields=['member', 'status']),
            models.Index(fields=['due_date']),
        ]
    
    def __str__(self):
        return f"Follow-up: {self.member.name} ({self.get_status_display()})"
    
    def mark_completed(self, report_text, completed_method=None):
        """Mark this follow-up as completed"""
        self.status = 'completed'
        self.report = report_text
        self.completed_date = timezone.now().date()
        if completed_method:
            self.completed_method = completed_method
        self.save()

