import logging
from typing import List, Optional
import traceback
from pydantic import BaseModel
from fastapi import APIRouter, Depends, HTTPException, Query, Form, UploadFile, File
from api.deps import get_admin_user, get_manager_user, get_sales_or_manager_user, get_sales_or_admin_user
from models.mongo_models import PremiumServiceProvider, ProviderStatus, UserRole
from controllers.premium_service_provider import (
    get_all_premium_service_providers,
    get_premium_service_provider_by_id,
    create_premium_service_provider,
    update_premium_service_provider,
    delete_premium_service_provider,
    premium_provider_login,
    get_premium_provider_by_phone,
    can_provider_post_services,
    get_provider_monetization_status,
    update_provider_monetization_type,
    WASHLINK_PREMIUM_TERMS,
)
from datetime import date, datetime, timedelta
import jwt
from core.config import settings
from core.security import create_access_token
import json
from uuid import uuid4
from utils.otp_service import send_otp_sms
from services.auth_service import verify_otp as verify_otp_afromessage

from schemas.premium_service_provider import (
    PremiumServiceProviderApproval,
    PremiumServiceProviderCreate,
    PremiumServiceProviderLogin,
    PremiumServiceProviderUpdate,
    StaffMemberSchema,
)

router = APIRouter()
logger = logging.getLogger("premium_provider_logger")
logging.basicConfig(level=logging.INFO)

def _ensure_provider_access(current_user, provider: PremiumServiceProvider, provider_id: str) -> None:
    if current_user.role == UserRole.PREMIUM_PROVIDER and str(current_user.id) != provider_id:
        raise HTTPException(status_code=403, detail="Not authorized to access this provider")
    if current_user.role == UserRole.SALES and str(getattr(provider, "registered_by_sales", None)) != str(current_user.id):
        raise HTTPException(status_code=403, detail="Not authorized to access this provider")


class OTPRequest(BaseModel):
    phone_number: str


def _public_premium_provider_status_filter():
    """Registered companies default to OFFLINE until ops sets ACTIVE; still list them if not suspended."""
    from models.mongo_models import PremiumServiceProvider, ProviderStatus
    from beanie.operators import In

    return In(
        PremiumServiceProvider.status,
        [ProviderStatus.ACTIVE, ProviderStatus.OFFLINE, ProviderStatus.BUSY],
    )


@router.get("/public", response_model=List[dict])
async def get_public_premium_providers(
    skip: int = Query(0, ge=0),
    limit: int = Query(50, ge=1, le=100)
):
    """
    Get active premium service providers for public display (mobile app).
    No authentication required.
    """
    try:
        from models.mongo_models import PremiumServiceProvider

        providers = await PremiumServiceProvider.find(
            PremiumServiceProvider.is_active == True,
            _public_premium_provider_status_filter(),
        ).skip(skip).limit(limit).to_list()
        
        provider_list = []
        for provider in providers:
            lat = getattr(provider, "latitude", None)
            lng = getattr(provider, "longitude", None)
            provider_dict = {
                "id": str(provider.id),
                "company_name": provider.company_name,
                "address": provider.address or "",
                "city": provider.city or "",
                "rating": float(provider.rating or 0),
                "total_orders_completed": int(provider.total_orders_completed or 0),
                "logo_url": provider.logo_url,
                "description": provider.description,
                "has_express_service": bool(provider.has_express_service),
                "latitude": lat,
                "longitude": lng,
                "services": [
                    {
                        "service_type": s.service_type.value if hasattr(s.service_type, 'value') else s.service_type,
                        "name": s.name,
                        "description": s.description,
                        "price": float(s.price) if s.price is not None else 0.0,
                        "currency": s.currency or "ETB",
                        "estimated_duration_minutes": s.estimated_duration_minutes,
                        "is_active": s.is_active,
                        "subcategory_id": str(s.subcategory_id) if s.subcategory_id else None
                    } for s in (provider.services or []) if s.is_active
                ],
            }
            provider_list.append(provider_dict)
        
        return provider_list
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error retrieving premium providers: {str(e)}")



