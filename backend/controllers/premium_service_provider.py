from fastapi import HTTPException
from models.mongo_models import PremiumServiceProvider, ProviderStatus, ServiceOffering, StaffMember, TermsAndConditions
from schemas.premium_service_provider import PremiumServiceProviderCreate, PremiumServiceProviderUpdate
from typing import List, Optional
from bson import ObjectId
from datetime import datetime, timedelta, timezone
from schemas.premium_service_provider import MonetizationType
import logging

# Set up logging
logger = logging.getLogger(__name__)


from typing import Tuple
import secrets
import string
from core.security import get_password_hash

WASHLINK_PREMIUM_TERMS = """
WashLink Premium Provider Terms and Conditions

1. Service Quality and Compliance
- Premium providers must deliver services according to WashLink quality standards and applicable laws.

2. Orders and Fulfillment
- Accepted orders must be fulfilled within the committed timeline, with timely status updates in the platform.

3. Pricing and Payments
- Pricing shown in WashLink must be accurate. Settlement and subscription/commission terms follow the provider agreement.

4. Customer Care and Liability
- Providers are responsible for professional customer handling and reasonable care of customer items during service.

5. Data Privacy and Platform Use
- Provider and customer data accessed through WashLink must be used only for service operations and protected appropriately.
""".strip()

async def create_premium_service_provider(provider: PremiumServiceProviderCreate) -> Tuple[PremiumServiceProvider, str]:
    """Create a new premium service provider (company)"""
    try:
        # Check for duplicate company name, email or phone
        existing = await PremiumServiceProvider.find_one({
            "$or": [
                {"company_name": provider.company_name},
                {"contact_person_email": provider.contact_person_email},
                {"contact_person_phone": provider.contact_person_phone}
            ]
        })

        if existing:
            raise HTTPException(status_code=400, detail="Company name, email or phone already registered")

        # Build registered_by_sales as PydanticObjectId if provided
        from beanie import PydanticObjectId as BeanieOID
        registered_by_sales_id = None
        if provider.registered_by_sales:
            try:
                registered_by_sales_id = BeanieOID(provider.registered_by_sales)
            except Exception:
                registered_by_sales_id = None

        # Generate password if not provided
        raw_password = provider.password
        if not raw_password:
            alphabet = string.ascii_letters + string.digits
            raw_password = ''.join(secrets.choice(alphabet) for i in range(8))
            
        hashed_pw = get_password_hash(raw_password)

        # Create new premium service provider
        db_provider = PremiumServiceProvider(
            company_name=provider.company_name,
            trade_name=provider.trade_name,
            tax_id=provider.tax_id,
            business_license_number=provider.business_license_number,
            contact_person_name=provider.contact_person_name,
            contact_person_phone=provider.contact_person_phone,
            contact_person_email=provider.contact_person_email,
            contact_person_role=provider.contact_person_role,
            company_phone=provider.company_phone,
            company_email=provider.company_email,
            website=provider.website,
            hashed_password=hashed_pw,
            address=provider.address,
            city=provider.city,
            sub_city=provider.sub_city,
            latitude=provider.latitude,
            longitude=provider.longitude,
            service_radius=provider.service_radius or 20.0,
            washing_machines_count=provider.washing_machines_count,
            has_industrial_machines=provider.has_industrial_machines,
            has_dryer=provider.has_dryer,
            has_iron=provider.has_iron,
            has_dry_cleaning=provider.has_dry_cleaning,
            has_express_service=provider.has_express_service,
            max_daily_orders=provider.max_daily_orders,
            employees_count=provider.employees_count,
            business_hours=provider.business_hours,
            description=provider.description,
            status=ProviderStatus.OFFLINE,
            is_active=True,
            is_available=True,
            monetization_type=MonetizationType.SUBSCRIPTION,
            subscription_status="active",
            subscription_expiry=datetime.utcnow() + timedelta(days=90),
            commission_rate=0.0,
            services=[
                ServiceOffering(
                    service_type=s.service_type,
                    name=s.name,
                    description=s.description,
                    price=s.price,
                    currency=s.currency,
                    estimated_duration_minutes=s.estimated_duration_minutes,
                    is_active=s.is_active
                ) for s in (provider.services or [])
            ],
            staff_members=[
                StaffMember(
                    full_name=s.full_name,
                    phone=s.phone,
                    role=s.role,
                    is_active=s.is_active
                ) for s in (provider.staff_members or [])
            ],
            terms_and_conditions=TermsAndConditions(
                terms_text=provider.terms_and_conditions.terms_text,
                accepted=provider.terms_and_conditions.accepted,
                manager_name=provider.terms_and_conditions.manager_name,
                manager_signature=provider.terms_and_conditions.manager_signature,
                signed_at=provider.terms_and_conditions.signed_at
            ) if provider.terms_and_conditions else None,
            registered_by_sales=registered_by_sales_id
        )

        await db_provider.insert()
        return db_provider, raw_password

    except HTTPException:
        raise
    except Exception as e:
        import traceback
        logger.error(f"Error creating premium service provider: {str(e)}\n{traceback.format_exc()}")
        raise HTTPException(status_code=500, detail=f"Internal server error: {str(e)}")


