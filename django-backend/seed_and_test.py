import os
import django
import json

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'config.settings')
django.setup()

from apps.attendance.models import ChurchServiceReport
from django.contrib.auth import get_user_model
from django.test import Client
import datetime

User = get_user_model()
admin_user, _ = User.objects.get_or_create(email='admin@rohi.com', defaults={'first_name': 'Admin', 'last_name': 'User', 'role': 'admin'})

# Seed data
ChurchServiceReport.objects.all().delete()
ChurchServiceReport.objects.create(
    title='Sunday Service of Grace',
    date=datetime.date(2026, 3, 29),
    service_type='Sunday',
    physical_attendance=150,
    online_attendance=100,
    total_attendance=250,
    first_timers=10,
    new_converts=3,
    tithe_payers=85,
    created_by=admin_user
)
ChurchServiceReport.objects.create(
    title='Midweek Power',
    date=datetime.date(2026, 3, 25),
    service_type='Midweek',
    physical_attendance=50,
    online_attendance=40,
    total_attendance=90,
    first_timers=2,
    new_converts=1,
    tithe_payers=30,
    created_by=admin_user
)
print("Seeded ChurchServiceReports.")

# Test API
client = Client()
response = client.get('/api/v1/service-reports/', HTTP_HOST='localhost')
print(f"Status Code: {response.status_code}")
print("Response JSON:")
print(json.dumps(response.json(), indent=2))