@router.get("/public/nearby-services", response_model=List[dict])
async def get_nearby_providers_by_category(
    category_id: str = Query(..., description="Service Category ID"),
    latitude: Optional[float] = Query(None),
    longitude: Optional[float] = Query(None),
    radius_km: float = Query(50.0, ge=1, le=500),
    limit: int = Query(20, ge=1, le=50)
):
    """
    Get nearest providers for a specific category.
    Returns providers with services whose subcategory belongs to that category.
    Resolves subcategory → category so providers still match when subcategory lists are stale.
    """
    try:
        from models.mongo_models import PremiumServiceProvider, ServiceSubcategory, ServiceCategory
        from bson import ObjectId
        import math

        try:
            cat_oid = ObjectId(category_id)
        except Exception:
            raise HTTPException(status_code=400, detail="Invalid category_id")

        category_doc = await ServiceCategory.get(cat_oid)
        category_name_norm = (category_doc.name or "").strip().lower() if category_doc else ""

        # Subcategory ids that belong to this category (canonical; avoids flaky In() on embedded ids)
        subs_for_cat = await ServiceSubcategory.find(
            ServiceSubcategory.category_id == cat_oid,
            ServiceSubcategory.is_active == True,
        ).to_list()
        allowed_sub_ids = {str(sub.id) for sub in subs_for_cat}
        allowed_sub_names = {(sub.name or "").strip().lower() for sub in subs_for_cat if sub.name}

        def _matches_legacy_service_text(service_obj) -> bool:
            """
            Backward compatibility:
            older provider services may not have subcategory_id populated.
            In that case, attempt match by service_type/name text.
            """
            text_parts = [
                service_obj.name or "",
                service_obj.description or "",
                str(service_obj.service_type.value if hasattr(service_obj.service_type, "value") else (service_obj.service_type or "")),
            ]
            hay = " ".join(text_parts).lower()
            if not hay:
                return False
            if category_name_norm and category_name_norm in hay:
                return True
            return any(sub_name and sub_name in hay for sub_name in allowed_sub_names)

        providers = await PremiumServiceProvider.find(
            PremiumServiceProvider.is_active == True,
            _public_premium_provider_status_filter(),
        ).to_list()

        has_user_loc = latitude is not None and longitude is not None

        results = []

        for p in providers:
            if not p.services:
                continue

            matched_services = []
            for s in p.services:
                if not s.is_active:
                    continue
                sid = str(s.subcategory_id) if s.subcategory_id else None
                if sid:
                    if sid not in allowed_sub_ids:
                        continue
                else:
                    if not _matches_legacy_service_text(s):
                        continue
                matched_services.append({
                    "id": sid or str(getattr(p, "id", "")),
                    "subcategory_id": sid,
                    "name": s.name,
                    "description": s.description,
                    "price": float(s.price) if s.price is not None else 0.0,
                    "currency": s.currency or "ETB",
                    "estimated_duration_minutes": s.estimated_duration_minutes,
                    "service_type": s.service_type.value if hasattr(s.service_type, "value") else s.service_type,
                })

            if not matched_services:
                continue

            plat = getattr(p, "latitude", None)
            plng = getattr(p, "longitude", None)
            distance = None
            if has_user_loc and plat is not None and plng is not None:
                R = 6371
                dlat = math.radians(float(plat) - latitude)
                dlon = math.radians(float(plng) - longitude)
                a = (
                    math.sin(dlat / 2) ** 2
                    + math.cos(math.radians(latitude))
                    * math.cos(math.radians(float(plat)))
                    * math.sin(dlon / 2) ** 2
                )
                c = 2 * math.atan2(math.sqrt(a), math.sqrt(1 - a))
                distance = R * c
                if distance > radius_km:
                    continue

            results.append(
                {
                    "id": str(p.id),
                    "company_name": p.company_name,
                    "address": p.address or "",
                    "city": p.city or "",
                    "latitude": plat,
                    "longitude": plng,
                    "rating": float(p.rating or 0),
                    "total_orders_completed": int(p.total_orders_completed or 0),
                    "logo_url": p.logo_url,
                    "description": p.description,
                    "has_express_service": bool(p.has_express_service),
                    "distance_km": round(distance, 2) if distance is not None else None,
                    "services": matched_services,
                }
            )

        if has_user_loc:
            results.sort(key=lambda x: x["distance_km"] if x["distance_km"] is not None else 1e9)
        else:
            results.sort(key=lambda x: (-x["rating"], x["company_name"]))

        return results[:limit]

    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error in nearby-services: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/", response_model=List[dict])
