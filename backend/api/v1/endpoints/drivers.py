# ==============================================================================
# API Router for Driver Management
# ==============================================================================
# This file contains all API endpoints related to driver operations, including
# creation, retrieval, updates, and approvals. It follows best practices by
# separating API logic from database models and using a helper function to
# map database objects to API response schemas, ensuring consistency and
# maintainability.
# ==============================================================================

from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, status, Query, Request, Path, Response
from bson import ObjectId
from datetime import datetime, timezone
import logging

# --- Project Imports ---
# Adjust these import paths if your project structure is different
from api.deps import get_manager_user, get_admin_user, get_sales_or_manager_user, get_sales_or_admin_user
from api.deps import get_current_driver  # Separate import to ensure it's loaded
from schemas.driver import DriverCreate, DriverUpdate, DriverResponse, DriverStatus, DriverApproval , DriverLogin
from models.mongo_models import User, Driver, PydanticObjectId, UserRole # Import VehicleType Enum
from services.notification_service import notification_service
from  utils.otp_service import send_otp_sms, verify_otp
from services.auth_service import verify_otp as verify_otp_afromessage

# Set up logger
logger = logging.getLogger(__name__)
logger.info("🚗 Importing get_current_driver function")
# --- Router Initialization ---
# Using a prefix and tags helps organize your API and auto-generated docs
router = APIRouter(
    tags=["Drivers"],
    redirect_slashes=False
)


# --- Helper Function for Data Mapping ---
# This is the key to fixing all endpoints. It centralizes the logic for
# converting a database `Driver` object into an API `DriverResponse` object.

def _map_driver_to_response(driver: Driver, api_data: Optional[dict] = None) -> DriverResponse:
    """
    Safely maps a Driver database document to a DriverResponse API schema.
    
    Args:
        driver: The Beanie Document object from the database.
        api_data: Optional dictionary of data from the original API request,
                  used for fields not stored in the database (e.g., license_number).

    Returns:
        A Pydantic DriverResponse object ready to be sent to the client.
    """
    if api_data is None:
        api_data = {}

    # The Driver model does not have 'is_available'. We can infer it from status.
    is_available = driver.status == DriverStatus.AVAILABLE

    return DriverResponse(
        id=str(driver.id),
        full_name=driver.full_name,  # Uses the @property from your model
        email=driver.email,
        phone_number=driver.phone_number,
        password="redacted",  # Never send a real password back to the client
       license_number=api_data.get("license_number") or "", # Not stored in DB model
        vehicle_type=driver.vehicle_type.value,
        vehicle_plate=driver.vehicle_plate,
        current_location=[driver.current_longitude, driver.current_latitude] if driver.current_longitude is not None else None,
        
        # Fields that exist in both the DB model and the response schema
        status=driver.status,
        is_verified=driver.is_verified,
        rating=driver.rating,
        total_deliveries=driver.total_deliveries,
        created_at=driver.created_at,
        updated_at=driver.updated_at,
        
        # Field that exists in the response but not the DB model
        is_available=is_available,
        registered_by_sales=str(driver.registered_by_sales) if getattr(driver, 'registered_by_sales', None) else None,
    )


# --- API Endpoints ---

@router.post(
    "/", 
    response_model=DriverResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Create a new driver"
)
async def create_driver(
    driver_data: DriverCreate,
    current_user: User = Depends(get_sales_or_manager_user)
):
    """Creates a new driver after transforming API data to match the database model."""
    if await Driver.find_one({"$or": [{"email": driver_data.email}, {"phone_number": driver_data.phone_number}]}):
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="A driver with this email or phone number already exists.",
        )

    api_data = driver_data.model_dump()
    
    name_parts = api_data.get("full_name", "").split()
    first_name = name_parts[0] if name_parts else ""
    last_name = " ".join(name_parts[1:]) if len(name_parts) > 1 else ""

    longitude, latitude = (None, None)
    if api_data.get("current_location"):
        longitude, latitude = api_data["current_location"]

    db_driver_data = {
        "first_name": first_name,
        "last_name": last_name,
        "email": api_data["email"],
        "phone_number": api_data["phone_number"],
        "vehicle_type": api_data["vehicle_type"],
        "vehicle_plate": api_data["vehicle_plate"],
        "current_latitude": latitude,
        "current_longitude": longitude,
        "last_location_update": datetime.now(timezone.utc) if latitude is not None else None,
        "is_verified": True,
        "is_active": True,
        "total_deliveries": 0,
        "rating": 0.0,
        "status": DriverStatus.OFFLINE,
        "created_by_id": current_user.id if current_user.role == UserRole.SALES else None,
        "registered_by_sales": current_user.id if current_user.role == UserRole.SALES else None,
    }

    try:
        new_driver = Driver(**db_driver_data)
        await new_driver.insert()
    except Exception as e:
        print(f"CRITICAL: Error creating driver in DB: {e}") 
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"An unexpected error occurred: {e}",
        )

    # (Optional) Notification service call
    # ...

    return _map_driver_to_response(new_driver, api_data)


