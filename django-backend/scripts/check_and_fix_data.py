import os
import sys
import django

# Set up Django environment
sys.path.append(os.getcwd())
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'config.settings')
django.setup()

from apps.authentication.models import User
from apps.groups.models import Group

def check_data():
    print("Checking Users...")
    users = User.objects.all()
    for u in users:
        print(f"User: {u.email}, Role: {u.role}, Staff: {u.is_staff}")
    
    admin_user = User.objects.filter(email='admin@rohi.com').first() or User.objects.filter(email='eugenesew4@gmail.com').first()
    
    if not admin_user:
        print("Target user not found!")
        return

    print(f"\nTarget User: {admin_user.email}")
    
    print("\nChecking Groups...")
    groups = Group.objects.all()
    for g in groups:
        print(f"Group: {g.group_name}, Leader Field: {g.leader}, Leader User: {g.leader_user}")
        
        # If leader_user is None, let's assign it to our admin user for testing
        if g.leader_user is None:
            print(f"  -> Assigning {admin_user.email} as leader_user for {g.group_name}")
            g.leader_user = admin_user
            g.save()

if __name__ == "__main__":
    check_data()