async def get_all_premium_providers(
    current_user = Depends(get_sales_or_manager_user),
    status: Optional[ProviderStatus] = Query(None, description="Filter by status"),
    subscription_status: Optional[str] = Query(None, description="Filter by subscription status"),
    registered_by_sales: Optional[str] = Query(None, description="Filter by sales representative ID"),
    skip: int = Query(0, ge=0),
    limit: int = Query(500, ge=1, le=1000)
):
    """
    Get all premium service providers (companies) with optional filtering.
    Requires manager, admin, or sales permissions.
    """
    try:
        # Sales users can only see providers they registered
        effective_sales_id = registered_by_sales
        if current_user.role == UserRole.SALES:
            effective_sales_id = str(current_user.id)

        providers = await get_all_premium_service_providers(
            skip=skip,
            limit=limit,
            status=status,
            subscription_status=subscription_status,
            registered_by_sales=effective_sales_id
        )

        # Convert to dict format for response
        provider_list = []
        for provider in providers:
            provider_dict = {
                "id": str(provider.id),
                "company_name": provider.company_name,
                "trade_name": provider.trade_name,
                "tax_id": provider.tax_id,
                "business_license_number": provider.business_license_number,
                "contact_person_name": provider.contact_person_name,
                "contact_person_phone": provider.contact_person_phone,
                "contact_person_email": provider.contact_person_email,
                "contact_person_role": provider.contact_person_role,
                "company_phone": provider.company_phone,
                "company_email": provider.company_email,
                "website": provider.website,
                "address": provider.address,
                "city": provider.city,
                "sub_city": provider.sub_city,
                "latitude": provider.latitude,
                "longitude": provider.longitude,
                "service_radius": provider.service_radius,
                "status": provider.status,
                "is_active": provider.is_active,
                "is_available": provider.is_available,
                "is_verified": provider.is_verified,
                "subscription_status": provider.subscription_status,
                "subscription_expiry": provider.subscription_expiry,
                "business_hours": provider.business_hours,
                "washing_machines_count": provider.washing_machines_count,
                "has_industrial_machines": provider.has_industrial_machines,
                "has_dryer": provider.has_dryer,
                "has_iron": provider.has_iron,
                "has_dry_cleaning": provider.has_dry_cleaning,
                "has_express_service": provider.has_express_service,
                "max_daily_orders": provider.max_daily_orders,
                "current_order_count": provider.current_order_count,
                "employees_count": provider.employees_count,
                "average_completion_time": provider.average_completion_time,
                "rating": provider.rating,
                "total_orders_completed": provider.total_orders_completed,
                "total_revenue": provider.total_revenue,
                "logo_url": provider.logo_url,
                "banner_url": provider.banner_url,
                "description": provider.description,
                "priority_level": provider.priority_level,
                "commission_rate": provider.commission_rate,
                "monetization_type": provider.monetization_type.value if provider.monetization_type else "commission",
                "services": [
                    {
                        "service_type": s.service_type.value if hasattr(s.service_type, 'value') else s.service_type,
                        "name": s.name,
                        "description": s.description,
                        "price": s.price,
                        "currency": s.currency,
                        "estimated_duration_minutes": s.estimated_duration_minutes,
                        "is_active": s.is_active,
                        "subcategory_id": str(s.subcategory_id) if s.subcategory_id else None
                    } for s in (provider.services or [])
                ],
                "created_at": provider.created_at,
                "updated_at": provider.updated_at,
                "last_active": provider.last_active,
                "registered_by_sales": str(provider.registered_by_sales) if provider.registered_by_sales else None,
                "staff_members": [
                    {
                        "staff_id": s.staff_id,
                        "full_name": s.full_name,
                        "phone": s.phone,
                        "role": s.role,
                        "is_active": s.is_active,
                    }
                    for s in (provider.staff_members or [])
                ],
                "terms_and_conditions": {
                    "terms_text": WASHLINK_PREMIUM_TERMS,
                    "accepted": provider.terms_and_conditions.accepted,
                    "manager_name": provider.terms_and_conditions.manager_name,
                    "manager_signature": provider.terms_and_conditions.manager_signature,
                    "signed_at": str(provider.terms_and_conditions.signed_at) if provider.terms_and_conditions.signed_at else None
                } if provider.terms_and_conditions else None
            }
            provider_list.append(provider_dict)
        
        return provider_list
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error retrieving premium providers: {str(e)}")


@router.get("/{provider_id}")
async def get_premium_provider_by_id_endpoint(
    provider_id: str,
    current_user = Depends(get_sales_or_manager_user)
):
    """
    Get a specific premium service provider by ID.
    Requires manager, admin, or sales permissions.
    """
    try:
        provider = await get_premium_service_provider_by_id(provider_id)
        if current_user.role == UserRole.SALES and str(getattr(provider, 'registered_by_sales', None)) != str(current_user.id):
            raise HTTPException(status_code=403, detail="Not authorized to view this provider")

        return {
            "id": str(provider.id),
            "company_name": provider.company_name,
            "trade_name": provider.trade_name,
            "tax_id": provider.tax_id,
            "business_license_number": provider.business_license_number,
            "contact_person_name": provider.contact_person_name,
            "contact_person_phone": provider.contact_person_phone,
            "contact_person_email": provider.contact_person_email,
            "contact_person_role": provider.contact_person_role,
            "company_phone": provider.company_phone,
            "company_email": provider.company_email,
            "website": provider.website,
            "address": provider.address,
            "city": provider.city,
            "sub_city": provider.sub_city,
            "latitude": provider.latitude,
            "longitude": provider.longitude,
            "service_radius": provider.service_radius,
            "status": provider.status,
            "is_active": provider.is_active,
            "is_available": provider.is_available,
            "is_verified": provider.is_verified,
            "subscription_status": provider.subscription_status,
            "subscription_expiry": provider.subscription_expiry,
            "business_hours": provider.business_hours,
            "washing_machines_count": provider.washing_machines_count,
            "has_industrial_machines": provider.has_industrial_machines,
            "has_dryer": provider.has_dryer,
            "has_iron": provider.has_iron,
            "has_dry_cleaning": provider.has_dry_cleaning,
            "has_express_service": provider.has_express_service,
            "max_daily_orders": provider.max_daily_orders,
            "current_order_count": provider.current_order_count,
            "employees_count": provider.employees_count,
            "average_completion_time": provider.average_completion_time,
            "rating": provider.rating,
            "total_orders_completed": provider.total_orders_completed,
            "total_revenue": provider.total_revenue,
            "logo_url": provider.logo_url,
            "banner_url": provider.banner_url,
            "description": provider.description,
            "priority_level": provider.priority_level,
            "commission_rate": provider.commission_rate,
            "monetization_type": provider.monetization_type.value if provider.monetization_type else "commission",
            "created_at": provider.created_at,
            "updated_at": provider.updated_at,
            "last_active": provider.last_active,
            "registered_by_sales": str(provider.registered_by_sales) if provider.registered_by_sales else None,
            "staff_members": [
                {
                    "staff_id": s.staff_id,
                    "full_name": s.full_name,
                    "phone": s.phone,
                    "role": s.role,
                    "is_active": s.is_active,
                }
                for s in (provider.staff_members or [])
            ],
            "terms_and_conditions": {
                "terms_text": WASHLINK_PREMIUM_TERMS,
                "accepted": provider.terms_and_conditions.accepted,
                "manager_name": provider.terms_and_conditions.manager_name,
                "manager_signature": provider.terms_and_conditions.manager_signature,
                "signed_at": str(provider.terms_and_conditions.signed_at) if provider.terms_and_conditions.signed_at else None
            } if provider.terms_and_conditions else None
        }
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error retrieving premium provider: {str(e)}")

