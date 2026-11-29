
import asyncio
import os
from dotenv import load_dotenv
from motor.motor_asyncio import AsyncIOMotorClient
from beanie import init_beanie
from models.mongo_models import Item, ServiceCategory, ServiceSubcategory

load_dotenv()

MONGODB_URL = "mongodb+srv://kalebeyasu:kalebeyasu@cluster0.rodg73f.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0"

# Standard Items Data
ITEMS_DATA = [
    # Hand Wash Items
    {"name": "T-Shirt (Hand)", "price": 30.0, "subcategory": "Hand Wash"},
    {"name": "Trousers (Hand)", "price": 40.0, "subcategory": "Hand Wash"},
    {"name": "Shirt (Hand)", "price": 35.0, "subcategory": "Hand Wash"},
    {"name": "Jacket (Hand)", "price": 60.0, "subcategory": "Hand Wash"},
    {"name": "Shorts (Hand)", "price": 25.0, "subcategory": "Hand Wash"},
    
    # Machine Wash Items
    {"name": "T-Shirt", "price": 20.0, "subcategory": "Machine Wash"},
    {"name": "Trousers", "price": 30.0, "subcategory": "Machine Wash"},
    {"name": "Jeans", "price": 35.0, "subcategory": "Machine Wash"},
    {"name": "Shirt", "price": 25.0, "subcategory": "Machine Wash"},
    {"name": "Shorts", "price": 15.0, "subcategory": "Machine Wash"},
    {"name": "Bedsheet", "price": 50.0, "subcategory": "Machine Wash"},
    {"name": "Towel", "price": 20.0, "subcategory": "Machine Wash"},
    
    # Premium Laundry Items (Luxury)
    {"name": "Luxury Silk Dress", "price": 150.0, "subcategory": "Premium Laundry"},
    {"name": "Designer Scarf", "price": 80.0, "subcategory": "Premium Laundry"},
    {"name": "Embroidered Tablecloth", "price": 120.0, "subcategory": "Premium Laundry"},

    # Dry Cleaning Items (Habesha Dress, Suits)
    {"name": "Habesha Dress (Kemis)", "price": 350.0, "subcategory": "Dry Cleaning"},
    {"name": "Men's Suit (Full)", "price": 300.0, "subcategory": "Dry Cleaning"},
    {"name": "Suit Jacket", "price": 150.0, "subcategory": "Dry Cleaning"},
    {"name": "Suit Trousers", "price": 120.0, "subcategory": "Dry Cleaning"},
    {"name": "Habesha Netela", "price": 100.0, "subcategory": "Dry Cleaning"},
]

async def seed_standard_items():
    print("[INFO] Starting Standard Items Seeder...")
    
    client = AsyncIOMotorClient(MONGODB_URL)
    # Handle DB name
    try:
        database = client.get_default_database()
    except Exception:
        db_name = MONGODB_URL.split('/')[-1].split('?')[0] or 'washlink_db'
        if not db_name: db_name = 'washlink_db'
        database = client[db_name]
        
    await init_beanie(database=database, document_models=[Item, ServiceCategory, ServiceSubcategory])
    
    # Find "Laundry" Category
    laundry_cat = await ServiceCategory.find_one({"name": "Laundry"})
    if not laundry_cat:
        print("[ERROR] 'Laundry' category not found. Please run fix_categories_and_migrate.py first.")
        return

    # Find Subcategories
    subcats = await ServiceSubcategory.find({"category_id": laundry_cat.id}).to_list()
    subcat_map = {s.name: s.id for s in subcats}
    
    print(f"[INFO] Found {len(subcats)} subcategories for Laundry.")
    
    count = 0
    for item_data in ITEMS_DATA:
        sub_name = item_data.pop("subcategory")
        sub_id = subcat_map.get(sub_name)
        
        if not sub_id:
            print(f"   [WARN] Subcategory '{sub_name}' not found. Skipping {item_data['name']}")
            # Debug: print available subcategories
            # print(f"Available: {list(subcat_map.keys())}")
            continue
            
        # Check if item exists
        existing = await Item.find_one({"name": item_data["name"]})
        if existing:
            existing.category_id = laundry_cat.id
            existing.subcategory_id = sub_id
            existing.price = item_data["price"]
            await existing.save()
            print(f"   [UPD] Updated {item_data['name']}")
        else:
            item = Item(
                **item_data,
                category_id=laundry_cat.id,
                subcategory_id=sub_id,
                category=laundry_cat.name # Legacy field
            )
            await item.insert()
            print(f"   [NEW] Created {item_data['name']}")
        count += 1
            
    print(f"\n[DONE] Processed {count} items.")
    client.close()

if __name__ == "__main__":
    asyncio.run(seed_standard_items())
