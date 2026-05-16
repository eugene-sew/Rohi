from django.contrib import admin
from apps.followups.models import FollowUp

@admin.register(FollowUp)
class FollowUpAdmin(admin.ModelAdmin):
    list_display = ['member', 'status', 'priority', 'method', 'due_date', 'created_at']
    list_filter = ['status', 'priority', 'method', 'due_date']
    search_fields = ['member__first_name', 'member__last_name', 'reason', 'report']
    ordering = ['-priority', '-created_at']
