from fastapi import Depends, HTTPException, status, Request
from crud.mongo_user import user_mongo_crud
from models.mongo_models import User, UserRole, ServiceProvider, Driver, PremiumServiceProvider
from core.security import verify_token
from typing import Optional
import uuid
import logging

# Set up logger for this module
logger = logging.getLogger(__name__)

async def get_current_user(request: Request) -> User:
    # Check for token in cookies first (web app), then Authorization header (mobile app)
    logger.info("🚨 get_current_user called instead of get_current_service_provider!")
    logger.info(f"   Request URL: {request.url}")
    token = request.cookies.get('access_token')
    
    # If no cookie token, check Authorization header
    if not token:
        auth_header = request.headers.get('Authorization')
        if auth_header and auth_header.startswith('Bearer '):
            token = auth_header.replace('Bearer ', '')
    
    if not token:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Not authenticated")
    
    payload = verify_token(token)
    if not payload:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid token")
    
    # Check if this is a driver token
    if payload.get("role") == "driver":
        logger.info("🔄 get_current_user: Detected driver token, redirecting to driver endpoint...")
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED, 
            detail="Driver token detected. Please use driver-specific endpoints."
        )
    
    # Check if this is a service provider token
    if payload.get("role") == "service_provider":
        logger.info("🔄 get_current_user: Detected service provider token, handling as provider...")
        provider_id = payload.get("provider_id")
        if not provider_id:
            raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid provider token")
        
        provider = await ServiceProvider.get(provider_id)
        if not provider:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Provider not found")
        
        if not provider.is_active:
            raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Inactive provider")
        
        # Return provider as if it were a user (this is a temporary fix)
        # We need to create a User-like object from the provider
        from models.mongo_models import User, UserRole
        # Create a temporary user object with provider data
        temp_user = User(
            email=provider.email,
            phone_number=str(provider.phone_number),
            full_name=provider.full_name,
            role=UserRole.ADMIN,  # Give admin access for now
            is_verified=True,
            id=provider.id
        )
        logger.info(f"🔄 Returning provider {provider.full_name} as user")
        return temp_user
    
    # Check if this is a premium provider token
    if payload.get("role") == "premium_provider":
        logger.info("🔄 get_current_user: Detected premium provider token, handling as provider...")
        provider_id = payload.get("user_id")
        if not provider_id:
            raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid premium provider token")
        
        provider = await PremiumServiceProvider.get(provider_id)
        if not provider:
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Premium provider not found")
        
        # Return premium provider as if it were a user
        from models.mongo_models import User, UserRole
        temp_user = User(
            email=provider.contact_person_email or provider.company_email or "",
            phone_number=str(provider.contact_person_phone or provider.company_phone or ""),
            full_name=provider.contact_person_name or provider.company_name or "Premium Provider",
            role=UserRole.PREMIUM_PROVIDER,  # Use isolated official role
            is_verified=True,
            id=provider.id
        )
        logger.info(f"🔄 Returning premium provider {provider.company_name} as user")
        return temp_user
    
    # Normal user token handling
    user_id = payload.get("user_id")
    if not user_id:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid token")
    
    user = await user_mongo_crud.get(user_id)
    if not user:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User not found")
    
    return user

async def get_current_active_user(current_user: User = Depends(get_current_user)) -> User:
    if not current_user.is_active:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Inactive user")
    return current_user

# ============================
# Service Provider dependencies
# ============================

