
import asyncio
import os
import sys
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

# Add the parent directory to the path for imports
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from motor.motor_asyncio import AsyncIOMotorClient
from beanie import init_beanie
from core.config import settings
from models.mongo_models import ServiceCategory, ServiceSubcategory, PremiumServiceProvider

async def connect_providers():
    """
    Connects provider services to subcategories by populating subcategory_id.
    """
    
    # Connect to MongoDB
    client = AsyncIOMotorClient(settings.MONGODB_URL)
    db_name = settings.MONGODB_URL.split('/')[-1].split('?')[0] or 'washlink_db'
    database = client[db_name]
    
    # Initialize Beanie
    await init_beanie(
        database=database,
        document_models=[ServiceCategory, ServiceSubcategory, PremiumServiceProvider]
    )
    
    print("[SCRIPT] Starting to connect providers to categories...")

    # 1. Fetch all Categories and Subcategories
    categories = await ServiceCategory.find_all().to_list()
    subcategories = await ServiceSubcategory.find_all().to_list()
    
    print(f"   [INFO] Found {len(categories)} categories and {len(subcategories)} subcategories.")
    
    # Build a lookup map: Category Name -> { Subcategory Name (lower) -> Subcategory ID }
    # Also a fallback map: Category Name -> First Subcategory ID (as default)
    
    cat_map = {}
    
    for cat in categories:
        cat_subs = [s for s in subcategories if s.category_id == cat.id]
        sub_map = {s.name.lower(): s.id for s in cat_subs}
        
        cat_map[cat.name] = {
            "id": cat.id,
            "sub_map": sub_map,
            "default_sub_id": cat_subs[0].id if cat_subs else None,
            "subs": cat_subs
        }
        print(f"   [MAP] {cat.name}: {len(cat_subs)} subcategories")

    # 2. Fetch all Premium Providers
    providers = await PremiumServiceProvider.find_all().to_list()
    print(f"   [INFO] Found {len(providers)} premium providers.")
    
    updated_count = 0
    
    for provider in providers:
        provider_updated = False
        if "Bole" in provider.company_name:
             print(f"   [DEBUG] Inspecting Bole Auto Spa services...")
        print(f"   [PROCESSING] {provider.company_name}...")
        
        for service in provider.services:
            # Check if this service needs mapping - FORCE CHECK for now to ensure IDs are correct
            # if not service.subcategory_id:
            
            # Try to find a match
            # Current data uses service_type as the Category Name (mostly)
            
            # Try to find a match
            # Current data uses service_type as the Category Name (mostly)
            
            raw_cat = str(service.service_type)
            # Handle Enum string representation if present (e.g. "ServiceType.CAR_WASH")
            if "ServiceType." in raw_cat:
                raw_cat = raw_cat.split(".")[-1] # This might give CAR_WASH, which is still not perfect
            
            # Manual Mapping from Service Type (or value) to Category Name
            TYPE_TO_CATEGORY = {
                "Premium Laundry Service": "Laundry",
                "By Hand Wash": "Laundry",
                "Machine Wash": "Laundry",
                "Dry Cleaning": "Laundry",
                "Car Wash": "Car Wash",
                "Home Cleaning": "Home Cleaning",
                "Office Cleaning": "Office Cleaning",
                "Carpet Cleaning": "Specialty Cleaning",
                "Upholstery Cleaning": "Specialty Cleaning",
                "Window Cleaning": "Specialty Cleaning",
                "Pool Cleaning": "Outdoor Cleaning",
                "Outdoor Cleaning": "Outdoor Cleaning",
                "Garden Cleaning": "Outdoor Cleaning",
                 # Handle raw enum names if they appear
                "PREMIUM_LAUNDRY": "Laundry",
                "BY_HAND_WASH": "Laundry",
                "MACHINE_WASH": "Laundry",
                "DRY_CLEANING": "Laundry",
                "CAR_WASH": "Car Wash",
                "HOME_CLEANING": "Home Cleaning",
                "OFFICE_CLEANING": "Office Cleaning",
                "CARPET_CLEANING": "Specialty Cleaning",
                "UPHOLSTERY_CLEANING": "Specialty Cleaning",
                "WINDOW_CLEANING": "Specialty Cleaning",
                "POOL_CLEANING": "Outdoor Cleaning",
                "OUTDOOR_CLEANING": "Outdoor Cleaning"
            }
            
            cat_name = TYPE_TO_CATEGORY.get(raw_cat, raw_cat)
            
            # Special fix for specific enum string found in logs
            if "ServiceType.PREMIUM_LAUNDRY" in str(service.service_type): cat_name = "Laundry"
            if "ServiceType.POOL_CLEANING" in str(service.service_type): cat_name = "Outdoor Cleaning"
            
            service_name_lower = service.name.lower()
            service_desc_lower = (service.description or "").lower()
            
            matched_sub_id = None
            
            # Check if we have this category
            if cat_name in cat_map:
                cat_data = cat_map[cat_name]
                sub_map = cat_data["sub_map"]
                
                # 1. Exact Name Match in Subcategories
                if service.name.lower() in sub_map:
                    matched_sub_id = sub_map[service.name.lower()]
                    print(f"      -> Exact Match: '{service.name}' -> ID: {matched_sub_id}")
                
                # 2. Partial Match: Subcategory name in Service Name
                if not matched_sub_id:
                    for sub_name, sub_id in sub_map.items():
                        if sub_name in service_name_lower:
                            matched_sub_id = sub_id
                            print(f"      -> Partial Match (Name): '{sub_name}' in '{service.name}' -> ID: {matched_sub_id}")
                            break
                
                # 3. Partial Match: Subcategory name in Description
                if not matched_sub_id:
                    for sub_name, sub_id in sub_map.items():
                        if sub_name in service_desc_lower:
                            matched_sub_id = sub_id
                            print(f"      -> Partial Match (Desc): '{sub_name}' in description -> ID: {matched_sub_id}")
                            break

                # 4. Fallback: Assign to the first subcategory or a 'General' one if exists
                if not matched_sub_id:
                    if cat_data["default_sub_id"]:
                        matched_sub_id = cat_data["default_sub_id"]
                        print(f"      -> Fallback: Assigning to default subcategory of {cat_name} -> ID: {matched_sub_id}")
                    else:
                        print(f"      [WARN] No default subcategory for {cat_name}")

            else:
                # Try to fuzzy match category? e.g. "By Hand Wash" is a subcategory of Laundry?
                # Handle special cases from seed data
                print(f"      [DEBUG] Unmatched: Cat='{cat_name}', Service='{service.name}'")

                if cat_name == "By Hand Wash":
                    if "Laundry" in cat_map:
                        laundry_subs = cat_map["Laundry"]["sub_map"]
                        if "hand wash" in laundry_subs:
                            matched_sub_id = laundry_subs["hand wash"]
                            print(f"      -> Fix: {cat_name} -> Laundry/Hand Wash")

                elif cat_name == "Machine Wash":
                    if "Laundry" in cat_map:
                        laundry_subs = cat_map["Laundry"]["sub_map"]
                        if "machine wash" in laundry_subs:
                            matched_sub_id = laundry_subs["machine wash"]
                            print(f"      -> Fix: {cat_name} -> Laundry/Machine Wash")
                
                else:
                    print(f"      [WARN] Unknown category '{cat_name}' for service '{service.name}'")

            if matched_sub_id:
                if service.subcategory_id != matched_sub_id:
                    print(f"      [UPDATE] '{service.name}': {service.subcategory_id} -> {matched_sub_id}")
                    service.subcategory_id = matched_sub_id
                    provider_updated = True
                else:
                    print(f"      [SKIP] '{service.name}': ID already matches")
        
        if provider_updated:
            await provider.save()
            updated_count += 1
            print(f"   [SAVE] Updated {provider.company_name}")
            
    print(f"\n[DONE] Update complete!")
    print(f"   [#] Providers updated: {updated_count}")
    
    client.close()

if __name__ == "__main__":
    asyncio.run(connect_providers())