async def get_all_premium_service_providers(
    skip: int = 0,
    limit: int = 100,
    status: Optional[ProviderStatus] = None,
    is_active: Optional[bool] = None,
    subscription_status: Optional[str] = None,
    registered_by_sales: Optional[str] = None
) -> List[PremiumServiceProvider]:
    """Get all premium service providers with optional filtering"""
    try:
        query = {}
        if status:
            query["status"] = status
        if is_active is not None:
            query["is_active"] = is_active
        if subscription_status:
            query["subscription_status"] = subscription_status
        if registered_by_sales:
            query["registered_by_sales"] = ObjectId(registered_by_sales) if isinstance(registered_by_sales, str) else registered_by_sales

        providers = await PremiumServiceProvider.find(query).skip(skip).limit(limit).to_list()
        return providers

    except Exception as e:
        logger.error(f"Error getting premium service providers: {str(e)}")
        raise HTTPException(status_code=500, detail="Internal server error")


async def get_premium_service_provider_by_id(provider_id: str) -> PremiumServiceProvider:
    """Get premium service provider by ID"""
    try:
        provider = await PremiumServiceProvider.get(ObjectId(provider_id))
        if not provider:
            raise HTTPException(status_code=404, detail="Premium service provider not found")
        return provider

    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error getting premium service provider {provider_id}: {str(e)}")
        raise HTTPException(status_code=500, detail="Internal server error")


async def update_premium_service_provider(
    provider_id: str,
    provider_update: PremiumServiceProviderUpdate
) -> PremiumServiceProvider:
    """Update premium service provider details"""
    try:
        provider = await PremiumServiceProvider.get(ObjectId(provider_id))
        if not provider:
            raise HTTPException(status_code=404, detail="Premium service provider not found")

        # Update only provided fields
        try:
            update_data = provider_update.model_dump(exclude_unset=True)
        except AttributeError:
            update_data = provider_update.dict(exclude_unset=True)
        
        if "password" in update_data:
            from core.security import get_password_hash
            raw_pw = update_data.pop("password")
            provider.hashed_password = get_password_hash(raw_pw)
        
        # Handle services list update specially
        if "services" in update_data:
            services_data = update_data.pop("services")
            provider.services = [
                ServiceOffering(**(s if isinstance(s, dict) else s.dict() if hasattr(s, 'dict') else s))
                for s in services_data
            ]

        # Handle staff_members list update
        if "staff_members" in update_data:
            staff_data = update_data.pop("staff_members")
            provider.staff_members = [
                StaffMember(**(s if isinstance(s, dict) else s.dict() if hasattr(s, 'dict') else s))
                for s in staff_data
            ]

        # Handle terms_and_conditions update (acceptance is checkbox-only; no drawn signature)
        if "terms_and_conditions" in update_data:
            tc_data = update_data.pop("terms_and_conditions")
            if tc_data:
                if not isinstance(tc_data, dict):
                    tc_data = tc_data.model_dump() if hasattr(tc_data, "model_dump") else (
                        tc_data.dict() if hasattr(tc_data, "dict") else tc_data
                    )
                # Terms text is platform-owned and shared for all premium providers.
                tc_data["terms_text"] = WASHLINK_PREMIUM_TERMS
                if tc_data.get("accepted"):
                    tc_data["manager_signature"] = None
                sa = tc_data.get("signed_at")
                if isinstance(sa, datetime) and sa.tzinfo is not None:
                    tc_data["signed_at"] = sa.astimezone(timezone.utc).replace(tzinfo=None)
                logger.info(f"Setting terms_and_conditions: manager_name={tc_data.get('manager_name')}, accepted={tc_data.get('accepted')}")
                provider.terms_and_conditions = TermsAndConditions(**tc_data)
            else:
                provider.terms_and_conditions = None
            
        for field, value in update_data.items():
            setattr(provider, field, value)

        provider.updated_at = datetime.utcnow()
        await provider.save()
        return provider

    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error updating premium service provider {provider_id}: {str(e)}")
        raise HTTPException(status_code=500, detail="Internal server error")