async def get_current_service_provider_fixed(request: Request) -> ServiceProvider:
    # Providers authenticate with a token that contains provider_id
    logger.info("=" * 50)
    logger.info("🔍 get_current_service_provider called!")
    logger.info("=" * 50)
    logger.info("🚨 THIS FUNCTION IsS BEING CALLED!")
    logger.info("🚨 THIS FUNCTION IS BEING CALLED!")
    logger.info("🚨 THIS FUNCTION IS BEING CALLED!")
    logger.info(f"   Request URL: {request.url}")
    logger.info(f"   Request method: {request.method}")
    logger.info(f"   All headers: {dict(request.headers)}")
    
    token = request.cookies.get('access_token')
    logger.info(f"   Token from cookie: {token[:20] if token else 'None'}...")
    
    if not token:
        auth_header = request.headers.get('Authorization')
        logger.info(f"   Auth header: {auth_header}")
        if auth_header and auth_header.startswith('Bearer '):
            token = auth_header.replace('Bearer ', '')
            logger.info(f"   Extracted token from Bearer: {token[:20]}...")
        else:
            logger.info(f"   No valid Authorization header found")
    else:
        logger.info(f"   Using token from cookie: {token[:20]}...")

    logger.info(f"   Final token: {token[:20] if token else 'None'}...")

    if not token:
        logger.error("❌ No token found")
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Not authenticated")

    payload = verify_token(token)
    logger.info(f"   Token payload: {payload}")
    
    if not payload:
        logger.error("❌ Token verification failed")
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid token")

    provider_id = payload.get("provider_id")
    logger.info(f"   Provider ID from token: {provider_id}")
    
    if not provider_id:
        logger.error("❌ No provider_id in token")
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid provider token")

    try:
        logger.info(f"   Attempting to get provider from database...")
        logger.info(f"   Provider ID: {provider_id}")
        logger.info(f"   Provider ID type: {type(provider_id)}")
        provider = await ServiceProvider.get(provider_id)
        logger.info(f"   Provider lookup result: {provider}")
        if not provider:
            logger.error(f"❌ Provider not found: {provider_id}")
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Provider not found")
        else:
            logger.info(f"✅ Provider found: {provider.full_name}")
    except Exception as e:
        logger.error(f"❌ Error getting provider from database: {e}")
        logger.error(f"   Exception type: {type(e)}")
        import traceback
        logger.error(traceback.format_exc())
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid token")

    if not provider.is_active:
        logger.error(f"❌ Provider inactive: {provider_id}")
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Inactive provider")

    logger.info(f"✅ Provider authenticated: {provider.full_name}")
    return provider

# ============================
# Driver dependencies
# ============================

async def get_current_driver(request: Request) -> Driver:
    """
    Authenticate the current driver using either:
    1. 'driver_session' cookie (for web clients)
    2. JWT token in Authorization header (for mobile clients)
    
    Cookie format: driver_{driver_id}_{timestamp}
    JWT token format: Bearer <token>
    
    Raises:
        401 UNAUTHORIZED — if no authentication method found or invalid.
        400 BAD REQUEST — if driver account is inactive.
    """
    logger.info("🚗 get_current_driver invoked")
    logger.info(f"   Request URL: {request.url}")
    logger.info(f"   All cookies: {dict(request.cookies)}")
    logger.info(f"   Authorization header: {request.headers.get('Authorization')}")
    
    # --- Step 1: Check for JWT token in Authorization header first ---
    auth_header = request.headers.get('Authorization')
    if auth_header and auth_header.startswith('Bearer '):
        token = auth_header.replace('Bearer ', '')
        logger.info(f"   JWT token found: {token[:20]}...")
        
        try:
            # Verify JWT token
            payload = verify_token(token)
            if not payload:
                raise HTTPException(
                    status_code=status.HTTP_401_UNAUTHORIZED,
                    detail="Invalid JWT token"
                )
            
            # Check if this is a driver token
            if payload.get("role") != "driver":
                raise HTTPException(
                    status_code=status.HTTP_401_UNAUTHORIZED,
                    detail="Token is not for a driver"
                )
            
            driver_id = payload.get("driver_id")
            if not driver_id:
                raise HTTPException(
                    status_code=status.HTTP_401_UNAUTHORIZED,
                    detail="Invalid driver token"
                )
            
            # Fetch driver from database
            from models.mongo_models import PydanticObjectId
            driver_object_id = PydanticObjectId(driver_id)
            driver = await Driver.get(driver_object_id)
            if not driver:
                raise HTTPException(
                    status_code=status.HTTP_404_NOT_FOUND,
                    detail="Driver not found"
                )
            
            if not driver.is_active:
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail="Driver account is inactive"
                )
            
            logger.info(f"✅ Driver authenticated via JWT: {driver.full_name}")
            return driver
            
        except HTTPException:
            raise
        except Exception as e:
            logger.error(f"❌ JWT token verification failed: {e}")
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid JWT token"
            )
    
    # --- Step 2: Fall back to cookie authentication ---
    driver_session = request.cookies.get("driver_session")
    logger.info(f"   driver_session cookie: {driver_session}")
    
    if not driver_session:
        logger.warning("❌ No authentication method found (no JWT token or cookie)")
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Driver not authenticated - no session cookie or JWT token"
        )
    
    # --- Step 2: Validate cookie format ---
    if not driver_session.startswith("driver_"):
        logger.warning(f"❌ Invalid driver_session format: {driver_session}")
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid driver session format"
        )
    
    # --- Step 3: Extract driver_id ---
    try:
        # Split by underscore and get the second part (index 1)
        parts = driver_session.split("_")
        if len(parts) < 2:
            raise IndexError("Not enough parts in session")
        driver_id = parts[1]
        logger.info(f"   Extracted driver_id: {driver_id}")
        logger.info(f"   driver_id type: {type(driver_id)}")
    except IndexError:
        logger.warning(f"❌ Malformed driver_session cookie: {driver_session}")
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Malformed driver session"
        )
    
    # --- Step 4: Convert driver_id to PydanticObjectId ---
    try:
        from models.mongo_models import PydanticObjectId
        driver_object_id = PydanticObjectId(driver_id)
        logger.info(f"   Converted to PydanticObjectId: {driver_object_id}")
    except Exception as e:
        logger.error(f"❌ Error converting driver_id to PydanticObjectId: {e}")
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid driver ID format"
        )
    
    # --- Step 5: Fetch driver from DB ---
    try:
        logger.info(f"   Fetching driver from database with ID: {driver_object_id}")
        driver = await Driver.get(driver_object_id)
        if not driver:
            logger.warning(f"❌ Driver not found in DB: {driver_id}")
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Driver not found"
            )
        logger.info(f"   Driver found: {driver.full_name}")
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"❌ Database error fetching driver: {e}")
        logger.error(f"   Exception type: {type(e)}")
        import traceback
        logger.error(traceback.format_exc())
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Error fetching driver from database"
        )
    
    # --- Step 6: Check if driver is active ---
    if not driver.is_active:
        logger.warning(f"❌ Driver account inactive: {driver_id}")
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Driver account is inactive"
        )
    
    logger.info(f"✅ Driver authenticated successfully: {driver.full_name} (ID: {driver.id})")
    return driver
