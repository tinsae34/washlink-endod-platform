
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

async def fix_providers():
    print(f"Connecting to MongoDB: {settings.MONGODB_URL}")
    client = AsyncIOMotorClient(settings.MONGODB_URL)
    db_name = settings.MONGODB_URL.split('/')[-1].split('?')[0] or 'washlink_db'
    database = client[db_name]
    print(f"Database: {db_name}")
    
    await init_beanie(
        database=database,
        document_models=[PremiumServiceProvider, ServiceCategory, ServiceSubcategory]
    )
    
    providers = await PremiumServiceProvider.find_all().to_list()
    print(f"Found {len(providers)} providers.")
    
    for provider in providers:
        print(f"Provider: {provider.company_name}")
        if not provider.services:
             print("  No services.")
             continue
             
        for service in provider.services:
            val = service.subcategory_id
            print(f"  Service: {service.name}")
            print(f"    ID Value: {val}")
            print(f"    ID Type: {type(val)}")
            print(f"    Is None? {val is None}")
            print(f"    Evaluates to False? {not val}")
            
    client.close()

if __name__ == "__main__":
    asyncio.run(fix_providers())
