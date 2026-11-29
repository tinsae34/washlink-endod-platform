import logging
from typing import List, Optional
import traceback
from pydantic import BaseModel
from fastapi import APIRouter, Depends, HTTPException, Query, Form, UploadFile, File
from api.deps import get_admin_user, get_manager_user, get_sales_or_manager_user, get_sales_or_admin_user
from models.mongo_models import ServiceProvider, ProviderStatus, get_service_provider_by_phone, User, UserRole
from controllers.service_provider import (
    get_all_service_providers,
    get_service_provider_by_id,
    create_service_provider,
    update_service_provider,
    delete_service_provider,
    service_provider_login
)
from datetime import date, datetime, timedelta
import jwt
from core.config import settings
from core.security import create_access_token
import json
from utils.otp_service import generate_otp, send_otp_sms, save_otp, verify_otp as verify_otp_local, otp_store
from services.auth_service import verify_otp as verify_otp_afromessage

from schemas.service_provider import ServiceProviderApproval, ServiceProviderCreate, ServiceProviderLogin, ServiceProviderUpdate,get_service_provider_by_phone

router = APIRouter()
logger = logging.getLogger("otp_logger")
logging.basicConfig(level=logging.INFO)
class OTPRequest(BaseModel):
    phone_number: int
@router.get("/", response_model=List[dict])
async def get_all_providers(
    current_user: User = Depends(get_sales_or_manager_user),
    status: Optional[ProviderStatus] = Query(None, description="Filter by status"),
    registered_by_sales: Optional[str] = Query(None, description="Filter by sales representative ID"),
    skip: int = Query(0, ge=0),
    limit: int = Query(500, ge=1, le=1000)
):
    """
    Get all service providers with optional filtering.
    Requires manager, admin, or sales permissions.
    """
    try:
        # If user is sales, force filter by their own ID
        effective_sales_id = registered_by_sales
        if current_user.role == UserRole.SALES:
            effective_sales_id = str(current_user.id)

        providers = await get_all_service_providers(
            skip=skip,
            limit=limit,
            status=status,
            registered_by_sales=effective_sales_id
        )
        
        # Convert to dict format for response
        provider_list = []
        for provider in providers:
            provider_dict = {
                "id": str(provider.id),
                "first_name": provider.first_name,
                "middle_name": provider.middle_name,
                "last_name": provider.last_name,
                "full_name": provider.full_name,
                "email": provider.email,
                "phone_number": provider.phone_number,
                "address": provider.address,
                "latitude": provider.latitude,
                "longitude": provider.longitude,
                "nearby_condominum": provider.nearby_condominum,
                "status": provider.status,
                "is_active": provider.is_active,
                "is_available": provider.is_available,
                "is_verified": provider.is_verified,
                "washing_machine": provider.washing_machine,
                "has_dryer": provider.has_dryer,
                "has_iron": provider.has_iron,
                "max_daily_orders": provider.max_daily_orders,
                "current_order_count": provider.current_order_count,
                "rating": provider.rating,
                "total_orders_completed": provider.total_orders_completed,
                "business_name": provider.business_name,
                "business_license": provider.business_license,
                "description": provider.description,
                "created_at": provider.created_at,
                "updated_at": provider.updated_at,
                "last_active": provider.last_active,
                "registered_by_sales": str(provider.registered_by_sales) if provider.registered_by_sales else None
            }
            provider_list.append(provider_dict)
        
        return provider_list
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error retrieving providers: {str(e)}")

