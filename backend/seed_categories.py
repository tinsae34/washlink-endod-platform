"""
Seed script for Service Categories and Subcategories.
Run this script to populate the database with initial categories.

Usage: python seed_categories.py
"""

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
from models.mongo_models import ServiceCategory, ServiceSubcategory
from bson import ObjectId

# Define categories and subcategories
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
                "description": "Premium care with special detergents",
                "description_am": "በልዩ ሳሙና ፕሪሚየም እንክብካቤ",
                "icon": "sparkles",
                "display_order": 3
            },
            {
                "name": "Dry Cleaning",
                "name_am": "ድራይ ክሊኒንግ",
                "description": "Professional dry cleaning for suits and delicates",
                "description_am": "ለሱት እና ለስላሳ ልብሶች ሙያዊ ድራይ ክሊኒንግ",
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
    },
    {
        "name": "Premium Laundry",
        "name_am": "ፕሪሚየም ልብስ ማጠቢያ",
        "description": "High-end premium laundry services with special care",
        "description_am": "ከልዩ እንክብካቤ ጋር ከፍተኛ ደረጃ ፕሪሚየም የልብስ ማጠቢያ አገልግሎት",
        "icon": "star",
        "color": "#A855F7",
        "display_order": 7,
        "subcategories": [
            {
                "name": "Luxury Fabric Care",
                "name_am": "የቅንጦት ጨርቅ እንክብካቤ",
                "description": "Special care for luxury and designer fabrics",
                "description_am": "ለቅንጦት እና ዲዛይነር ጨርቆች ልዩ እንክብካቤ",
                "icon": "diamond",
                "display_order": 1
            },
            {
                "name": "Express Premium Service",
                "name_am": "ፈጣን ፕሪሚየም አገልግሎት",
                "description": "Fast premium laundry with same-day delivery",
                "description_am": "በተመሳሳይ ቀን ማድረስ ፈጣን ፕሪሚየም ልብስ ማጠብ",
                "icon": "flash",
                "display_order": 2
            },
            {
                "name": "Eco-Friendly Premium",
                "name_am": "ለአካባቢ ተስማሚ ፕሪሚየም",
                "description": "Premium service using eco-friendly detergents",
                "description_am": "ለአካባቢ ተስማሚ ሳሙና በመጠቀም ፕሪሚየም አገልግሎት",
                "icon": "leaf",
                "display_order": 3
            },
            {
                "name": "Stain Removal Specialist",
                "name_am": "የቆሻሻ ማስወገጃ ስፔሻሊስት",
                "description": "Expert stain removal for tough stains",
                "description_am": "ለከባድ ቆሻሻዎች ባለሙያ ቆሻሻ ማስወገጃ",
                "icon": "color-wand",
                "display_order": 4
            }
        ]
    }
]


async def seed_categories():
    """Seed the database with initial categories and subcategories"""
    
    # Connect to MongoDB
    client = AsyncIOMotorClient(settings.MONGODB_URL)
    db_name = settings.MONGODB_URL.split('/')[-1].split('?')[0] or 'washlink_db'
    database = client[db_name]
    
    # Initialize Beanie
    await init_beanie(
        database=database,
        document_models=[ServiceCategory, ServiceSubcategory]
    )
    
    print("[SEED] Starting to seed categories...")
    
    # Clear existing categories and subcategories (optional - comment out to preserve existing data)
    existing_categories = await ServiceCategory.count()
    if existing_categories > 0:
        print(f"   [!] Found {existing_categories} existing categories. Skipping seed to preserve data.")
        print("   [TIP] To reseed, delete existing categories first or uncomment the deletion lines.")
        # Uncomment below to force reseed:
        # await ServiceSubcategory.delete_all()
        # await ServiceCategory.delete_all()
        # print("   [DEL] Deleted existing categories and subcategories")
        client.close()
        return
    
    categories_created = 0
    subcategories_created = 0
    
    for cat_data in CATEGORIES_DATA:
        # Extract subcategories before creating category
        subcategories_data = cat_data.pop("subcategories", [])
        
        # Create category
        category = ServiceCategory(**cat_data)
        await category.insert()
        categories_created += 1
        print(f"   [OK] Created category: {cat_data['name']}")
        
        # Create subcategories
        for sub_data in subcategories_data:
            sub_data["category_id"] = category.id
            subcategory = ServiceSubcategory(**sub_data)
            await subcategory.insert()
            subcategories_created += 1
            print(f"      |-- Created subcategory: {sub_data['name']}")
    
    print(f"\n[DONE] Seeding complete!")
    print(f"   [#] Categories created: {categories_created}")
    print(f"   [#] Subcategories created: {subcategories_created}")
    
    client.close()


if __name__ == "__main__":
    asyncio.run(seed_categories())
