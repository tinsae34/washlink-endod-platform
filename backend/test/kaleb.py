# test_mongo_direct.py
import asyncio
import logging
from motor.motor_asyncio import AsyncIOMotorClient

# Set up logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# 🔥 PASTE YOUR CONNECTION STRING HERE
MONGODB_URL = "mongodb+srv://kaleb:kaleb@cluster0.rodg73f.mongodb.net/washlink_db?retryWrites=true&w=majority&appName=Cluster0"

# Optional: Increase timeout
TIMEOUT = 15000  # 15 seconds


async def test_connection():
    client = None
    try:
        logger.info("🚀 Starting MongoDB connection test...")
        logger.info("Using connection URL: %s", MONGODB_URL)

        # Create client
        client = AsyncIOMotorClient(
            MONGODB_URL,
            serverSelectionTimeoutMS=TIMEOUT,
            connectTimeoutMS=TIMEOUT,
            socketTimeoutMS=TIMEOUT,
        )

        # Send ping command
        logger.info("📡 Sending 'ping' to MongoDB Atlas...")
        await client.admin.command("ping")

        # If we get here, connection succeeded
        logger.info("✅ SUCCESS: Connected to MongoDB Atlas!")
        logger.info("🎉 Database connection is working properly.")

    except Exception as e:
        logger.error("❌ FAILED: Could not connect to MongoDB Atlas.")
        logger.error("")
        logger.error("💥 Error details: %s", str(e))
        logger.error("")
        logger.error("💡 Common fixes:")
        logger.error("   1. Check your password — 'kalebeyasu' might not be the correct password")
        logger.error("   2. URL-encode special characters (e.g., @ → %40, $ → %24)")
        logger.error("   3. Add your IP to MongoDB Atlas IP Access List")
        logger.error("   4. Try using a mobile hotspot if on a restricted network")
        logger.error("   5. Make sure the database name is included: /washlink_db")

    finally:
        if client:
            client.close()
            logger.info("🔌 Connection closed.")


if __name__ == "__main__":
    asyncio.run(test_connection())