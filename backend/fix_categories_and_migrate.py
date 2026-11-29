
import asyncio
import os
import sys
from dotenv import load_dotenv
from motor.motor_asyncio import AsyncIOMotorClient
from beanie import init_beanie
from models.mongo_models import (
    PremiumServiceProvider, ServiceCategory, ServiceSubcategory, 
    ServiceType, ServiceOffering, User
)

# Load environment variables
load_dotenv()

MONGODB_URL = "mongodb+srv://kalebeyasu:kalebeyasu@cluster0.rodg73f.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0"
if not MONGODB_URL:
    print("Error: MONGODB_URL environment variable not set")
    # Tries to guess or ask user? No, better to fail and ask for env.
    print("Please set MONGODB_URL in your .env file")
    exit(1)

# --- CONFIG DATA ---
CATEGORIES_DATA = [
    {
        "name": "Laundry",
        "name_am": "ልብስ ማጠቢያ",
        "description": "Professional laundry services for all your clothes",
        "description_am": "ለሁሉም ልብሶችዎ ሙያዊ የልብስ ማጠቢያ አገልግሎት",
        "icon": "shirt",
        "color": "#10B981",
        "display_order": 1,
        "subcategories": [
            {
                "name": "Hand Wash",
                "name_am": "በእጅ ማጠብ",
                "description": "Gentle hand washing for delicate items",
                "description_am": "ለስላሳ ዕቃዎች ለስላሳ በእጅ ማጠብ",
                "icon": "hand-left",
                "display_order": 1
            },
            {
                "name": "Machine Wash",
                "name_am": "በማሽን ማጠብ",
                "description": "Fast and efficient machine washing",
                "description_am": "ፈጣን እና ቀልጣፋ በማሽን ማጠብ",
                "icon": "water",
                "display_order": 2
            },
            {
                "name": "Premium Laundry",
                "name_am": "ፕሪሚየም ልብስ ማጠብ",
                "description": "Premium care for luxury items (Habesha Dress, Suits)",
                "description_am": "ለቅንጦት ዕቃዎች ፕሪሚየም እንክብካቤ (የሀበሻ ቀሚስ ፣ ሱፍ)",
                "icon": "sparkles",
                "display_order": 3
            },
            {
                "name": "Dry Cleaning",
                "name_am": "ድራይ ክሊኒንግ",
                "description": "Professional dry cleaning for Suits and Habesha Dresses",
                "description_am": "ለሱፍ እና ለሀበሻ ቀሚሶች ሙያዊ ድራይ ክሊኒንግ",
                "icon": "flash",
                "display_order": 4
            }
        ]
    },
    {
        "name": "Car Wash",
        "name_am": "መኪና ማጠቢያ",
        "description": "Complete car cleaning and detailing services",
        "description_am": "ሙሉ መኪና ማፅዳት እና ዝርዝር አገልግሎት",
        "icon": "car",
        "color": "#3B82F6",
        "display_order": 2,
        "subcategories": [
            {
                "name": "Exterior Wash",
                "name_am": "ውጭ ማጠብ",
                "description": "Complete exterior car wash",
                "description_am": "ሙሉ ውጭ መኪና ማጠብ",
                "icon": "car-sport",
                "display_order": 1
            },
            {
                "name": "Interior Cleaning",
                "name_am": "ውስጥ ማፅዳት",
                "description": "Deep interior cleaning and vacuuming",
                "description_am": "ጥልቅ ውስጥ ማፅዳት እና ቫኩሚንግ",
                "icon": "sparkles",
                "display_order": 2
            },
            {
                "name": "Full Detail",
                "name_am": "ሙሉ ዝርዝር",
                "description": "Complete inside and outside detailing",
                "description_am": "ሙሉ ውስጥ እና ውጭ ዝርዝር",
                "icon": "star",
                "display_order": 3
            },
            {
                "name": "Express Wash",
                "name_am": "ፈጣን ማጠብ",
                "description": "Quick 15-minute exterior wash",
                "description_am": "ፈጣን 15 ደቂቃ ውጭ ማጠብ",
                "icon": "flash",
                "display_order": 4
            }
        ]
    },
    {
        "name": "Home Cleaning",
        "name_am": "ቤት ማፅዳት",
        "description": "Professional home cleaning services",
        "description_am": "ሙያዊ የቤት ማፅዳት አገልግሎት",
        "icon": "home",
        "color": "#F59E0B",
        "display_order": 3,
        "subcategories": [
            {
                "name": "Regular Cleaning",
                "name_am": "መደበኛ ማፅዳት",
                "description": "Standard home cleaning service",
                "description_am": "መደበኛ የቤት ማፅዳት አገልግሎት",
                "icon": "home-outline",
                "display_order": 1
            },
            {
                "name": "Deep Cleaning",
                "name_am": "ጥልቅ ማፅዳት",
                "description": "Thorough deep cleaning of all areas",
                "description_am": "የሁሉም አካባቢዎች ጥልቅ ማፅዳት",
                "icon": "layers",
                "display_order": 2
            },
            {
                "name": "Move-in/Move-out",
                "name_am": "መግቢያ/መውጫ",
                "description": "Cleaning for moving in or out",
                "description_am": "ለመግባት ወይም ለመውጣት ማፅዳት",
                "icon": "arrow-forward-circle",
                "display_order": 3
            }
        ]
    },
    {
        "name": "Office Cleaning",
        "name_am": "ቢሮ ማፅዳት",
        "description": "Professional office and commercial cleaning",
        "description_am": "ሙያዊ የቢሮ እና የንግድ ማፅዳት",
        "icon": "business",
        "color": "#8B5CF6",
        "display_order": 4,
        "subcategories": [
            {
                "name": "Daily Maintenance",
                "name_am": "ዕለታዊ ጥገና",
                "description": "Daily office cleaning and maintenance",
                "description_am": "ዕለታዊ የቢሮ ማፅዳት እና ጥገና",
                "icon": "calendar",
                "display_order": 1
            },
            {
                "name": "Deep Office Cleaning",
                "name_am": "ጥልቅ ቢሮ ማፅዳት",
                "description": "Thorough deep cleaning of office spaces",
                "description_am": "የቢሮ ቦታዎች ጥልቅ ማፅዳት",
                "icon": "layers",
                "display_order": 2
            },
            {
                "name": "Sanitization",
                "name_am": "ማፅዳት",
                "description": "Professional sanitization and disinfection",
                "description_am": "ሙያዊ ማፅዳት እና ማፅዳት",
                "icon": "shield-checkmark",
                "display_order": 3
            }
        ]
    },
    {
        "name": "Specialty Cleaning",
        "name_am": "ልዩ ማፅዳት",
        "description": "Specialized cleaning for specific items",
        "description_am": "ለተወሰኑ ዕቃዎች ልዩ ማፅዳት",
        "icon": "construct",
        "color": "#EC4899",
        "display_order": 5,
        "subcategories": [
            {
                "name": "Carpet Cleaning",
                "name_am": "ምንጣፍ ማፅዳት",
                "description": "Professional carpet and rug cleaning",
                "description_am": "ሙያዊ ምንጣፍ ማፅዳት",
                "icon": "square",
                "display_order": 1
            },
            {
                "name": "Upholstery Cleaning",
                "name_am": "የወንበር ማፅዳት",
                "description": "Sofa and furniture fabric cleaning",
                "description_am": "ሶፋ እና የቤት ቁሳቁስ ጨርቅ ማፅዳት",
                "icon": "bed",
                "display_order": 2
            },
            {
                "name": "Window Cleaning",
                "name_am": "መስኮት ማፅዳት",
                "description": "Professional window and glass cleaning",
                "description_am": "ሙያዊ መስኮት እና ብርጭቆ ማፅዳት",
                "icon": "grid",
                "display_order": 3
            }
        ]
    },
    {
        "name": "Outdoor Cleaning",
        "name_am": "ውጭ ማፅዳት",
        "description": "Outdoor and exterior cleaning services",
        "description_am": "ውጭ እና ውጫዊ ማፅዳት አገልግሎት",
        "icon": "leaf",
        "color": "#14B8A6",
        "display_order": 6,
        "subcategories": [
            {
                "name": "Garden Cleaning",
                "name_am": "አትክልት ማፅዳት",
                "description": "Garden and yard maintenance",
                "description_am": "አትክልት እና ግቢ ጥገና",
                "icon": "leaf",
                "display_order": 1
            },
            {
                "name": "Pool Cleaning",
                "name_am": "ገንዳ ማፅዳት",
                "description": "Swimming pool cleaning and maintenance",
                "description_am": "የመዋኛ ገንዳ ማፅዳት እና ጥገና",
                "icon": "water",
                "display_order": 2
            },
            {
                "name": "Pressure Washing",
                "name_am": "በግፊት ማጠብ",
                "description": "High-pressure cleaning for driveways and patios",
                "description_am": "ለመንገዶች እና ፓቲዮዎች ከፍተኛ ግፊት ማፅዳት",
                "icon": "thunderstorm",
                "display_order": 3
            }
        ]
    }
]

