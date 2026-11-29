
import asyncio
import os
from dotenv import load_dotenv
from motor.motor_asyncio import AsyncIOMotorClient
from beanie import init_beanie
from models.mongo_models import PremiumServiceProvider, ServiceCategory, ServiceSubcategory, Item

MONGODB_URL = "mongodb+srv://kalebeyasu:kalebeyasu@cluster0.rodg73f.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0"

async def debug_ids():
    print("[DEBUG] Debugging DB IDs for Car Wash...")
    client = AsyncIOMotorClient(MONGODB_URL)
    try:
        db = client.get_default_database()
    except Exception:
        db = client['washlink_db']
        
    await init_beanie(database=db, document_models=[PremiumServiceProvider, ServiceCategory, ServiceSubcategory, Item])
    
    # 1. Check Categories
    cat = await ServiceCategory.find_one({"name": "Car Wash"})
    if not cat:
        print("[ERROR] Car Wash category NOT found")
        return
    print(f"[OK] Car Wash Category ID: {cat.id}")
    
    # 2. Check Subcategories
    # Fetch all subcategories for this category
    subs = await ServiceSubcategory.find({"category_id": cat.id}).to_list()
    if not subs:
        print("[ERROR] No subcategories found for Car Wash")
    else:
        print(f"[INFO] Found {len(subs)} subcategories:")
        sub_ids = []
        for s in subs:
            print(f"   - {s.name} (ID: {s.id})")
            sub_ids.append(str(s.id))
        
    # 3. Check Providers with ANY of these subcategories
    print("\n[INFO] Checking Providers...")
    providers = await PremiumServiceProvider.find_all().to_list()
    count = 0
    for p in providers:
        has_sub = False
        # print(f"   Checking {p.company_name}...")
        for s in p.services:
            if str(s.subcategory_id) in sub_ids:
                has_sub = True
                print(f"      [MATCH] Provider: {p.company_name} | Service: {s.name} (SubID: {s.subcategory_id})")
            else:
                if "Car" in p.company_name or "Auto" in p.company_name:
                    print(f"      [NO MATCH] Provider: {p.company_name} | Service: {s.name} (SubID: {s.subcategory_id})")
        if has_sub: count += 1
            
    print(f"   -> Total Providers offering Car Wash services with CORRECT IDs: {count}")
    
    client.close()

if __name__ == "__main__":
    asyncio.run(debug_ids())