async def delete_premium_service_provider(provider_id: str) -> bool:
    """Delete premium service provider"""
    try:
        provider = await PremiumServiceProvider.get(ObjectId(provider_id))
        if not provider:
            raise HTTPException(status_code=404, detail="Premium service provider not found")

        await provider.delete()
        return True

    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error deleting premium service provider {provider_id}: {str(e)}")
        raise HTTPException(status_code=500, detail="Internal server error")


async def update_premium_provider_status(
    provider_id: str,
    status: ProviderStatus,
    is_available: Optional[bool] = None
) -> PremiumServiceProvider:
    """Update premium service provider status"""
    try:
        provider = await PremiumServiceProvider.get(ObjectId(provider_id))
        if not provider:
            raise HTTPException(status_code=404, detail="Premium service provider not found")

        provider.status = status
        if is_available is not None:
            provider.is_available = is_available
        provider.updated_at = datetime.utcnow()

        await provider.save()
        return provider

    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error updating premium provider status {provider_id}: {str(e)}")
        raise HTTPException(status_code=500, detail="Internal server error")


async def get_nearby_premium_providers(
    latitude: float,
    longitude: float,
    max_distance: float = 10.0,
    limit: int = 10
) -> List[PremiumServiceProvider]:
    """Get nearby premium service providers using geospatial query"""
    try:
        providers = await PremiumServiceProvider.find({
            "is_active": True,
            "is_available": True,
            "status": ProviderStatus.ACTIVE,
            "subscription_status": "active",
            "$and": [
                {
                    "$expr": {
                        "$lte": [
                            {
                                "$sqrt": {
                                    "$add": [
                                        {
                                            "$pow": [
                                                {"$subtract": ["$latitude", latitude]},
                                                2
                                            ]
                                        },
                                        {
                                            "$pow": [
                                                {"$subtract": ["$longitude", longitude]},
                                                2
                                            ]
                                        }
                                    ]
                                }
                            },
                            max_distance / 111.0  # Convert km to degrees (approximate)
                        ]
                    }
                }
            ]
        }).sort([
            ("priority_level", -1),  # Premium providers have higher priority
            ("rating", -1),
            ("total_orders_completed", -1)
        ]).limit(limit).to_list()

        return providers

    except Exception as e:
        logger.error(f"Error finding nearby premium providers: {str(e)}")
        raise HTTPException(status_code=500, detail="Internal server error")


async def premium_provider_login(phone_number: str) -> PremiumServiceProvider:
    """Authenticate premium provider using phone number (OTP already verified)"""
    try:
        provider = await PremiumServiceProvider.find_one({"contact_person_phone": phone_number})
        if not provider:
            raise HTTPException(status_code=404, detail="Premium service provider not found")

        # Update last active time
        provider.last_active = datetime.utcnow()
        await provider.save()

        return provider

    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error during premium provider login: {str(e)}")
        raise HTTPException(status_code=500, detail="Internal server error")


async def get_premium_provider_by_phone(phone_number: str) -> Optional[PremiumServiceProvider]:
    """Get premium service provider by contact phone number"""
    try:
        return await PremiumServiceProvider.find_one({"contact_person_phone": phone_number})
    except Exception as e:
        logger.error(f"Error getting premium provider by phone: {str(e)}")
        return None