@router.get("/{provider_id}")
async def get_provider_by_id(
    provider_id: str,
    current_user: User = Depends(get_sales_or_manager_user)
):
    """
    Get a specific service provider by ID.
    Requires manager, admin, or sales permissions.
    """
    try:
        provider = await get_service_provider_by_id(provider_id)
        if current_user.role == UserRole.SALES and getattr(provider, 'created_by_id', None) != current_user.id:
            raise HTTPException(status_code=403, detail="Not authorized to view this provider")

        return {
            "id": str(provider.id),
            "first_name": provider.first_name,
            "middle_name": provider.middle_name,
            "last_name": provider.last_name,
            "full_name": provider.full_name,
            "email": provider.email,
            "phone_number": provider.phone_number,
            "address": provider.address,
            "latitude": provider.latitude,
            "longitude": provider.longitude,
            "nearby_condominum": provider.nearby_condominum,
            "status": provider.status,
            "is_active": provider.is_active,
            "is_available": provider.is_available,
            "is_verified": provider.is_verified,
            "washing_machine": provider.washing_machine,
            "has_dryer": provider.has_dryer,
            "has_iron": provider.has_iron,
            "max_daily_orders": provider.max_daily_orders,
            "current_order_count": provider.current_order_count,
            "rating": provider.rating,
            "total_orders_completed": provider.total_orders_completed,
            "business_name": provider.business_name,
            "business_license": provider.business_license,
            "description": provider.description,
            "created_at": provider.created_at,
            "updated_at": provider.updated_at,
            "last_active": provider.last_active,
            "registered_by_sales": str(provider.registered_by_sales) if provider.registered_by_sales else None
        }
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error retrieving provider: {str(e)}")

@router.post("/")
async def create_service_provider_endpoint(
    first_name: str = Form(...),
    middle_name: str = Form(...),
    last_name: str = Form(...),
    email: str = Form(...),
    phone_number: int = Form(...),
    address: str = Form(...),
    latitude: float = Form(...),
    longitude: float = Form(...),
    nearby_condominum: str = Form(...),
    washing_machine: bool = Form(True),
    has_dryer: bool = Form(False),
    has_iron: bool = Form(True),
    service_radius: Optional[float] = Form(10.0),
    business_name: Optional[str] = Form(None),
    business_license: Optional[str] = Form(None),
    description: Optional[str] = Form(None),
    date_of_birth: Optional[date] = Form(None),
    max_daily_orders: Optional[int] = Form(None),
    current_user: User = Depends(get_sales_or_admin_user)
):
    """
    Create a new service provider.
    Requires admin or sales permissions.
    """
    try:
        # Convert date to datetime if provided
        date_of_birth_dt = None
        if date_of_birth:
            date_of_birth_dt = datetime.combine(date_of_birth, datetime.min.time())
        
        provider_data = ServiceProviderCreate(
            first_name=first_name,
            middle_name=middle_name,
            last_name=last_name,
            email=email,
            phone_number=phone_number,
            address=address,
            latitude=latitude,
            longitude=longitude,
            nearby_condominum=nearby_condominum,
            washing_machine=washing_machine,
            has_dryer=has_dryer,
            has_iron=has_iron,
            service_radius=service_radius,
            business_name=business_name,
            description=description,
            date_of_birth=date_of_birth_dt or datetime(2000, 1, 1),
            registered_by_sales=str(current_user.id) if current_user.role == UserRole.SALES else None
        )
        
        provider = await create_service_provider(provider_data)
        
        return {
            "message": "Service provider created successfully",
            "provider_id": str(provider.id),
            "provider": {
                "id": str(provider.id),
                "full_name": provider.full_name,
                "email": provider.email,
                "phone_number": provider.phone_number,
                "status": provider.status
            }
        }
        
    except HTTPException:
        raise
    except Exception as e:
        import traceback
        logger.error(f"Error creating service provider endpoint: {str(e)}\n{traceback.format_exc()}")
        raise HTTPException(status_code=500, detail=f"Error creating provider: {str(e)}")