@router.get("/{provider_id}/staff-members")
async def get_premium_provider_staff_members(
    provider_id: str,
    current_user = Depends(get_sales_or_manager_user)
):
    """List staff members for a premium provider."""
    provider = await get_premium_service_provider_by_id(provider_id)
    _ensure_provider_access(current_user, provider, provider_id)

    changed = False
    staff_members = []
    for s in (provider.staff_members or []):
        staff_id = getattr(s, "staff_id", None)
        if not staff_id:
            staff_id = str(uuid4())
            s.staff_id = staff_id
            changed = True
        staff_members.append(
            {
                "staff_id": staff_id,
                "full_name": s.full_name,
                "phone": s.phone,
                "role": s.role,
                "is_active": s.is_active,
            }
        )

    if changed:
        await provider.save()

    return staff_members

@router.post("/{provider_id}/staff-members")
async def add_premium_provider_staff_member(
    provider_id: str,
    staff_member: StaffMemberSchema,
    current_user = Depends(get_sales_or_manager_user)
):
    """Add a staff member for a premium provider."""
    provider = await get_premium_service_provider_by_id(provider_id)
    _ensure_provider_access(current_user, provider, provider_id)

    staff_data = []
    for s in (provider.staff_members or []):
        staff_data.append(
            {
                "staff_id": getattr(s, "staff_id", None) or str(uuid4()),
                "full_name": s.full_name,
                "phone": s.phone,
                "role": s.role,
                "is_active": s.is_active,
            }
        )

    if any(x["phone"] == staff_member.phone for x in staff_data):
        raise HTTPException(status_code=400, detail="A staff member with this phone already exists")

    new_staff = staff_member.model_dump() if hasattr(staff_member, "model_dump") else staff_member.dict()
    if not new_staff.get("staff_id"):
        new_staff["staff_id"] = str(uuid4())
    staff_data.append(new_staff)

    provider_update = PremiumServiceProviderUpdate(staff_members=staff_data)
    await update_premium_service_provider(provider_id, provider_update)
    return {"message": "Staff member added successfully", "staff_member": new_staff}

@router.put("/{provider_id}/staff-members/{staff_id}")
async def update_premium_provider_staff_member(
    provider_id: str,
    staff_id: str,
    staff_member: StaffMemberSchema,
    current_user = Depends(get_sales_or_manager_user)
):
    """Update a staff member for a premium provider."""
    provider = await get_premium_service_provider_by_id(provider_id)
    _ensure_provider_access(current_user, provider, provider_id)

    updated = False
    staff_data = []
    for s in (provider.staff_members or []):
        sid = getattr(s, "staff_id", None) or str(uuid4())
        if sid == staff_id:
            incoming = staff_member.model_dump() if hasattr(staff_member, "model_dump") else staff_member.dict()
            incoming["staff_id"] = staff_id
            staff_data.append(incoming)
            updated = True
        else:
            staff_data.append(
                {
                    "staff_id": sid,
                    "full_name": s.full_name,
                    "phone": s.phone,
                    "role": s.role,
                    "is_active": s.is_active,
                }
            )

    if not updated:
        raise HTTPException(status_code=404, detail="Staff member not found")

    provider_update = PremiumServiceProviderUpdate(staff_members=staff_data)
    await update_premium_service_provider(provider_id, provider_update)
    return {"message": "Staff member updated successfully"}

@router.delete("/{provider_id}/staff-members/{staff_id}")
async def delete_premium_provider_staff_member(
    provider_id: str,
    staff_id: str,
    current_user = Depends(get_sales_or_manager_user)
):
    """Delete a staff member for a premium provider."""
    provider = await get_premium_service_provider_by_id(provider_id)
    _ensure_provider_access(current_user, provider, provider_id)

    staff_data = []
    removed = False
    for s in (provider.staff_members or []):
        sid = getattr(s, "staff_id", None) or str(uuid4())
        if sid == staff_id:
            removed = True
            continue
        staff_data.append(
            {
                "staff_id": sid,
                "full_name": s.full_name,
                "phone": s.phone,
                "role": s.role,
                "is_active": s.is_active,
            }
        )

    if not removed:
        raise HTTPException(status_code=404, detail="Staff member not found")

    provider_update = PremiumServiceProviderUpdate(staff_members=staff_data)
    await update_premium_service_provider(provider_id, provider_update)
    return {"message": "Staff member deleted successfully"}


