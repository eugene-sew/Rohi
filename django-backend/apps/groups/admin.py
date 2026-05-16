from django.contrib import admin
from apps.groups.models import Group

@admin.register(Group)
class GroupAdmin(admin.ModelAdmin):
    list_display = ['group_name', 'type', 'leader', 'meeting_day', 'created_at']
    list_filter = ['type', 'meeting_day']
    search_fields = ['group_name', 'leader']
    ordering = ['type', 'group_name']