def require_role(required_role: UserRole):
    async def role_checker(current_user: User = Depends(get_current_active_user)) -> User:
        user_role = current_user.role
        if required_role == UserRole.ADMIN and user_role != UserRole.ADMIN:
            raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Admin access required")
        elif required_role == UserRole.MANAGER and user_role not in [UserRole.ADMIN, UserRole.MANAGER]:
            raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Manager or Admin access required")
        return current_user
    return role_checker

async def get_admin_user(current_user: User = Depends(require_role(UserRole.ADMIN))) -> User:
    return current_user

async def get_manager_user(current_user: User = Depends(require_role(UserRole.MANAGER))) -> User:
    return current_user

async def get_manager_or_provider_user(current_user: User = Depends(get_current_active_user)) -> User:
    if current_user.role not in [UserRole.ADMIN, UserRole.MANAGER, UserRole.PREMIUM_PROVIDER]:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Manager, Admin or Provider access required")
    return current_user

async def get_sales_or_manager_user(current_user: User = Depends(get_current_active_user)) -> User:
    if current_user.role not in [UserRole.ADMIN, UserRole.MANAGER, UserRole.SALES, UserRole.PREMIUM_PROVIDER]:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Sales, Manager or Admin access required")
    return current_user

async def get_sales_or_admin_user(current_user: User = Depends(get_current_active_user)) -> User:
    if current_user.role not in [UserRole.ADMIN, UserRole.SALES]:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Sales or Admin access required")
    return current_user


async def get_blog_editor_user(current_user: User = Depends(get_current_active_user)) -> User:
    """Admin, manager, or sales can create and edit blog / news posts."""
    if current_user.role not in [UserRole.ADMIN, UserRole.MANAGER, UserRole.SALES]:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Admin, manager, or sales access is required to manage blog posts.",
        )
    return current_user


async def get_user_or_higher(current_user: User = Depends(get_current_active_user)) -> User:
    return current_user

# ============================
# Premium Service Provider dependencies
# ============================

async def get_current_premium_provider(request: Request) -> PremiumServiceProvider:
    """Authenticate the current premium service provider (company)"""
    
    auth_header = request.headers.get('Authorization')
    if not auth_header or not auth_header.startswith('Bearer '):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Not authenticated"
        )
        
    token = auth_header.replace('Bearer ', '')
    payload = verify_token(token)
    
    if not payload:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid token"
        )
        
    # Check role
    if payload.get("role") != "premium_provider":
        # Maybe allow if it's admin? For now strict.
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not a premium provider token"
        )
        
    provider_id = payload.get("sub")
    if not provider_id:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid token subject")
        
    try:
        from beanie import PydanticObjectId
        provider = await PremiumServiceProvider.get(PydanticObjectId(provider_id))
        if not provider:
            raise HTTPException(status_code=404, detail="Provider not found")
            
        if not provider.is_active:
             raise HTTPException(status_code=400, detail="Provider account is inactive")
             
        return provider
    except Exception as e:
        logger.error(f"Auth error: {str(e)}")
        raise HTTPException(status_code=401, detail="Authentication failed")