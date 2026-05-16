"""
Database seed script to populate with initial data from mobile app mock data
"""
import os
import django

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'config.settings')
django.setup()

from apps.authentication.models import User
from apps.groups.models import Group
from apps.members.models import Member
from datetime import date


def seed_database():
    """Seed the database with initial data"""
    
    # Create admin user
    print("Creating admin user...")
    admin, created = User.objects.get_or_create(
        email='admin@rohi.com',
        defaults={
            'first_name': 'Admin',
            'last_name': 'User',
            'role': 'admin',
            'is_staff': True,
            'is_superuser': True,
        }
    )
    if created:
        admin.set_password('admin123')
        admin.save()
        print(f"✓ Created admin user: {admin.email}")
    else:
        print(f"✓ Admin user already exists: {admin.email}")
    
    # Create groups
    print("\nCreating groups...")
    bacenta, _ = Group.objects.get_or_create(
        group_name='St Albans Bacenta',
        defaults={
            'leader': 'Lynda Nyamira',
            'type': 'Bacenta',
            'meeting_day': 'Thursday',
            'created_by': admin,
        }
    )
    print(f"✓ Created group: {bacenta.group_name}")
    
    basonta, _ = Group.objects.get_or_create(
        group_name='Airport Stars',
        defaults={
            'leader': 'Adut Aweir',
            'type': 'Basonta',
            'meeting_day': 'Saturday',
            'created_by': admin,
        }
    )
    print(f"✓ Created group: {basonta.group_name}")
    
    # Create members for Bacenta
    print("\nCreating Bacenta members...")
    bacenta_members = [
        {'name': 'Lynda Nyamira', 'role': 'Bacenta Leader', 'phone': '+1234567890'},
        {'name': 'Felicity Osei', 'role': 'Bacenta Member', 'phone': '+1234567891'},
        {'name': 'Akosua Mensah', 'role': 'Usher', 'phone': '+1234567892'},
        {'name': 'Kwame Asante', 'role': 'Bacenta Member', 'phone': '+1234567893'},
        {'name': 'Abena Ofosu', 'role': 'Worship Leader', 'phone': '+1234567894'},
    ]
    
    for member_data in bacenta_members:
        member, created = Member.objects.get_or_create(
            name=member_data['name'],
            defaults={
                **member_data,
                'group': bacenta,
                'status': 'active',
                'created_by': admin,
            }
        )
        if created:
            print(f"  ✓ Created member: {member.name}")
    
    # Create members for Basonta
    print("\nCreating Basonta members...")
    basonta_members = [
        {'name': 'Adut Aweir', 'role': 'Basonta Leader', 'phone': '+1234567895'},
        {'name': 'Kofi Boateng', 'role': 'Basonta Member', 'phone': '+1234567896'},
        {'name': 'Efua Darko', 'role': 'Basonta Member', 'phone': '+1234567897'},
    ]
    
    for member_data in basonta_members:
        member, created = Member.objects.get_or_create(
            name=member_data['name'],
            defaults={
                **member_data,
                'group': basonta,
                'status': 'active',
                'created_by': admin,
            }
        )
        if created:
            print(f"  ✓ Created member: {member.name}")
    
    print("\n✅ Database seeded successfully!")
    print(f"\n📊 Summary:")
    print(f"   - Users: {User.objects.count()}")
    print(f"   - Groups: {Group.objects.count()}")
    print(f"   - Members: {Member.objects.count()}")
    print(f"\n🔑 Admin credentials:")
    print(f"   Email: admin@rohi.com")
    print(f"   Password: admin123")


if __name__ == '__main__':
    seed_database()
