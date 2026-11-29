import asyncio
from motor.motor_asyncio import AsyncIOMotorClient
from passlib.context import CryptContext
from models.mongo_models import User, UserRole
from beanie import init_beanie
from core.security import get_password_hash

MONGO_URL = (
    "mongodb+srv://kalebeyasu:kalebeyasu@cluster0.rodg73f.mongodb.net/"
    "?retryWrites=true&w=majority&appName=Cluster0"
)
DB_NAME = "washlink_db"

EMAIL = "sales@washlink.com"
PASSWORD = "Sales@1234"

async def main():
    client = AsyncIOMotorClient(MONGO_URL)
    await init_beanie(database=client[DB_NAME], document_models=[User])

    pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
    hashed = pwd_context.hash(PASSWORD)

    existing = await User.find_one({"email": EMAIL})
    if existing:
        existing.role = UserRole.SALES
        existing.is_active = True
        existing.hashed_password = hashed
        await existing.save()
        print(f"Updated existing user to role=sales: {EMAIL}")
    else:
        user = User(
            email=EMAIL,
            phone_number="251911223344",
            hashed_password=hashed,
            full_name="Sales Representative",
            role=UserRole.SALES,
            is_active=True,
        )
        await user.insert()
        print(f"Created sales user: {EMAIL}")

    print("\n=== Login Credentials ===")
    print(f"Email   : {EMAIL}")
    print(f"Password: {PASSWORD}")
    client.close()

if __name__ == "__main__":
    asyncio.run(main())