@router.get("/", response_model=List[DriverResponse], summary="Get all drivers")
async def get_drivers(
    status: Optional[DriverStatus] = None,
    approval_status: Optional[str] = None,
    current_user: User = Depends(get_sales_or_manager_user)
):
    """Retrieves a list of all drivers, with optional filtering."""
    query = {}
    if status:
        query["status"] = status
    if approval_status:
        query["is_verified"] = approval_status.lower() == "approved"
        
    if current_user.role == UserRole.SALES:
        query["registered_by_sales"] = current_user.id
    
    drivers = await Driver.find(query).to_list()
    # Use the helper function to correctly map each driver to the response model
    return [_map_driver_to_response(driver) for driver in drivers]


# ==============================
# Driver Order Management Endpoints (MOVED HERE - Must come before /{driver_id} catch-all route)
# ==============================

@router.get("/driver-orders", summary="Get driver's assigned orders - FINAL")
async def get_driver_orders(
    current_driver: Driver = Depends(get_current_driver),
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=1000)
):
    """
    Get current driver's assigned orders
    Endpoint: GET /api/v1/drivers/driver-orders
    """
    logger.info("=" * 50)
    logger.info("🚗 get_driver_orders endpoint called!")
    logger.info(f"🚗 current_driver type: {type(current_driver)}")
    logger.info(f"🚗 current_driver: {current_driver}")
    logger.info("=" * 50)
    logger.info(f"   Driver: {current_driver.full_name} (ID: {current_driver.id})")
    logger.info(f"   Skip: {skip}, Limit: {limit}")
    
    driver_id_str = str(current_driver.id)
    logger.info(f"   Searching for orders with driver_id: {driver_id_str}")
    
    # Import the order CRUD here to avoid circular imports
    from crud.mongo_order import order_mongo_crud
    
    orders = await order_mongo_crud.get_by_driver(
        driver_id_str,
        skip=skip,
        limit=limit
    )
    
    logger.info(f"   Found {len(orders)} orders")
    
    # Debug: Show details of found orders
    for i, order in enumerate(orders):
        logger.info(f"   Order {i+1}: ID={order.id}, driver_id={order.driver_id}, status={order.status}")
    
    # Import the order response mapping function
    from api.v1.endpoints.orders import _map_order_to_response
    
    return [_map_order_to_response(order) for order in orders]

@router.put("/driver-orders/{order_id}/status", summary="Update order status (Driver only)")
async def update_driver_order_status(
    order_id: str,
    status_data: dict,
    current_driver: Driver = Depends(get_current_driver)
):
    """
    Update order status (Driver only)
    Endpoint: PUT /api/v1/drivers/driver-orders/{order_id}/status
    """
    logger.info(f"🔄 Driver updating order status:")
    logger.info(f"   Order ID: {order_id}")
    logger.info(f"   Driver: {current_driver.full_name} (ID: {current_driver.id})")
    logger.info(f"   Status data: {status_data}")
    
    try:
        # Import the order CRUD here to avoid circular imports
        from crud.mongo_order import order_mongo_crud
        from models.mongo_models import OrderStatus
        from datetime import datetime, timezone
        
        order = await order_mongo_crud.get(order_id)
        if not order:
            raise HTTPException(status_code=404, detail="Order not found")
        
        # Verify the order belongs to this driver
        if str(order.driver_id) != str(current_driver.id):
            raise HTTPException(status_code=403, detail="Not authorized to update this order")
        
        # Update order status
        new_status = status_data.get("status")
        if new_status:
            # Convert status to uppercase and handle different formats
            status_upper = new_status.upper()
            
            # Map common status formats to actual OrderStatus enum values
            status_mapping = {
                "PICKED_UP": "OUT_FOR_DELIVERY",  # Driver picks up from service provider
                "DELIVERED": "DELIVERED", 
                "COMPLETED": "COMPLETED",
                "CANCELLED": "CANCELLED",
                "ASSIGNED": "ASSIGNED",
                "READY_FOR_PICKUP": "READY_FOR_PICKUP",
                "OUT_FOR_DELIVERY": "OUT_FOR_DELIVERY",
                "IN_PROGRESS": "IN_PROGRESS"
            }
            
            mapped_status = status_mapping.get(status_upper)
            if mapped_status and hasattr(OrderStatus, mapped_status):
                order.status = getattr(OrderStatus, mapped_status)
                
                # Set appropriate timestamps based on status
                if mapped_status == "OUT_FOR_DELIVERY":  # Driver picked up from service provider
                    order.accepted_at = datetime.now(timezone.utc)
                elif mapped_status == "DELIVERED":
                    order.completed_at = datetime.now(timezone.utc)
                elif mapped_status == "CANCELLED":
                    # For cancelled orders, we'll use the note field for cancellation reason
                    if "reason" in status_data:
                        order.note = f"Driver cancelled: {status_data['reason']}"
                
                updated_order = await order_mongo_crud.update(order_id, order)
                
                # Import the order response mapping function
                from api.v1.endpoints.orders import _map_order_to_response
                
                return {
                    "message": "Order status updated successfully", 
                    "order": _map_order_to_response(updated_order)
                }
            else:
                raise HTTPException(status_code=400, detail=f"Invalid status: {new_status}")
        else:
            raise HTTPException(status_code=400, detail="Status is required")
            
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error updating driver order status: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Error updating order status: {str(e)}")

