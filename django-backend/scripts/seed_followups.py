import os
import django
import sys
from datetime import date, timedelta
import random

# Add the project root to sys.path
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'config.settings')
django.setup()

from apps.members.models import Member
from apps.followups.models import FollowUp
from apps.authentication.models import User

def seed_followups():
    print("Seeding sample follow-up tasks...")
    
    # Get the admin user
    try:
        admin_user = User.objects.get(email='admin@rohi.com')
    except User.DoesNotExist:
        print("Error: admin@rohi.com not found. Run seed_data.py first.")
        return

    # Get some members
    members = Member.objects.all()[:10]
    if not members:
        print("No members found. Run seed_data.py first.")
        return

    reasons = [
        "Missed last Sunday service",
        "New convert - needs foundations class info",
        "Requested prayer for family health",
        "Was absent from Bacenta meeting",
        "Follow up on baptism interest",
        "Hospital visit - recovering from surgery",
        "Moving house - check if help is needed",
        "Interested in joining the worship team"
    ]
    
    methods = ['call', 'text', 'visit']
    priorities = ['low', 'medium', 'high', 'urgent']
    
    tasks_created = 0
    
    for member in members:
        # Create a pending task
        FollowUp.objects.create(
            member=member,
            reason=random.choice(reasons),
            method=random.choice(methods),
            priority=random.choice(priorities),
            status='pending',
            due_date=date.today() + timedelta(days=random.randint(1, 7)),
            created_by=admin_user,
            assigned_to=admin_user
        )
        tasks_created += 1
        
        # Create a completed task for history
        FollowUp.objects.create(
            member=member,
            reason="Initial welcome check-in",
            method='call',
            status='completed',
            report="Talked to them, they are excited to join!",
            completed_method='call',
            completed_date=date.today() - timedelta(days=2),
            created_by=admin_user,
            assigned_to=admin_user
        )
        tasks_created += 1

    print(f"Successfully created {tasks_created} follow-up tasks.")

if __name__ == "__main__":
    seed_followups()
