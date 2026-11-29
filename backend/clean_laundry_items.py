
import asyncio
from dotenv import load_dotenv
from motor.motor_asyncio import AsyncIOMotorClient
from beanie import init_beanie
from models.mongo_models import Item, ServiceCategory, ServiceSubcategory

load_dotenv()

MONGODB_URL = "mongodb+srv://kalebeyasu:kalebeyasu@cluster0.rodg73f.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0"

# Items we explicitly WANT to keep
KEEP_ITEMS = {
    "Premium Laundry": [
        "Luxury Silk Dress", "Designer Scarf", "Embroidered Tablecloth"
    ],
    "Dry Cleaning": [
        "Habesha Dress (Kemis)", "Men's Suit (Full)", "Suit Jacket", 
        "Suit Trousers", "Habesha Netela"
    ]
}

async def clean_laundry_categories():
    print("[INFO] Starting Laundry Category Cleanup...")
    
    client = AsyncIOMotorClient(MONGODB_URL)
    try:
        database = client.get_default_database()
    except Exception:
        db_name = 'washlink_db'
        database = client[db_name]
        
    await init_beanie(database=database, document_models=[Item, ServiceCategory, ServiceSubcategory])
    
    # 1. Get Laundry Category
    laundry_cat = await ServiceCategory.find_one({"name": "Laundry"})
    if not laundry_cat:
        print("[ERROR] Laundry category not found.")
        return

    # 2. Iterate Subcategories to Clean
    for sub_name, keep_list in KEEP_ITEMS.items():
        subcat = await ServiceSubcategory.find_one({
            "name": sub_name, 
            "category_id": laundry_cat.id
        })
        
        if not subcat:
            print(f"[WARN] Subcategory '{sub_name}' not found.")
            continue
            
        print(f"\n[SCAN] Checking '{sub_name}'...")
        
        # Find all items in this subcategory
        items = await Item.find({"subcategory_id": subcat.id}).to_list()
        
        deleted_count = 0
        for item in items:
            if item.name not in keep_list:
                print(f"   [DEL] Delete '{item.name}' (Not in allowed list)")
                await item.delete()
                deleted_count += 1
            else:
                print(f"   [KEEP] '{item.name}'")
                
        print(f"   -> Deleted {deleted_count} items from {sub_name}")

    print("\n[DONE] Cleanup complete.")
    client.close()

if __name__ == "__main__":
    asyncio.run(clean_laundry_categories())
