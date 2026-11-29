import asyncio
import os
import sys

# Add project root to sys.path
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from motor.motor_asyncio import AsyncIOMotorClient
from beanie import init_beanie
from models.mongo_models import PremiumServiceProvider
from core.config import settings
from core.security import get_password_hash

async def main():
    client = AsyncIOMotorClient(settings.MONGODB_URL)
    await init_beanie(database=client[settings.MONGODB_DB_NAME], document_models=[PremiumServiceProvider])
    
    provider = await PremiumServiceProvider.find_one({"contact_person_email": "sara@quickwash.et"})
    if not provider:
        provider = await PremiumServiceProvider.find_one({"company_email": "sara@quickwash.et"})
        
    if not provider:
        print("Provider sara@quickwash.et not found!")
        return
        
    # Force update the password to password123
    provider.hashed_password = get_password_hash("password123")
    await provider.save()
    print("✅ Successfully updated Sara's password to: password123")

if __name__ == "__main__":
    asyncio.run(main())
