
import asyncio
import os
import sys
from dotenv import load_dotenv
from motor.motor_asyncio import AsyncIOMotorClient
import json
from bson import json_util

# Load environment variables
load_dotenv()

async def dump_raw():
    uri = os.getenv("MONGODB_URL")
    if not uri:
        print("MONGODB_URL not found in environment.")
        return
        
    client = AsyncIOMotorClient(uri)
    db_name = uri.split('/')[-1].split('?')[0] or 'washlink_db'
    db = client[db_name]
    
    print("\n--- Subcategories ---")
    subcats = await db.service_subcategories.find().to_list(None)
    for s in subcats:
        print(f"{s['_id']} : {s['name']}")
        
    print("\n--- Provider: Aqua Clean Ethiopia ---")
    provider = await db.premium_service_providers.find_one({"company_name": "Aqua Clean Ethiopia"})
    if provider:
        print(json.dumps(json.loads(json_util.dumps(provider)), indent=2))
    else:
        print("Provider 'Aqua Clean Ethiopia' not found.")
        
    client.close()

if __name__ == "__main__":
    loop = asyncio.new_event_loop()
    loop.run_until_complete(dump_raw())