# ==============================
# Individual Driver Management (Catch-all route - must come AFTER specific routes)
# ==============================

@router.get("/{driver_id}", response_model=DriverResponse, summary="Get a single driver by ID")
async def get_driver(
    driver_id: str = Path(..., pattern="^[0-9a-fA-F]{24}$"),
    current_user: User = Depends(get_sales_or_manager_user)
):
    """Retrieves a specific driver by their unique ID."""
    if not ObjectId.is_valid(driver_id):
        raise HTTPException(status_code=400, detail="Invalid driver ID format.")
        
    driver = await Driver.get(PydanticObjectId(driver_id))
    if not driver:
        raise HTTPException(status_code=404, detail="Driver not found")
        
    if current_user.role == UserRole.SALES and str(getattr(driver, 'registered_by_sales', None)) != str(current_user.id):
        raise HTTPException(status_code=403, detail="Not authorized to view this driver")
    
    return _map_driver_to_response(driver)


@router.put("/{driver_id}", response_model=DriverResponse, summary="Update a driver's information")
async def update_driver(
    driver_id: str,
    driver_update: DriverUpdate,
    current_user: User = Depends(get_sales_or_manager_user)
):
    """Updates a driver's information. Only provided fields will be updated."""
    if not ObjectId.is_valid(driver_id):
        raise HTTPException(status_code=400, detail="Invalid driver ID format.")

    driver = await Driver.get(PydanticObjectId(driver_id))
    if not driver:
        raise HTTPException(status_code=404, detail="Driver not found")
        
    if current_user.role == UserRole.SALES and str(getattr(driver, 'registered_by_sales', None)) != str(current_user.id):
        raise HTTPException(status_code=403, detail="Not authorized to update this driver")
    
    update_data = driver_update.model_dump(exclude_unset=True)

    # Special handling for location, as it's split in the DB model
    if "current_location" in update_data and update_data["current_location"]:
        driver.current_longitude, driver.current_latitude = update_data["current_location"]
        driver.last_location_update = datetime.now(timezone.utc)
        del update_data["current_location"] # Remove it so the loop doesn't process it

    for field, value in update_data.items():
        if hasattr(driver, field):
            setattr(driver, field, value)
    
    await driver.save()
    return _map_driver_to_response(driver, driver_update.model_dump())


@router.post("/{driver_id}/approve", summary="Approve or reject a driver")
async def approve_driver(
    driver_id: str,
    approval: DriverApproval,
    current_user: User = Depends(get_admin_user)
):
    """Sets the verification status for a driver (Admin only)."""
    if not ObjectId.is_valid(driver_id):
        raise HTTPException(status_code=400, detail="Invalid driver ID format.")

    driver = await Driver.get(PydanticObjectId(driver_id))
    if not driver:
        raise HTTPException(status_code=404, detail="Driver not found")
        
    driver.is_verified = approval.approval_status.lower() == "approved"
    await driver.save()
    
    return {
        "message": f"Driver has been successfully {approval.approval_status.lower()}",
        "driver_id": str(driver.id),
        "is_verified": driver.is_verified
    }
# ==============================
# Driver Authentication Endpoints (Following Service Provider Pattern)
# ==============================

