from django.db import models
from django.utils import timezone


class Member(models.Model):
    """
    Church member model with group assignment and location tracking
    """
    first_name = models.CharField(max_length=100, db_index=True)
    last_name = models.CharField(max_length=100, db_index=True)
    role = models.CharField(max_length=100, help_text="e.g., Bacenta Leader, Usher, Member")
    dob = models.DateField(verbose_name="Date of Birth", blank=True, null=True)
    phone = models.CharField(max_length=20, blank=True, null=True)
    address = models.TextField(blank=True, null=True)
    
    # Coordinates for map view
    lat = models.DecimalField(
        max_digits=9,
        decimal_places=6,
        verbose_name="Latitude",
        blank=True,
        null=True
    )
    lng = models.DecimalField(
        max_digits=9,
        decimal_places=6,
        verbose_name="Longitude",
        blank=True,
        null=True
    )
    
    # Photo (can be URL or uploaded file)
    photo = models.ImageField(upload_to='member_photos/', blank=True, null=True)
    photo_url = models.URLField(blank=True, null=True, help_text="External photo URL")
    
    # Group relationships
    bacenta = models.ForeignKey(
        'groups.Group',
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='bacenta_members'
    )
    basonta = models.ForeignKey(
        'groups.Group',
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='basonta_members'
    )
    
    # Status tracking
    status = models.CharField(
        max_length=50,
        default='active',
        choices=[
            ('active', 'Active'),
            ('visitor', 'Visitor'),
            ('alumni', 'Alumni'),
            ('inactive', 'Inactive'),
        ]
    )
    
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    created_by = models.ForeignKey(
        'authentication.User',
        on_delete=models.SET_NULL,
        null=True,
        related_name='created_members'
    )
    
    class Meta:
        verbose_name = 'Member'
        verbose_name_plural = 'Members'
        ordering = ['first_name', 'last_name']
        indexes = [
            models.Index(fields=['first_name', 'last_name']),
            models.Index(fields=['status']),
            models.Index(fields=['bacenta', 'status']),
            models.Index(fields=['basonta', 'status']),
        ]
    
    def __str__(self):
        return f"{self.first_name} {self.last_name}".strip()
    
    @property
    def name(self):
        """Full name property for backward compatibility"""
        return f"{self.first_name} {self.last_name}".strip()
    
    @property
    def group_name(self):
        """Return primary group name for API responses"""
        return self.bacenta.group_name if self.bacenta else None
    
    @property
    def photo_display(self):
        """Return photo URL (uploaded or external)"""
        if self.photo:
            return self.photo.url
        return self.photo_url or 'https://upload.wikimedia.org/wikipedia/commons/7/7c/Profile_avatar_placeholder_large.png'

