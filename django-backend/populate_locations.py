import os
import django
import random
from decimal import Decimal

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'config.settings')
django.setup()

from apps.members.models import Member

def populate_locations():
    # St Albans, Melbourne coordinates as center
    base_lat = -37.745
    base_lng = 144.805
    
    updated_count = 0
    members = Member.objects.all()
    
    print(f"Found {members.count()} members. Updating locations...")
    
    for member in members:
        # Generate random offsets (approx 1-2km radius)
        lat_offset = random.uniform(-0.02, 0.02)
        lng_offset = random.uniform(-0.02, 0.02)
        
        member.lat = Decimal(str(base_lat + lat_offset))
        member.lng = Decimal(str(base_lng + lng_offset))
        member.save()
        updated_count += 1
        print(f"Updated {member.first_name} {member.last_name}: {member.lat}, {member.lng}")
        
    print(f"Successfully updated {updated_count} members with random locations.")

if __name__ == "__main__":
    populate_locations()