@router.post("/request-otp", summary="Request OTP for driver login")
async def request_driver_otp(otp_request: dict):
    """
    Request OTP for driver login - validates driver exists and is active
    """
    try:
        phone_number = otp_request.get("phone_number")
        if not phone_number:
            raise HTTPException(status_code=400, detail="Phone number is required")
        
        # Check if driver exists and is active
        driver = await Driver.find_one({"phone_number": phone_number})
        if not driver:
            raise HTTPException(
                status_code=404, 
                detail="Phone number not registered as a driver. Please contact admin to register."
            )

        if not driver.is_active:
            raise HTTPException(
                status_code=403,
                detail="Your account is inactive. Please contact admin."
            )

        # Generate OTP and send via AfroMessage
        from utils.otp_service import generate_otp
        otp_code = generate_otp()
        otp = send_otp_sms(str(phone_number), otp_code)
        
        return {
            "message": "OTP sent successfully to your phone number",
            "phone_number": phone_number
        }
        
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to send OTP: {str(e)}")
@router.post("/login", summary="Driver login with phone number and OTP - UPDATED")
async def driver_login(credentials: DriverLogin, response: Response):
    """
    Login a driver using phone number and OTP verification.
    Returns JWT token for authenticated requests.
    """
    try:
        # Format phone number for AfroMessage verification
        formatted_phone = str(credentials.phone_number)
        if not formatted_phone.startswith('251'):
            formatted_phone = '251' + formatted_phone.lstrip('0')

        # Verify OTP using AfroMessage API
        is_verified = await verify_otp_afromessage(formatted_phone, str(credentials.otp))

        if not is_verified:
            raise HTTPException(status_code=401, detail="Invalid OTP")

        # Authenticate driver - use original phone number format for DB lookup
        original_phone = str(credentials.phone_number)
        logger.info(f"Looking up driver with phone: {original_phone}")
        driver = await Driver.find_one({"phone_number": original_phone})

        if not driver:
            raise HTTPException(status_code=404, detail="Driver not found")

        if not driver.is_active:
            raise HTTPException(status_code=403, detail="Driver account is inactive")

        # Set driver session cookie (6 months)
        from datetime import timedelta
        
        # Create a simple session identifier for the driver
        driver_session_id = f"driver_{driver.id}_{int(datetime.now().timestamp())}"
        logger.info(f"🍪 Setting driver session cookie: {driver_session_id}")
        
        # Generate JWT token for the driver
        from core.security import create_access_token
        from datetime import timedelta
        
        # Create JWT token with driver information
        token_data = {
            "driver_id": str(driver.id),
            "phone_number": driver.phone_number,
            "role": "driver"
        }
        access_token = create_access_token(
            data=token_data,
            expires_delta=timedelta(days=180)  # 6 months
        )
        
        # Create response data
        response_data = {
            "message": "Login successful",
            "access_token": access_token,
            "token_type": "bearer",
            "driver": {
                "id": str(driver.id),
                "full_name": driver.full_name,
                "phone_number": driver.phone_number,
                "status": driver.status,
                "is_verified": driver.is_verified
            }
        }
        
        # Set secure HTTP-only cookie for driver session
        response.set_cookie(
            key="driver_session",
            value=driver_session_id,
            httponly=True,
            secure=False,  # Set to True in production with HTTPS
            samesite="lax",
            max_age=60*60*24*180,  # 6 months
            path="/"
        )
        
        # Store driver session in database or cache (you can use Redis for this)
        # For now, we'll store it in a simple way
        # Note: Driver model doesn't have last_login field, so we skip this

        # Return response with cookie
        from fastapi.responses import JSONResponse
        json_response = JSONResponse(content=response_data)
        json_response.set_cookie(
            key="driver_session",
            value=driver_session_id,
            httponly=True,
            secure=False,  # Set to True in production with HTTPS
            samesite="lax",
            max_age=60*60*24*180,  # 6 months
            path="/"
        )
        logger.info(f"🍪 Cookie set successfully: driver_session={driver_session_id}")
        logger.info(f"🍪 Response headers will include Set-Cookie")
        return json_response

    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Driver login failed: {e}")
        raise HTTPException(status_code=500, detail=f"Login failed: {str(e)}")


# ==============================
# Driver Order Management Endpoints
# ==============================

@router.get("/test-simple", summary="Test simple endpoint")
async def test_simple():
    """Test endpoint without dependencies"""
    logger.info("🧪 Test simple endpoint called!")
    return {"message": "Simple endpoint working"}

@router.get("/test-driver-auth", summary="Test driver authentication")
async def test_driver(request: Request):
    """Test endpoint to verify driver authentication is working"""
    logger.info("🧪 Test driver auth endpoint called!")
    try:
        current_driver = await get_current_driver(request)
        return {"message": "Driver authentication working", "driver": current_driver.full_name}
    except Exception as e:
        logger.error(f"❌ Error in test_driver: {e}")
        return {"error": str(e)}