@router.put("/{provider_id}")
async def update_service_provider_endpoint(
    provider_id: str,
    first_name: Optional[str] = Form(None),
    middle_name: Optional[str] = Form(None),
    last_name: Optional[str] = Form(None),
    email: Optional[str] = Form(None),
    phone_number: Optional[int] = Form(None),
    address: Optional[str] = Form(None),
    latitude: Optional[float] = Form(None),
    longitude: Optional[float] = Form(None),
    nearby_condominum: Optional[str] = Form(None),
    washing_machine: Optional[bool] = Form(None),
    has_dryer: Optional[bool] = Form(None),
    has_iron: Optional[bool] = Form(None),
    service_radius: Optional[float] = Form(None),
    business_name: Optional[str] = Form(None),
    description: Optional[str] = Form(None),
    max_daily_orders: Optional[int] = Form(None),
    current_user: User = Depends(get_sales_or_admin_user)
):
    """
    Update a service provider.
    Requires admin or sales permissions.
    """
    try:
        # Check sales permission first
        provider_to_update = await get_service_provider_by_id(provider_id)
        if current_user.role == UserRole.SALES and getattr(provider_to_update, 'created_by_id', None) != current_user.id:
            raise HTTPException(status_code=403, detail="Not authorized to update this provider")

        # Create update data dict with only provided fields
        update_data = {}
        if first_name is not None:
            update_data["first_name"] = first_name
        if middle_name is not None:
            update_data["middle_name"] = middle_name
        if last_name is not None:
            update_data["last_name"] = last_name
        if email is not None:
            update_data["email"] = email
        if phone_number is not None:
            update_data["phone_number"] = phone_number
        if address is not None:
            update_data["address"] = address
        if latitude is not None:
            update_data["latitude"] = latitude
        if longitude is not None:
            update_data["longitude"] = longitude
        if nearby_condominum is not None:
            update_data["nearby_condominum"] = nearby_condominum
        if washing_machine is not None:
            update_data["washing_machine"] = washing_machine
        if has_dryer is not None:
            update_data["has_dryer"] = has_dryer
        if has_iron is not None:
            update_data["has_iron"] = has_iron
        if service_radius is not None:
            update_data["service_radius"] = service_radius
        if business_name is not None:
            update_data["business_name"] = business_name
        if description is not None:
            update_data["description"] = description
        if max_daily_orders is not None:
            update_data["max_daily_orders"] = max_daily_orders
        
        if not update_data:
            raise HTTPException(status_code=400, detail="No update data provided")
        
        provider_update = ServiceProviderUpdate(**update_data)
        updated_provider = await update_service_provider(provider_id, provider_update)
        
        return {
            "message": "Service provider updated successfully",
            "provider": {
                "id": str(updated_provider.id),
                "full_name": updated_provider.full_name,
                "email": updated_provider.email,
                "phone_number": updated_provider.phone_number,
                "status": updated_provider.status,
                "updated_at": updated_provider.updated_at
            }
        }
        
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error updating provider: {str(e)}")

@router.post("/{provider_id}/approve")
async def update_provider_approval(
    provider_id: str,
    approval: ServiceProviderApproval,
    current_user: ServiceProvider = Depends(get_admin_user)
):
    """
    Approve or reject a service provider.
    Requires admin permissions.
    """
    try:
        # Update provider verification status
        is_approved = approval.approval_status.lower() == "approved"
        update_data = {"is_verified": is_approved}
        
        if not is_approved and approval.rejection_reason:
            # For now, we'll store rejection reason in description
            # You might want to add a specific field for this in the model
            update_data["description"] = f"Rejected: {approval.rejection_reason}"
        
        provider_update = ServiceProviderUpdate(**update_data)
        updated_provider = await update_service_provider(provider_id, provider_update)
        
        action = approval.approval_status.lower()
        return {
            "message": f"Service provider {action} successfully",
            "provider_id": str(updated_provider.id),
            "is_verified": updated_provider.is_verified
        }
        
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error updating provider approval: {str(e)}")

@router.delete("/{provider_id}")
async def delete_provider(
    provider_id: str,
    current_user: ServiceProvider = Depends(get_admin_user)
):
    """
    Delete a service provider.
    Requires admin permissions.
    """
    try:
        success = await delete_service_provider(provider_id)
        if success:
            return {"message": "Service provider deleted successfully"}
        else:
            raise HTTPException(status_code=404, detail="Service provider not found")
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error deleting provider: {str(e)}")

