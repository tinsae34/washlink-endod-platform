import asyncio
from motor.motor_asyncio import AsyncIOMotorClient
from passlib.context import CryptContext
from models.mongo_models import User, UserRole
from beanie import init_beanie
from core.security import get_password_hash

async def main():
    client = AsyncIOMotorClient('mongodb://localhost:27017')
    await init_beanie(database=client.washlink, document_models=[User])
    
    existing = await User.find_one({'email': 'sales@washlink.com'})
    if existing:
        print('User already exists!')
        return
        
    pwd_context = CryptContext(schemes=['bcrypt'], deprecated='auto')
    hashed = pwd_context.hash('password123')
    
    user = User(
        email='sales@washlink.com',
        phone_number='251911223340',
        hashed_password=hashed,
        full_name='Demo Sales Manager',
        role=UserRole.SALES,
        is_active=True,
        is_verified=True
    )
    await user.insert()
    print('User created successfully.')

if __name__ == '__main__':
    asyncio.run(main())
