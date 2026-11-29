
import asyncio
import os
import sys
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

# Add the parent directory to the path for imports
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from motor.motor_asyncio import AsyncIOMotorClient
from beanie import init_beanie
from core.config import settings
from models.mongo_models import PremiumServiceProvider, ServiceCategory, ServiceSubcategory

# Manual mapping for known services
MAPPING = {
    # Cleaning
    "Post-Construction Clean": "Deep Cleaning",
    "Residential Windows": "Window Cleaning",
    "Commercial Windows": "Window Cleaning",
    "High-Rise Cleaning": "Window Cleaning",
    "Deep Clean": "Deep Cleaning",
    "Regular Clean": "Regular Cleaning",
    "Move In/Out": "Move-in/Move-out",
    
    # Laundry
    "Suit Dry Clean": "Dry Cleaning",
    "Dress Dry Clean": "Dry Cleaning",
    "Habesha Kemis Clean": "Dry Cleaning",
    "Wedding Dress Clean": "Dry Cleaning",
    "Express Shirt Service": "Hand Wash",
    
    # Pool
    "Pool Maintenance": "Pool Cleaning",
    "Pool Deep Clean": "Pool Cleaning",
    
    # General
    "Pressure Washing": "Pressure Washing",
    "Garden Furniture Clean": "Garden Cleaning",
}

async def fix_providers():
    # Connect to MongoDB
    client = AsyncIOMotorClient(settings.MONGODB_URL)
    db_name = settings.MONGODB_URL.split('/')[-1].split('?')[0] or 'washlink_db'
    database = client[db_name]
    
    # Initialize Beanie
    await init_beanie(
        database=database,
        document_models=[PremiumServiceProvider, ServiceCategory, ServiceSubcategory]
    )
    
    print("Fetching subcategories...")
    subcategories = await ServiceSubcategory.find_all().to_list()
    sub_map = {s.name.lower(): s.id for s in subcategories}
    
    print(f"Found {len(subcategories)} subcategories.")
    
    providers = await PremiumServiceProvider.find_all().to_list()
    print(f"Found {len(providers)} providers. Running healing process...")
    
    updated_count = 0
    total_services_checked = 0
    total_services_fixed = 0
    
    for provider in providers:
        needs_update = False
        if not provider.services:
            continue
            
        print(f"Checking {provider.company_name} ({len(provider.services)} services)...")
        
        for service in provider.services:
            total_services_checked += 1
            name = service.name
            old_id = service.subcategory_id
            target_sub = None
            
            # 1. Exact match
            if name.lower() in sub_map:
                target_sub = sub_map[name.lower()]
            
            # 2. Manual mapping
            elif name in MAPPING:
                mapped_name = MAPPING[name]
                if mapped_name.lower() in sub_map:
                    target_sub = sub_map[mapped_name.lower()]
            
            # 3. Fuzzy / Partial match
            if not target_sub:
                for sub_name, sub_id in sub_map.items():
                    if sub_name in name.lower() or name.lower() in sub_name:
                        target_sub = sub_id
                        break
                        
            if target_sub:
                if old_id != target_sub:
                    service.subcategory_id = target_sub
                    needs_update = True
                    # total_services_fixed += 1 # Only count if actually changed
                    print(f"    [FIX] '{name}' -> ID {target_sub} (Old: {old_id})")
                else:
                    # print(f"    [OK] '{name}' already mapped correctly.")
                    pass
            else:
                print(f"    [WARN] Could not map '{name}'")
                    
        if needs_update:
            await provider.save()
            updated_count += 1
            print(f"  -> Saved changes for {provider.company_name}")
            
    print(f"\nUpdated {updated_count} providers.")
    client.close()

if __name__ == "__main__":
    asyncio.run(fix_providers())
