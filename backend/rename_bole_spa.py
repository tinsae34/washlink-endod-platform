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
from models.mongo_models import PremiumServiceProvider

async def rename_provider():
    # Connect to MongoDB
    client = AsyncIOMotorClient(settings.MONGODB_URL)
    db_name = settings.MONGODB_URL.split('/')[-1].split('?')[0] or 'washlink_db'
    database = client[db_name]
    
    # Initialize Beanie
    await init_beanie(
        database=database,
        document_models=[PremiumServiceProvider]
    )
    
    # Check for "Bole Auto Spa" (since Bole Spa wasn't found)
    provider = await PremiumServiceProvider.find_one(PremiumServiceProvider.company_name == "Bole Auto Spa")
    
    if provider:
        print(f"Found provider: {provider.company_name} ({provider.id})")
        provider.company_name = "Prestige Auto Detailers"
        provider.description = "Elite car detailing and washing services."
        await provider.save()
        print("Successfully renamed to 'Prestige Auto Detailers'.")
    else:
        print("Provider 'Bole Auto Spa' not found.")
        
        # Check if already renamed
        existing = await PremiumServiceProvider.find_one(PremiumServiceProvider.company_name == "Prestige Auto Detailers")
        if existing:
            print(f"Provider 'Prestige Auto Detailers' already exists ({existing.id}).")

    client.close()

if __name__ == "__main__":
    asyncio.run(rename_provider())