@router.get("/stats/summary", response_model=dict)
async def get_providers_summary(
    current_user: ServiceProvider = Depends(get_manager_user)
):
    """Get service providers summary statistics"""
    try:
        # Get all providers for counting (we'll use large limit to get all)
        all_providers = await get_all_service_providers(limit=10000)
        
        total_providers = len(all_providers)
        active_providers = len([p for p in all_providers if p.is_active])
        verified_providers = len([p for p in all_providers if p.is_verified])
        busy_providers = len([p for p in all_providers if p.status == ProviderStatus.BUSY])
        
        return {
            "total_providers": total_providers,
            "active_providers": active_providers,
            "verified_providers": verified_providers,
            "busy_providers": busy_providers,
            "inactive_providers": total_providers - active_providers
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error retrieving providers summary: {str(e)}") 
    #login  for the service provider
    
    
@router.post("/login")
async def login_provider(credentials: ServiceProviderLogin):
    """
    Login a service provider.
    """
    try:
        # Verify OTP using AfroMessage API (same as user login)
        formatted_phone = str(credentials.phone_number)
        if not formatted_phone.startswith('251'):
            formatted_phone = '251' + formatted_phone.lstrip('0')
            
        logger.info(f"🔍 Provider Login OTP Verification:")
        logger.info(f"   Original phone: {credentials.phone_number}")
        logger.info(f"   Formatted phone: {formatted_phone}")
        logger.info(f"   OTP code: {credentials.otp}")
            
        is_verified = await verify_otp_afromessage(formatted_phone, str(credentials.otp))
        logger.info(f"   Verification result: {is_verified}")
        
        if not is_verified:
            logger.error(f"❌ OTP verification failed for {formatted_phone}")
            raise HTTPException(status_code=401, detail="Invalid OTP")

        # Authenticate user - pass the integer phone number as expected
        provider = await service_provider_login(credentials)
        if not provider:
            raise HTTPException(status_code=401, detail="Invalid credentials")

        # Issue JWT token for service provider (6 months)
        payload = {
             "sub": str(provider.id),              # standard claim
             "provider_id": str(provider.id),      # still keep for clarity
             "role": "service_provider",
             "is_active": provider.is_active
        }
        logger.info(f"🔑 Creating JWT token with payload: {payload}")
        logger.info(f"   Secret key: {settings.SECRET_KEY}")
        logger.info(f"   Algorithm: {settings.ALGORITHM}")
        token = create_access_token(payload, timedelta(days=180))
        logger.info(f"✅ Token created: {token[:50]}...")

        # Optionally set cookie for web flows
        # Note: Response cookie only set if a Response object is available via dependency in route

        return {
            "message": "Login successful",
            "access_token": token,
            "token_type": "bearer",
            "provider": {
                "id": str(provider.id),
                "full_name": provider.full_name,
                "email": provider.email,
                "phone_number": provider.phone_number,
                "status": provider.status,
                "is_verified": provider.is_verified
            }
        }
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error logging in provider: {str(e)}")
    
# Helper function to fetch provider by phone
async def get_service_provider_by_phone(phone_number: str):
    return await ServiceProvider.find_one({"phone_number": phone_number})

@router.post("/request-otp")
async def request_otp(data: OTPRequest):
    try:
        logger.info(f"Received OTP request for phone: {data.phone_number}")

        # 1️⃣ Check if provider exists and is active
        provider = await get_service_provider_by_phone(data.phone_number)
        if not provider:
            logger.warning(f"OTP request from unregistered phone: {data.phone_number}")
            raise HTTPException(
                status_code=404, 
                detail="Phone number not registered as a service provider. Please contact admin to register."
            )

        if not provider.is_active:
            logger.warning(f"OTP request from inactive provider: {data.phone_number}")
            raise HTTPException(
                status_code=403,
                detail="Your account is inactive. Please contact admin."
            )

        logger.info(f"Provider found: {provider.phone_number} - {provider.full_name}")

        # 2️⃣ Send OTP via AfroMessage (let AfroMessage generate the OTP)
        try:
            # Format phone number for SMS API (ensure it starts with country code)
            formatted_phone = str(data.phone_number)
            if not formatted_phone.startswith('251'):
                formatted_phone = '251' + formatted_phone.lstrip('0')
            
            logger.info(f"🔍 Provider OTP Request:")
            logger.info(f"   Original phone: {data.phone_number}")
            logger.info(f"   Formatted phone: {formatted_phone}")
            logger.info(f"Sending SMS to formatted phone: {formatted_phone}")
            # Use empty OTP string - AfroMessage will generate its own OTP
            sms_success = send_otp_sms(formatted_phone, "")
            
            if sms_success:
                logger.info(f"OTP sent successfully to {formatted_phone}")
                return {"message": "OTP sent successfully to your registered phone number"}
            else:
                logger.error(f"Failed to send OTP SMS to {formatted_phone}")
                raise HTTPException(status_code=500, detail="Failed to send OTP. Please try again.")
                
        except Exception as sms_error:
            logger.error(f"Failed to send OTP SMS: {sms_error}")
            raise HTTPException(status_code=500, detail="Failed to send OTP. Please try again.")

    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error requesting OTP: {str(e)}")
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=f"Internal Server Error: {str(e)}")