@router.post("/")
async def create_premium_service_provider_endpoint(
    company_name: str = Form(...),
    contact_person_name: str = Form(...),
    contact_person_phone: str = Form(...),
    contact_person_email: str = Form(...),
    address: str = Form(...),
    city: str = Form(...),
    latitude: float = Form(...),
    longitude: float = Form(...),
    category_ids: Optional[str] = Form(None),
    trade_name: Optional[str] = Form(None),
    tax_id: Optional[str] = Form(None),
    business_license_number: Optional[str] = Form(None),
    contact_person_role: str = Form("Manager"),
    company_phone: Optional[str] = Form(None),
    company_email: Optional[str] = Form(None),
    website: Optional[str] = Form(None),
    sub_city: Optional[str] = Form(None),
    service_radius: float = Form(20.0),
    washing_machines_count: int = Form(1),
    has_industrial_machines: bool = Form(True),
    has_dryer: bool = Form(True),
    has_iron: bool = Form(True),
    has_dry_cleaning: bool = Form(False),
    has_express_service: bool = Form(True),
    max_daily_orders: int = Form(100),
    employees_count: int = Form(1),
    description: Optional[str] = Form(None),
    password: Optional[str] = Form(None),
    current_user = Depends(get_sales_or_admin_user)
):
    """
    Create a new premium service provider (company).
    Requires admin or sales permissions.
    category_ids: JSON string array of category IDs this provider serves
    """
    try:
        # Parse category_ids if provided
        parsed_category_ids = []
        if category_ids:
            try:
                parsed_category_ids = json.loads(category_ids)
                logger.info(f"Creating provider with categories: {parsed_category_ids}")
            except json.JSONDecodeError:
                logger.warning(f"Invalid category_ids JSON: {category_ids}")
        
        # Create default services based on selected categories
        from models.mongo_models import ServiceSubcategory
        default_services = []
        if parsed_category_ids:
            for cat_id in parsed_category_ids:
                try:
                    # Get all subcategories for this category
                    subcategories = await ServiceSubcategory.find(
                        ServiceSubcategory.category_id == ObjectId(cat_id),
                        ServiceSubcategory.is_active == True
                    ).to_list()
                    
                    # Create a default service for each subcategory
                    for subcat in subcategories:
                        default_services.append({
                            "subcategory_id": str(subcat.id),
                            "name": f"{subcat.name} - Standard",
                            "description": f"Standard {subcat.name} service",
                            "price": 100.0,
                            "currency": "ETB",
                            "estimated_duration_minutes": 60,
                            "is_active": True
                        })
                except Exception as e:
                    logger.error(f"Error creating services for category {cat_id}: {e}")
        
        provider_data = PremiumServiceProviderCreate(
            company_name=company_name,
            trade_name=trade_name,
            tax_id=tax_id,
            business_license_number=business_license_number,
            contact_person_name=contact_person_name,
            contact_person_phone=contact_person_phone,
            contact_person_email=contact_person_email,
            contact_person_role=contact_person_role,
            company_phone=company_phone,
            company_email=company_email,
            website=website,
            address=address,
            city=city,
            sub_city=sub_city,
            latitude=latitude,
            longitude=longitude,
            service_radius=service_radius,
            washing_machines_count=washing_machines_count,
            has_industrial_machines=has_industrial_machines,
            has_dryer=has_dryer,
            has_iron=has_iron,
            has_dry_cleaning=has_dry_cleaning,
            has_express_service=has_express_service,
            max_daily_orders=max_daily_orders,
            employees_count=employees_count,
            description=description,
            password=password,
            services=default_services,
            registered_by_sales=str(current_user.id) if current_user.role == UserRole.SALES else None
        )
        
        provider, raw_pw = await create_premium_service_provider(provider_data)
        
        return {
            "message": "Premium service provider created successfully",
            "provider_id": str(provider.id),
            "generated_password": raw_pw,
            "services_created": len(default_services),
            "provider": {
                "id": str(provider.id),
                "company_name": provider.company_name,
                "contact_person_name": provider.contact_person_name,
                "contact_person_email": provider.contact_person_email,
                "contact_person_phone": provider.contact_person_phone,
                "status": provider.status,
                "subscription_status": provider.subscription_status
            }
        }
        
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error creating premium provider: {str(e)}")


