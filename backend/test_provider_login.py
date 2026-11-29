import asyncio
import os
import sys

# Add project root to sys.path
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from motor.motor_asyncio import AsyncIOMotorClient
from beanie import init_beanie
from models.mongo_models import PremiumServiceProvider
from core.config import settings

async def main():
    client = AsyncIOMotorClient(settings.MONGODB_URL)
    # The database name from settings
    await init_beanie(database=client[settings.MONGODB_DB_NAME], document_models=[PremiumServiceProvider])
    
    provider = await PremiumServiceProvider.find_one({"contact_person_email": "sara@quickwash.et"})
    if not provider:
        provider = await PremiumServiceProvider.find_one({"company_email": "sara@quickwash.et"})
        
    if not provider:
        print("❌ Provider sara@quickwash.et not found!")
        return
        
    print(f"✅ Found provider: {provider.company_name}")
    print(f"📧 Email: {provider.contact_person_email}")
    print(f"🔑 Hashed Password: {provider.hashed_password}")
    print(f"💰 Subscription Status: {provider.subscription_status}")

if __name__ == "__main__":
    asyncio.run(main())
