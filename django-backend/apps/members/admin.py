from django.contrib import admin
from apps.members.models import Member

@admin.register(Member)
class MemberAdmin(admin.ModelAdmin):
    list_display = ['first_name', 'last_name', 'role', 'bacenta', 'basonta', 'phone', 'status', 'created_at']
    list_filter = ['status', 'bacenta', 'basonta', 'role']
    search_fields = ['first_name', 'last_name', 'phone', 'address']
    ordering = ['first_name', 'last_name']