@router.put("/{provider_id}")
async def update_premium_service_provider_endpoint(
    provider_id: str,
    category_ids: Optional[str] = Form(None),
    company_name: Optional[str] = Form(None),
    trade_name: Optional[str] = Form(None),
    tax_id: Optional[str] = Form(None),
    business_license_number: Optional[str] = Form(None),
    contact_person_name: Optional[str] = Form(None),
    contact_person_phone: Optional[str] = Form(None),
    contact_person_email: Optional[str] = Form(None),
    contact_person_role: Optional[str] = Form(None),
    company_phone: Optional[str] = Form(None),
    company_email: Optional[str] = Form(None),
    website: Optional[str] = Form(None),
    address: Optional[str] = Form(None),
    city: Optional[str] = Form(None),
    sub_city: Optional[str] = Form(None),
    latitude: Optional[float] = Form(None),
    longitude: Optional[float] = Form(None),
    service_radius: Optional[float] = Form(None),
    washing_machines_count: Optional[int] = Form(None),
    has_industrial_machines: Optional[bool] = Form(None),
    has_dryer: Optional[bool] = Form(None),
    has_iron: Optional[bool] = Form(None),
    has_dry_cleaning: Optional[bool] = Form(None),
    has_express_service: Optional[bool] = Form(None),
    max_daily_orders: Optional[int] = Form(None),
    employees_count: Optional[int] = Form(None),
    description: Optional[str] = Form(None),
    password: Optional[str] = Form(None),
    staff_members: Optional[str] = Form(None),
    terms_and_conditions: Optional[str] = Form(None),
    current_user = Depends(get_sales_or_manager_user)
):
    """
    Update a premium service provider.
    Requires admin, sales, manager, or premium_provider (own profile only) permissions.
    category_ids: JSON string array of category IDs to update provider's services
    """
    try:
        # Check permissions
        provider_to_update = await get_premium_service_provider_by_id(provider_id)
        if current_user.role == UserRole.PREMIUM_PROVIDER and str(current_user.id) != provider_id:
            raise HTTPException(status_code=403, detail="Not authorized to update this provider")
        if current_user.role == UserRole.SALES and str(getattr(provider_to_update, 'registered_by_sales', None)) != str(current_user.id):
            raise HTTPException(status_code=403, detail="Not authorized to update this provider")
        
        # Handle category updates if provided
        if category_ids:
            try:
                parsed_category_ids = json.loads(category_ids)
                logger.info(f"Updating provider {provider_id} with categories: {parsed_category_ids}")
                
                # Create/update services based on selected categories
                from models.mongo_models import ServiceSubcategory
                new_services = []
                
                for cat_id in parsed_category_ids:
                    try:
                        # Get all subcategories for this category
                        subcategories = await ServiceSubcategory.find(
                            ServiceSubcategory.category_id == ObjectId(cat_id),
                            ServiceSubcategory.is_active == True
                        ).to_list()
                        
                        # Check if provider already has services for these subcategories
                        for subcat in subcategories:
                            existing_service = None
                            if provider_to_update.services:
                                for svc in provider_to_update.services:
                                    if svc.subcategory_id and str(svc.subcategory_id) == str(subcat.id):
                                        existing_service = svc
                                        break
                            
                            if existing_service:
                                # Keep existing service with its pricing
                                new_services.append({
                                    "subcategory_id": str(subcat.id),
                                    "name": existing_service.name,
                                    "description": existing_service.description,
                                    "price": existing_service.price,
                                    "currency": existing_service.currency,
                                    "estimated_duration_minutes": existing_service.estimated_duration_minutes,
                                    "is_active": existing_service.is_active
                                })
                            else:
                                # Create new default service
                                new_services.append({
                                    "subcategory_id": str(subcat.id),
                                    "name": f"{subcat.name} - Standard",
                                    "description": f"Standard {subcat.name} service",
                                    "price": 100.0,
                                    "currency": "ETB",
                                    "estimated_duration_minutes": 60,
                                    "is_active": True
                                })
                    except Exception as e:
                        logger.error(f"Error processing category {cat_id}: {e}")
                
                # Update provider's services
                provider_to_update.services = [ServiceOffering(**s) for s in new_services]
                await provider_to_update.save()
                logger.info(f"Updated {len(new_services)} services for provider {provider_id}")
                
            except json.JSONDecodeError:
                logger.warning(f"Invalid category_ids JSON: {category_ids}")

        # Create update data dict with only provided fields
        update_data = {}
        if company_name is not None:
            update_data["company_name"] = company_name
        if trade_name is not None:
            update_data["trade_name"] = trade_name
        if tax_id is not None:
            update_data["tax_id"] = tax_id
        if business_license_number is not None:
            update_data["business_license_number"] = business_license_number
        if contact_person_name is not None:
            update_data["contact_person_name"] = contact_person_name
        if contact_person_phone is not None:
            update_data["contact_person_phone"] = contact_person_phone
        if contact_person_email is not None:
            update_data["contact_person_email"] = contact_person_email
        if contact_person_role is not None:
            update_data["contact_person_role"] = contact_person_role
        if company_phone is not None:
            update_data["company_phone"] = company_phone
        if company_email is not None:
            update_data["company_email"] = company_email
        if website is not None:
            update_data["website"] = website
        if address is not None:
            update_data["address"] = address
        if city is not None:
            update_data["city"] = city
        if sub_city is not None:
            update_data["sub_city"] = sub_city
        if latitude is not None:
            update_data["latitude"] = latitude
        if longitude is not None:
            update_data["longitude"] = longitude
        if service_radius is not None:
            update_data["service_radius"] = service_radius
        if washing_machines_count is not None:
            update_data["washing_machines_count"] = washing_machines_count
        if has_industrial_machines is not None:
            update_data["has_industrial_machines"] = has_industrial_machines
        if has_dryer is not None:
            update_data["has_dryer"] = has_dryer
        if has_iron is not None:
            update_data["has_iron"] = has_iron
        if has_dry_cleaning is not None:
            update_data["has_dry_cleaning"] = has_dry_cleaning
        if has_express_service is not None:
            update_data["has_express_service"] = has_express_service
        if max_daily_orders is not None:
            update_data["max_daily_orders"] = max_daily_orders
        if employees_count is not None:
            update_data["employees_count"] = employees_count
        if description is not None:
            update_data["description"] = description
        if password:  # Only if it's not None AND not an empty string
            update_data["password"] = password
        if staff_members is not None:
            try:
                update_data["staff_members"] = json.loads(staff_members)
            except json.JSONDecodeError:
                logger.warning(f"Invalid staff_members JSON: {staff_members}")
        if terms_and_conditions is not None:
            try:
                update_data["terms_and_conditions"] = json.loads(terms_and_conditions)
            except json.JSONDecodeError:
                logger.warning("Invalid terms_and_conditions JSON")
                raise HTTPException(
                    status_code=400,
                    detail="Invalid terms_and_conditions payload (malformed JSON).",
                )
        
        # Only update other fields if there's data (categories might be the only update)
        if update_data:
            logger.info(f"Update data keys: {list(update_data.keys())}")
            provider_update = PremiumServiceProviderUpdate(**update_data)
            updated_provider = await update_premium_service_provider(provider_id, provider_update)
        else:
            # If only categories were updated, just fetch the updated provider
            updated_provider = await get_premium_service_provider_by_id(provider_id)
        
        return {
            "message": "Premium service provider updated successfully",
            "provider": {
                "id": str(updated_provider.id),
                "company_name": updated_provider.company_name,
                "contact_person_name": updated_provider.contact_person_name,
                "contact_person_email": updated_provider.contact_person_email,
                "status": updated_provider.status,
                "updated_at": updated_provider.updated_at
            }
        }
        
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error updating premium provider: {str(e)}")


