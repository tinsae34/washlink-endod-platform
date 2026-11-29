"""
Script to add Premium Laundry category to existing database
"""

import asyncio
import os
import sys
from dotenv import load_dotenv

load_dotenv()
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from motor.motor_asyncio import AsyncIOMotorClient
from beanie import init_beanie
from core.config import settings
from models.mongo_models import ServiceCategory, ServiceSubcategory

async def add_premium_laundry_category():
    """Add Premium Laundry category with subcategories"""
    
    # Connect to MongoDB
    client = AsyncIOMotorClient(settings.MONGODB_URL)
    db_name = settings.MONGODB_URL.split('/')[-1].split('?')[0] or 'washlink_db'
    database = client[db_name]
    
    # Initialize Beanie
    await init_beanie(
        database=database,
        document_models=[ServiceCategory, ServiceSubcategory]
    )
    
    print("[ADD] Adding Premium Laundry category...")
    
    # Check if category already exists
    existing = await ServiceCategory.find_one(ServiceCategory.name == "Premium Laundry")
    if existing:
        print("   [!] Premium Laundry category already exists!")
        client.close()
        return
    
    # Create Premium Laundry category
    category = ServiceCategory(
        name="Premium Laundry",
        name_am="ፕሪሚየም ልብስ ማጠቢያ",
        description="High-end premium laundry services with special care",
        description_am="ከልዩ እንክብካቤ ጋር ከፍተኛ ደረጃ ፕሪሚየም የልብስ ማጠቢያ አገልግሎት",
        icon="star",
        color="#A855F7",
        display_order=7,
        is_active=True
    )
    await category.insert()
    print(f"   [OK] Created category: Premium Laundry (ID: {category.id})")
    
    # Create subcategories
    subcategories_data = [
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
    
    for sub_data in subcategories_data:
        sub_data["category_id"] = category.id
        sub_data["is_active"] = True
        subcategory = ServiceSubcategory(**sub_data)
        await subcategory.insert()
        print(f"      |-- Created subcategory: {sub_data['name']}")
    
    print(f"\n[DONE] Premium Laundry category added successfully!")
    print(f"   Category ID: {category.id}")
    print(f"   Subcategories: {len(subcategories_data)}")
    
    client.close()


if __name__ == "__main__":
    asyncio.run(add_premium_laundry_category())
