import asyncio
import os
from dotenv import load_dotenv
from motor.motor_asyncio import AsyncIOMotorClient
from beanie import init_beanie
from models.mongo_models import (
    PremiumServiceProvider, ServiceCategory, ServiceSubcategory, 
    ServiceType, ServiceOffering, User, ProviderStatus
)

load_dotenv()

MONGODB_URL = os.getenv("MONGODB_URL")
if not MONGODB_URL:
    print("Error: MONGODB_URL environment variable not set")
    exit(1)

# Mapping from old ServiceType enum to (Category Name, Subcategory Name)
# Adjust these mappings based on your actual categories/subcategories in seed_categories.py
SERVICE_TYPE_MAPPING = {
    # Laundry
    ServiceType.BY_HAND_WASH: ("Laundry", "Hand Wash"),
    ServiceType.PREMIUM_LAUNDRY: ("Laundry", "Premium Laundry"),
    ServiceType.MACHINE_WASH: ("Laundry", "Machine Wash"),
    ServiceType.DRY_CLEANING: ("Laundry", "Dry Cleaning"),
    
    # Car
    ServiceType.CAR_WASH: ("Car Wash", "Exterior Wash"), # Defaulting to Exterior
    
    # Home & Office
    ServiceType.HOME_CLEANING: ("Home Cleaning", "Regular Cleaning"),
    ServiceType.OFFICE_CLEANING: ("Office Cleaning", "Daily Maintenance"),
    
    # Specialty
    ServiceType.CARPET_CLEANING: ("Specialty Cleaning", "Carpet Cleaning"),
    ServiceType.UPHOLSTERY_CLEANING: ("Specialty Cleaning", "Upholstery Cleaning"),
    ServiceType.WINDOW_CLEANING: ("Specialty Cleaning", "Window Cleaning"),
    ServiceType.POOL_CLEANING: ("Outdoor Cleaning", "Pool Cleaning"),
    ServiceType.OUTDOOR_CLEANING: ("Outdoor Cleaning", "Garden Cleaning"),
}

async def migrate_legacy_services():
    print("Connecting to database...")
    client = AsyncIOMotorClient(MONGODB_URL)
    database = client.get_default_database()
    
    # Initialize Beanie with necessary models
    await init_beanie(
        database=database,
        document_models=[
            PremiumServiceProvider, ServiceCategory, ServiceSubcategory, User
        ]
    )
    
    print("Fetching categories and subcategories...")
    categories = await ServiceCategory.find_all().to_list()
    subcategories = await ServiceSubcategory.find_all().to_list()
    
    # Build a lookup map: (CategoryName, SubcategoryName) -> SubcategoryID
    lookup_map = {}
    for sub in subcategories:
        # Find parent category
        parent = next((c for c in categories if c.id == sub.category_id), None)
        if parent:
            lookup_map[(parent.name, sub.name)] = sub.id

    print(f"Loaded {len(lookup_map)} subcategory mappings.")
    
    providers = await PremiumServiceProvider.find_all().to_list()
    print(f"Found {len(providers)} premium providers to check.")
    
    updated_count = 0
    services_updated_count = 0
    
    for provider in providers:
        provider_changed = False
        new_services = []
        
        for service in provider.services:
            # If subcategory_id is already set, skip
            if service.subcategory_id:
                new_services.append(service)
                continue
                
            # If service_type is present, try to migrate
            if service.service_type:
                mapping = SERVICE_TYPE_MAPPING.get(service.service_type)
                if mapping:
                    cat_name, sub_name = mapping
                    sub_id = lookup_map.get((cat_name, sub_name))
                    
                    if sub_id:
                        print(f"Migrating '{service.name}' ({service.service_type}) -> {cat_name} / {sub_name}")
                        service.subcategory_id = sub_id
                        provider_changed = True
                        services_updated_count += 1
                    else:
                        print(f"Warning: Could not find subcategory ID for {cat_name}/{sub_name}")
                else:
                    print(f"Warning: No mapping found for service type: {service.service_type}")
            
            new_services.append(service)
        
        if provider_changed:
            provider.services = new_services
            await provider.save()
            updated_count += 1
            
    print(f"\nMigration Complete!")
    print(f"Providers updated: {updated_count}")
    print(f"Services migrated: {services_updated_count}")
    
    client.close()

if __name__ == "__main__":
    asyncio.run(migrate_legacy_services())