# Migration Mapping
SERVICE_TYPE_MAPPING = {
    # Laundry
    "By Hand Wash": ("Laundry", "Hand Wash"),
    "Premium Laundry Service": ("Laundry", "Machine Wash"), # Consolidated to Machine Wash
    "Machine Wash": ("Laundry", "Machine Wash"),
    "Dry Cleaning": ("Laundry", "Hand Wash"), # Consolidated to Hand Wash (Delicate)
    "shorts": ("Laundry", "Machine Wash"),
    
    # Car
    "Car Wash": ("Car Wash", "Exterior Wash"),
    
    # Home & Office
    "Home Cleaning": ("Home Cleaning", "Regular Cleaning"),
    "Office Cleaning": ("Office Cleaning", "Daily Maintenance"),
    
    # Specialty
    "Carpet Cleaning": ("Specialty Cleaning", "Carpet Cleaning"),
    "Upholstery Cleaning": ("Specialty Cleaning", "Upholstery Cleaning"),
    "Window Cleaning": ("Specialty Cleaning", "Window Cleaning"),
    "Pool Cleaning": ("Outdoor Cleaning", "Pool Cleaning"),
    "Outdoor Cleaning": ("Outdoor Cleaning", "Garden Cleaning"),
}

async def fix_categories_and_migrate():
    print("[INFO] Starting Universal Fix Script...")
    
    # 1. Connect
    client = AsyncIOMotorClient(MONGODB_URL)
    # Handle explicit DB name from URL or default
    try:
        database = client.get_default_database()
    except Exception:
        db_name = MONGODB_URL.split('/')[-1].split('?')[0] or 'washlink_db'
        if not db_name: 
            db_name = 'washlink_db'
        database = client[db_name]
        print(f"[INFO] Using database: {db_name}")
    await init_beanie(database=database, document_models=[PremiumServiceProvider, ServiceCategory, ServiceSubcategory, User])
    
    print("[OK] Connected to database.")

    # 2. Ensure Categories & Subcategories exist (Upsert)
    print("\n[INFO] Verifying Categories & Subcategories...")
    
    for cat_data in CATEGORIES_DATA:
        subcategories_data = cat_data.pop("subcategories", [])
        
        # Check if category exists
        category = await ServiceCategory.find_one({"name": cat_data["name"]})
        if not category:
            category = ServiceCategory(**cat_data)
            await category.insert()
            print(f"   [+] Created Category: {cat_data['name']}")
        else:
            # Update fields if needed? For now just ensure existence
            pass
            
        # Check Subcategories
        for sub_data in subcategories_data:
            sub_data["category_id"] = category.id
            subcategory = await ServiceSubcategory.find_one({"name": sub_data["name"], "category_id": category.id})
            
            if not subcategory:
                subcategory = ServiceSubcategory(**sub_data)
                await subcategory.insert()
                print(f"      [+] Created Subcategory: {sub_data['name']}")
    
    print("[OK] Categories verification complete.")

    # 3. Migrate Services
    print("\n[INFO] Migrating Legacy Services...")
    
    # Build lookup map
    categories = await ServiceCategory.find_all().to_list()
    subcategories = await ServiceSubcategory.find_all().to_list()
    
    lookup_map = {}
    for sub in subcategories:
        parent = next((c for c in categories if c.id == sub.category_id), None)
        if parent:
            lookup_map[(parent.name, sub.name)] = sub.id
            
    providers = await PremiumServiceProvider.find_all().to_list()
    updated_count = 0
    services_migrated = 0
    
    for provider in providers:
        changed = False
        new_services = []
        
        for service in provider.services:
            if service.subcategory_id:
                new_services.append(service)
                continue
            
            # Try to match by service_type enum value
            mapping = None
            if service.service_type:
                # Handle both enum value and string match
                st_val = service.service_type.value if hasattr(service.service_type, 'value') else service.service_type
                mapping = SERVICE_TYPE_MAPPING.get(st_val)
            
            # If no mapping by type, try name?
            if not mapping:
                # Basic name matching fallback
                if "Shorts" in service.name or "shorts" in service.name:
                     mapping = ("Laundry", "Machine Wash")
                
            if mapping:
                cat_name, sub_name = mapping
                sub_id = lookup_map.get((cat_name, sub_name))
                if sub_id:
                    service.subcategory_id = sub_id
                    changed = True
                    services_migrated += 1
                    print(f"   [FIX] Mapped '{service.name}' ({service.service_type}) -> {cat_name}/{sub_name}")
            
            new_services.append(service)
            
        if changed:
            provider.services = new_services
            await provider.save()
            updated_count += 1
            
    print(f"\n[DONE] Migration Complete!")
    print(f"   Providers Updated: {updated_count}")
    print(f"   Services Fixed: {services_migrated}")
    
    client.close()

if __name__ == "__main__":
    asyncio.run(fix_categories_and_migrate())