@router.get("/driver-orders", summary="Get driver's assigned orders - FINAL")
async def get_driver_orders(
    current_driver: Driver = Depends(get_current_driver),
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=1000)
):
    """
    Get current driver's assigned orders
    Endpoint: GET /api/v1/drivers/driver-orders
    """
    logger.info("=" * 50)
    logger.info("🚗 get_driver_orders endpoint called!")
    logger.info(f"🚗 current_driver type: {type(current_driver)}")
    logger.info(f"🚗 current_driver: {current_driver}")
    logger.info("=" * 50)
    logger.info(f"   Driver: {current_driver.full_name} (ID: {current_driver.id})")
    logger.info(f"   Skip: {skip}, Limit: {limit}")
    
    driver_id_str = str(current_driver.id)
    logger.info(f"   Searching for orders with driver_id: {driver_id_str}")
    
    # Import the order CRUD here to avoid circular imports
    from crud.mongo_order import order_mongo_crud
    
    orders = await order_mongo_crud.get_by_driver(
        driver_id_str,
        skip=skip,
        limit=limit
    )
    
    logger.info(f"   Found {len(orders)} orders")
    
    # Debug: Show details of found orders
    for i, order in enumerate(orders):
        logger.info(f"   Order {i+1}: ID={order.id}, driver_id={order.driver_id}, status={order.status}")
    
    # Import the order response mapping function
    from api.v1.endpoints.orders import _map_order_to_response
    
    return [_map_order_to_response(order) for order in orders]

@router.put("/driver-orders/{order_id}/status", summary="Update order status (Driver only)")
async def update_driver_order_status(
    order_id: str,
    status_data: dict,
    current_driver: Driver = Depends(get_current_driver)
):
    """
    Update order status (Driver only)
    Endpoint: PUT /api/v1/drivers/driver-orders/{order_id}/status
    """
    logger.info(f"🔄 Driver updating order status:")
    logger.info(f"   Order ID: {order_id}")
    logger.info(f"   Driver: {current_driver.full_name} (ID: {current_driver.id})")
    logger.info(f"   Status data: {status_data}")
    
    try:
        # Import the order CRUD here to avoid circular imports
        from crud.mongo_order import order_mongo_crud
        from models.mongo_models import OrderStatus
        from datetime import datetime, timezone
        
        order = await order_mongo_crud.get(order_id)
        if not order:
            raise HTTPException(status_code=404, detail="Order not found")
        
        # Verify the order belongs to this driver
        if str(order.driver_id) != str(current_driver.id):
            raise HTTPException(status_code=403, detail="Not authorized to update this order")
        
        # Update order status
        new_status = status_data.get("status")
        if new_status:
            # Convert status to uppercase and handle different formats
            status_upper = new_status.upper()
            
            # Map common status formats to actual OrderStatus enum values
            status_mapping = {
                "PICKED_UP": "OUT_FOR_DELIVERY",  # Driver picks up from service provider
                "DELIVERED": "DELIVERED", 
                "COMPLETED": "COMPLETED",
                "CANCELLED": "CANCELLED",
                "ASSIGNED": "ASSIGNED",
                "READY_FOR_PICKUP": "READY_FOR_PICKUP",
                "OUT_FOR_DELIVERY": "OUT_FOR_DELIVERY",
                "IN_PROGRESS": "IN_PROGRESS"
            }
            
            mapped_status = status_mapping.get(status_upper)
            if mapped_status and hasattr(OrderStatus, mapped_status):
                order.status = getattr(OrderStatus, mapped_status)
                
                # Set appropriate timestamps based on status
                if mapped_status == "OUT_FOR_DELIVERY":  # Driver picked up from service provider
                    order.accepted_at = datetime.now(timezone.utc)
                elif mapped_status == "DELIVERED":
                    order.completed_at = datetime.now(timezone.utc)
                elif mapped_status == "CANCELLED":
                    # For cancelled orders, we'll use the note field for cancellation reason
                    if "reason" in status_data:
                        order.note = f"Driver cancelled: {status_data['reason']}"
                
                updated_order = await order_mongo_crud.update(order_id, order)
                
                # Import the order response mapping function
                from api.v1.endpoints.orders import _map_order_to_response
                
                return {
                    "message": "Order status updated successfully", 
                    "order": _map_order_to_response(updated_order)
                }
            else:
                raise HTTPException(status_code=400, detail=f"Invalid status: {new_status}")
        else:
            raise HTTPException(status_code=400, detail="Status is required")
            
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error updating driver order status: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Error updating order status: {str(e)}")
    
