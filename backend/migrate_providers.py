import asyncio
import sys
import os
from datetime import datetime, timedelta
import certifi

# Add backend directory to path
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from motor.motor_asyncio import AsyncIOMotorClient
from beanie import init_beanie
from core.config import get_settings
from models.mongo_models import PremiumServiceProvider
from schemas.premium_service_provider import MonetizationType


async def migrate_providers():
    settings = get_settings()
    # Initialize connection
    client = AsyncIOMotorClient(
        settings.MONGODB_URL,
        tlsCAFile=certifi.where() if "mongodb+srv" in settings.MONGODB_URL else None
    )
    
    await init_beanie(
        database=client[settings.MONGODB_DB_NAME],
        document_models=[PremiumServiceProvider]
    )
    
    # Calculate expiry date (90 days from now)
    trial_expiry = datetime.utcnow() + timedelta(days=90)
    
    # Fetch all providers
    providers = await PremiumServiceProvider.find_all().to_list()
    count = 0
    
    for provider in providers:
        provider.monetization_type = MonetizationType.SUBSCRIPTION
        provider.commission_rate = 0.0
        provider.subscription_status = "active"
        
        # If they already have an expiry that is FURTHER in the future, don't shorten it
        if not provider.subscription_expiry or provider.subscription_expiry < trial_expiry:
            provider.subscription_expiry = trial_expiry
            
        await provider.save()
        count += 1
        print(f"Migrated provider: {provider.company_name}")
        
    print(f"\nMigration complete. Updated {count} providers successfully to a 3-month free tier.")

if __name__ == "__main__":
    asyncio.run(migrate_providers())