async def can_provider_post_services(provider_id: str) -> dict:
    """
    Check if a premium provider can post services based on their monetization type.
    
    Returns:
        dict: {
            "can_post": bool,
            "monetization_type": str,
            "reason": str (if can_post is False),
            "subscription_status": str (if subscription type),
            "subscription_expiry": datetime (if subscription type)
        }
    """
    try:
        from models.mongo_models import ProviderSubscription, MonetizationType
        from datetime import datetime
        
        provider = await PremiumServiceProvider.get(ObjectId(provider_id))
        if not provider:
            return {
                "can_post": False,
                "reason": "Provider not found"
            }
        
        if not provider.is_active:
            return {
                "can_post": False,
                "monetization_type": provider.monetization_type.value if provider.monetization_type else "unknown",
                "reason": "Provider account is inactive"
            }
        
        # Commission-based providers can always post services
        if provider.monetization_type == MonetizationType.COMMISSION:
            return {
                "can_post": True,
                "monetization_type": "commission",
                "commission_rate": provider.commission_rate,
                "reason": "Commission-based provider - can post services"
            }
        
        # Subscription-based providers need an active subscription
        if provider.monetization_type == MonetizationType.SUBSCRIPTION:
            # Check subscription status on the provider model
            if provider.subscription_status != "active":
                return {
                    "can_post": False,
                    "monetization_type": "subscription",
                    "subscription_status": provider.subscription_status,
                    "subscription_expiry": provider.subscription_expiry,
                    "reason": f"Subscription is {provider.subscription_status}. Please renew to post services."
                }
            
            # Check if subscription has expired
            if provider.subscription_expiry and provider.subscription_expiry < datetime.utcnow():
                # Update the subscription status to expired
                provider.subscription_status = "expired"
                await provider.save()
                
                return {
                    "can_post": False,
                    "monetization_type": "subscription",
                    "subscription_status": "expired",
                    "subscription_expiry": provider.subscription_expiry,
                    "reason": "Subscription has expired. Please renew to post services."
                }
            
            return {
                "can_post": True,
                "monetization_type": "subscription",
                "subscription_status": provider.subscription_status,
                "subscription_expiry": provider.subscription_expiry,
                "reason": "Active subscription - can post services"
            }
        
        # Default: unknown monetization type
        return {
            "can_post": False,
            "monetization_type": "unknown",
            "reason": "Unknown monetization type. Please contact support."
        }
        
    except Exception as e:
        logger.error(f"Error checking provider posting ability: {str(e)}")
        return {
            "can_post": False,
            "reason": f"Error checking status: {str(e)}"
        }


async def get_provider_monetization_status(provider_id: str) -> dict:
    """
    Get detailed monetization status for a premium provider.
    """
    try:
        from models.mongo_models import MonetizationType
        
        provider = await PremiumServiceProvider.get(ObjectId(provider_id))
        if not provider:
            raise HTTPException(status_code=404, detail="Provider not found")
        
        result = {
            "provider_id": str(provider.id),
            "company_name": provider.company_name,
            "monetization_type": provider.monetization_type.value if provider.monetization_type else "commission",
            "is_active": provider.is_active,
            "is_verified": provider.is_verified
        }
        
        if provider.monetization_type == MonetizationType.SUBSCRIPTION:
            result.update({
                "subscription_status": provider.subscription_status,
                "subscription_expiry": provider.subscription_expiry,
                "needs_subscription_renewal": (
                    provider.subscription_status != "active" or 
                    (provider.subscription_expiry and provider.subscription_expiry < datetime.utcnow())
                )
            })
        else:
            result.update({
                "commission_rate": provider.commission_rate,
                "commission_percentage": f"{provider.commission_rate * 100}%"
            })
        
        # Add posting ability status
        posting_status = await can_provider_post_services(provider_id)
        result["can_post_services"] = posting_status["can_post"]
        if not posting_status["can_post"]:
            result["posting_blocked_reason"] = posting_status.get("reason")
        
        return result
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error getting monetization status: {str(e)}")
        raise HTTPException(status_code=500, detail="Internal server error")


async def update_provider_monetization_type(
    provider_id: str,
    monetization_type: str,
    commission_rate: Optional[float] = None
) -> PremiumServiceProvider:
    """
    Update a provider's monetization type (subscription or commission).
    These are mutually exclusive - subscription providers have no commission,
    commission providers have no subscription fee.
    """
    try:
        from models.mongo_models import MonetizationType
        
        provider = await PremiumServiceProvider.get(ObjectId(provider_id))
        if not provider:
            raise HTTPException(status_code=404, detail="Provider not found")
        
        # Validate monetization type
        try:
            new_type = MonetizationType(monetization_type)
        except ValueError:
            raise HTTPException(
                status_code=400, 
                detail=f"Invalid monetization type. Must be 'subscription' or 'commission'"
            )
        
        provider.monetization_type = new_type
        provider.updated_at = datetime.utcnow()
        
        if new_type == MonetizationType.SUBSCRIPTION:
            # Subscription model: no commission, needs subscription
            provider.commission_rate = 0.0  # No commission for subscription providers
            if provider.subscription_status not in ["active", "suspended", "expired"]:
                provider.subscription_status = "pending"
        else:
            # Commission model: has commission rate, no subscription needed
            if commission_rate is not None:
                # Validate commission rate (should be between 0 and 1)
                if commission_rate > 1:
                    commission_rate = commission_rate / 100  # Convert percentage to decimal
                provider.commission_rate = max(0.0, min(1.0, commission_rate))
            elif provider.commission_rate == 0.0:
                provider.commission_rate = 0.10  # Default 10% commission
            # Clear subscription status for commission providers
            provider.subscription_status = "active"  # Commission providers are always "active"
        
        await provider.save()
        return provider
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error updating monetization type: {str(e)}")
        raise HTTPException(status_code=500, detail="Internal server error")