@router.post("/{provider_id}/approve")
async def update_premium_provider_approval(
    provider_id: str,
    approval: PremiumServiceProviderApproval,
    current_user = Depends(get_admin_user)
):
    """
    Approve or reject a premium service provider.
    Requires admin permissions.
    """
    try:
        is_approved = approval.approval_status.lower() == "approved"
        update_data = {"is_verified": is_approved}
        
        if not is_approved and approval.rejection_reason:
            update_data["description"] = f"Rejected: {approval.rejection_reason}"
        
        provider_update = PremiumServiceProviderUpdate(**update_data)
        updated_provider = await update_premium_service_provider(provider_id, provider_update)
        
        action = approval.approval_status.lower()
        return {
            "message": f"Premium service provider {action} successfully",
            "provider_id": str(updated_provider.id),
            "is_verified": updated_provider.is_verified
        }
        
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error updating premium provider approval: {str(e)}")


@router.delete("/{provider_id}")
async def delete_premium_provider(
    provider_id: str,
    current_user = Depends(get_admin_user)
):
    """
    Delete a premium service provider.
    Requires admin permissions.
    """
    try:
        success = await delete_premium_service_provider(provider_id)
        if success:
            return {"message": "Premium service provider deleted successfully"}
        else:
            raise HTTPException(status_code=404, detail="Premium service provider not found")
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error deleting premium provider: {str(e)}")


