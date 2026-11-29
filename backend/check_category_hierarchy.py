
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

async def check_hierarchy():
    # Connect to MongoDB
    client = AsyncIOMotorClient(settings.MONGODB_URL)
    db_name = settings.MONGODB_URL.split('/')[-1].split('?')[0] or 'washlink_db'
    database = client[db_name]
    
    # Initialize Beanie
    await init_beanie(
        database=database,
        document_models=[PremiumServiceProvider, ServiceCategory, ServiceSubcategory]
    )
    
    print("\n--- Categories and Subcategories ---")
    categories = await ServiceCategory.find_all().to_list()
    
    # Create a map of Subcategory ID -> Name
    sub_map = {}
    
    for cat in categories:
        print(f"\nCategory: {cat.name} ({cat.id})")
        # Manually fetch subcategories
        subcategories = await ServiceSubcategory.find(ServiceSubcategory.category_id == cat.id).to_list()
        
        if subcategories:
            for sub in subcategories:
                print(f"  - Sub: {sub.name} ({sub.id})")
                sub_map[str(sub.id)] = {"name": sub.name, "category": cat.name}
        else:
            print("  (No subcategories)")
            
    print("\n--- Provider Services ---")
    providers = await PremiumServiceProvider.find_all().to_list()
    
    for provider in providers:
        print(f"\nProvider: {provider.company_name}")
        if provider.services:
            found_match = False
            for service in provider.services:
                sid = str(service.subcategory_id) if service.subcategory_id else "None"
                match_info = sub_map.get(sid, "UNKNOWN")
                
                status = "OK" if match_info != "UNKNOWN" else "DANGLING"
                if match_info != "UNKNOWN":
                    found_match = True
                    print(f"  Service: {service.name} -> ID: {sid} (Matches: {match_info['category']} / {match_info['name']})")
                else:
                    print(f"  Service: {service.name} -> ID: {sid} ({status})")
        else:
             print("  (No services)")

    client.close()

if __name__ == "__main__":
    asyncio.run(check_hierarchy())
