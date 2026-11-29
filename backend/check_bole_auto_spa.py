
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

async def check_bole():
    # Connect to MongoDB
    client = AsyncIOMotorClient(settings.MONGODB_URL)
    db_name = settings.MONGODB_URL.split('/')[-1].split('?')[0] or 'washlink_db'
    database = client[db_name]
    
    # Initialize Beanie
    await init_beanie(
        database=database,
        document_models=[PremiumServiceProvider, ServiceCategory, ServiceSubcategory]
    )
    
    print("\n--- Car Wash Category ---")
    car_wash = await ServiceCategory.find_one(ServiceCategory.name == "Car Wash")
    if car_wash:
        print(f"Category: {car_wash.name} ({car_wash.id})")
        subcategories = await ServiceSubcategory.find(ServiceSubcategory.category_id == car_wash.id).to_list()
        car_wash_subs = [s.id for s in subcategories]
        for sub in subcategories:
            print(f"  - Sub: {sub.name} ({sub.id})")
    else:
        print("Car Wash category not found!")
        car_wash_subs = []

    print("\n--- Bole Auto Spa ---")
    bole = await PremiumServiceProvider.find_one(PremiumServiceProvider.company_name == "Bole Auto Spa")
    if bole:
        if bole.services:
            for service in bole.services:
                sid = service.subcategory_id
                
                match_status = "MATCH!" if sid in car_wash_subs else "NO MATCH"
                
                # Check what category it DOES match
                parent_cat = "Unknown"
                if sid:
                    sub_obj = await ServiceSubcategory.get(sid)
                    if sub_obj:
                         cat_obj = await ServiceCategory.get(sub_obj.category_id)
                         if cat_obj:
                             parent_cat = cat_obj.name
                
                print(f"  Service: {service.name}")
                print(f"    ID: {sid}")
                print(f"    Parent Category: {parent_cat}")
                print(f"    Status: {match_status}")
    else:
        print("Bole Auto Spa not found!")

    client.close()

if __name__ == "__main__":
    asyncio.run(check_bole())