@router.get("/stats/summary", response_model=dict)
async def get_premium_providers_summary(
    current_user = Depends(get_manager_user)
):
    """Get premium service providers summary statistics"""
    try:
        all_providers = await get_all_premium_service_providers(limit=10000)
        
        total_providers = len(all_providers)
        active_providers = len([p for p in all_providers if p.is_active])
        verified_providers = len([p for p in all_providers if p.is_verified])
        busy_providers = len([p for p in all_providers if p.status == ProviderStatus.BUSY])
        active_subscriptions = len([p for p in all_providers if p.subscription_status == "active"])
        
        return {
            "total_providers": total_providers,
            "active_providers": active_providers,
            "verified_providers": verified_providers,
            "busy_providers": busy_providers,
            "inactive_providers": total_providers - active_providers,
            "active_subscriptions": active_subscriptions
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error retrieving premium providers summary: {str(e)}")


@router.post("/login")
async def login_premium_provider(credentials: PremiumServiceProviderLogin):
    """
    Login a premium service provider (company).
    """
    try:
        # Verify OTP using AfroMessage API
        formatted_phone = str(credentials.phone_number)
        if not formatted_phone.startswith('251'):
            formatted_phone = '251' + formatted_phone.lstrip('0')
            
        logger.info(f"🔍 Premium Provider Login OTP Verification:")
        logger.info(f"   Original phone: {credentials.phone_number}")
        logger.info(f"   Formatted phone: {formatted_phone}")
        logger.info(f"   OTP code: {credentials.otp}")
            
        is_verified = await verify_otp_afromessage(formatted_phone, str(credentials.otp))
        logger.info(f"   Verification result: {is_verified}")
        
        if not is_verified:
            logger.error(f"❌ OTP verification failed for {formatted_phone}")
            raise HTTPException(status_code=401, detail="Invalid OTP")

        # Authenticate premium provider
        provider = await premium_provider_login(credentials.phone_number)
        if not provider:
            raise HTTPException(status_code=401, detail="Invalid credentials")

        # Issue JWT token for premium service provider (6 months)
        payload = {
            "sub": str(provider.id),
            "provider_id": str(provider.id),
            "role": "premium_provider",
            "company_name": provider.company_name,
            "is_active": provider.is_active
        }
        logger.info(f"🔑 Creating JWT token with payload: {payload}")
        token = create_access_token(payload, timedelta(days=180))
        logger.info(f"✅ Token created: {token[:50]}...")

        return {
            "message": "Login successful",
            "access_token": token,
            "token_type": "bearer",
            "provider": {
                "id": str(provider.id),
                "company_name": provider.company_name,
                "contact_person_name": provider.contact_person_name,
                "contact_person_email": provider.contact_person_email,
                "contact_person_phone": provider.contact_person_phone,
                "status": provider.status,
                "is_verified": provider.is_verified,
                "subscription_status": provider.subscription_status
            }
        }
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error logging in premium provider: {str(e)}")


@router.post("/request-otp")
async def request_premium_provider_otp(data: OTPRequest):
    """Request OTP for premium service provider login"""
    try:
        logger.info(f"Received OTP request for premium provider phone: {data.phone_number}")

        # Check if premium provider exists and is active
        provider = await get_premium_provider_by_phone(data.phone_number)
        if not provider:
            logger.warning(f"OTP request from unregistered phone: {data.phone_number}")
            raise HTTPException(
                status_code=404, 
                detail="Phone number not registered as a premium service provider. Please contact admin to register."
            )

        if not provider.is_active:
            logger.warning(f"OTP request from inactive premium provider: {data.phone_number}")
            raise HTTPException(
                status_code=403,
                detail="Your account is inactive. Please contact admin."
            )

        if provider.subscription_status != "active":
            logger.warning(f"OTP request from provider with inactive subscription: {data.phone_number}")
            raise HTTPException(
                status_code=403,
                detail="Your subscription is not active. Please renew your subscription."
            )

        logger.info(f"Premium Provider found: {provider.contact_person_phone} - {provider.company_name}")

        # Send OTP via AfroMessage
        try:
            formatted_phone = str(data.phone_number)
            if not formatted_phone.startswith('251'):
                formatted_phone = '251' + formatted_phone.lstrip('0')
            
            logger.info(f"🔍 Premium Provider OTP Request:")
            logger.info(f"   Original phone: {data.phone_number}")
            logger.info(f"   Formatted phone: {formatted_phone}")
            logger.info(f"Sending SMS to formatted phone: {formatted_phone}")
            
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


# ============ Monetization Endpoints ============

@router.get("/{provider_id}/monetization-status")
async def get_monetization_status_endpoint(
    provider_id: str,
    current_user = Depends(get_manager_user)
):
    """
    Get detailed monetization status for a premium provider.
    Shows if provider can post services based on their monetization type.
    """
    try:
        return await get_provider_monetization_status(provider_id)
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error getting monetization status: {str(e)}")


@router.get("/{provider_id}/can-post-services")
async def check_can_post_services(
    provider_id: str
):
    """
    Check if a provider can post services.
    Public endpoint - used by provider apps to check permission.
    """
    try:
        result = await can_provider_post_services(provider_id)
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error checking posting permission: {str(e)}")


@router.post("/{provider_id}/set-monetization")
async def set_monetization_type(
    provider_id: str,
    monetization_type: str = Form(..., description="'subscription' or 'commission'"),
    commission_rate: Optional[float] = Form(None, description="Commission rate (0.0-1.0) for commission type"),
    current_user = Depends(get_admin_user)
):
    """
    Set the monetization type for a premium provider.
    Requires admin permissions.
    
    - **subscription**: Provider pays a fixed monthly/yearly fee. Must have active subscription to post services. NO commission charged.
    - **commission**: Provider doesn't pay upfront but platform takes a percentage of each order. NO subscription fee.
    
    These are mutually exclusive - a provider can only have ONE billing model.
    """
    try:
        provider = await update_provider_monetization_type(provider_id, monetization_type, commission_rate)
        
        response = {
            "message": f"Monetization type updated to '{monetization_type}'",
            "provider_id": str(provider.id),
            "company_name": provider.company_name,
            "monetization_type": provider.monetization_type.value,
        }
        
        if monetization_type == "subscription":
            response["subscription_status"] = provider.subscription_status
            response["commission_rate"] = None  # No commission for subscription
        else:
            response["commission_rate"] = provider.commission_rate
            response["subscription_status"] = None  # No subscription for commission
        
        return response
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error setting monetization type: {str(e)}")
