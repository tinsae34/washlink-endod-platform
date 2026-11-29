import logging
from typing import List, Optional
from bson import ObjectId
from datetime import datetime, timedelta, date
from fastapi import APIRouter, Depends, HTTPException, Query, Form
from api.deps import get_admin_user, get_manager_user, get_current_premium_provider
from models.mongo_models import SubscriptionPackage, ProviderSubscription, Commission, ProviderPayout, PaymentMethod, PremiumServiceProvider
from services.payment_service import payment_service
from controllers.subscription import (
    create_subscription_package,
    get_all_subscription_packages,
    get_subscription_package_by_id,
    update_subscription_package,
    delete_subscription_package,
    create_provider_subscription,
    get_provider_subscriptions,
    get_provider_active_subscription,
    cancel_provider_subscription,
    renew_provider_subscription,
    create_commission,
    calculate_commission,
    get_commissions,
    get_provider_revenue_summary,
    create_payout,
    complete_payout,
    get_payouts,
    get_platform_revenue_summary,
    check_expired_subscriptions
)
from schemas.subscription import (
    SubscriptionPackageCreate,
    SubscriptionPackageUpdate,
    ProviderSubscriptionCreate,
    ProviderSubscriptionUpdate,
    CommissionCreate,
    PayoutCreate
)

router = APIRouter()
logger = logging.getLogger(__name__)


# ============ Subscription Package Endpoints ============

@router.get("/packages", response_model=List[dict])
async def get_packages(
    is_active: Optional[bool] = Query(None, description="Filter by active status"),
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=1000)
):
    """
    Get all subscription packages.
    Public endpoint - no auth required for viewing packages.
    """
    try:
        packages = await get_all_subscription_packages(
            is_active=is_active if is_active is not None else True,
            skip=skip,
            limit=limit
        )
        
        return [{
            "id": str(pkg.id),
            "name": pkg.name,
            "description": pkg.description,
            "price": pkg.price,
            "currency": pkg.currency,
            "duration_days": pkg.duration_days,
            "max_daily_orders": pkg.max_daily_orders,
            "max_employees": pkg.max_employees,
            "service_radius_km": pkg.service_radius_km,
            "priority_level": pkg.priority_level,
            "commission_rate": pkg.commission_rate,
            "provider_share": pkg.provider_share,
            "has_analytics": pkg.has_analytics,
            "has_priority_support": pkg.has_priority_support,
            "has_featured_listing": pkg.has_featured_listing,
            "has_express_service": pkg.has_express_service,
            "has_bulk_orders": pkg.has_bulk_orders,
            "has_api_access": pkg.has_api_access,
            "is_active": pkg.is_active,
            "is_popular": pkg.is_popular,
            "created_at": pkg.created_at,
            "updated_at": pkg.updated_at
        } for pkg in packages]
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error retrieving packages: {str(e)}")


@router.get("/packages/{package_id}")
async def get_package(package_id: str):
    """Get a specific subscription package by ID"""
    try:
        pkg = await get_subscription_package_by_id(package_id)
        return {
            "id": str(pkg.id),
            "name": pkg.name,
            "description": pkg.description,
            "price": pkg.price,
            "currency": pkg.currency,
            "duration_days": pkg.duration_days,
            "max_daily_orders": pkg.max_daily_orders,
            "max_employees": pkg.max_employees,
            "service_radius_km": pkg.service_radius_km,
            "priority_level": pkg.priority_level,
            "commission_rate": pkg.commission_rate,
            "provider_share": pkg.provider_share,
            "has_analytics": pkg.has_analytics,
            "has_priority_support": pkg.has_priority_support,
            "has_featured_listing": pkg.has_featured_listing,
            "has_express_service": pkg.has_express_service,
            "has_bulk_orders": pkg.has_bulk_orders,
            "has_api_access": pkg.has_api_access,
            "is_active": pkg.is_active,
            "is_popular": pkg.is_popular,
            "created_at": pkg.created_at,
            "updated_at": pkg.updated_at
        }
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error retrieving package: {str(e)}")


@router.post("/packages")
async def create_package(
    name: str = Form(...),
    price: float = Form(...),
    description: Optional[str] = Form(None),
    currency: str = Form("ETB"),
    duration_days: int = Form(30),
    max_daily_orders: int = Form(50),
    max_employees: int = Form(5),
    service_radius_km: float = Form(15.0),
    priority_level: int = Form(1),
    commission_rate: float = Form(0.15),
    provider_share: float = Form(0.85),
    has_analytics: bool = Form(True),
    has_priority_support: bool = Form(False),
    has_featured_listing: bool = Form(False),
    has_express_service: bool = Form(True),
    has_bulk_orders: bool = Form(False),
    has_api_access: bool = Form(False),
    is_popular: bool = Form(False),
    current_user = Depends(get_admin_user)
):
    """
    Create a new subscription package.
    Requires admin permissions.
    """
    try:
        package_data = SubscriptionPackageCreate(
            name=name,
            description=description,
            price=price,
            currency=currency,
            duration_days=duration_days,
            max_daily_orders=max_daily_orders,
            max_employees=max_employees,
            service_radius_km=service_radius_km,
            priority_level=priority_level,
            commission_rate=commission_rate,
            provider_share=provider_share,
            has_analytics=has_analytics,
            has_priority_support=has_priority_support,
            has_featured_listing=has_featured_listing,
            has_express_service=has_express_service,
            has_bulk_orders=has_bulk_orders,
            has_api_access=has_api_access,
            is_popular=is_popular
        )
        
        pkg = await create_subscription_package(package_data)
        
        return {
            "message": "Subscription package created successfully",
            "package": {
                "id": str(pkg.id),
                "name": pkg.name,
                "price": pkg.price,
                "duration_days": pkg.duration_days,
                "commission_rate": pkg.commission_rate,
                "provider_share": pkg.provider_share
            }
        }
        
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error creating package: {str(e)}")


@router.put("/packages/{package_id}")
async def update_package(
    package_id: str,
    name: Optional[str] = Form(None),
    description: Optional[str] = Form(None),
    price: Optional[float] = Form(None),
    duration_days: Optional[int] = Form(None),
    max_daily_orders: Optional[int] = Form(None),
    max_employees: Optional[int] = Form(None),
    service_radius_km: Optional[float] = Form(None),
    priority_level: Optional[int] = Form(None),
    commission_rate: Optional[float] = Form(None),
    provider_share: Optional[float] = Form(None),
    has_analytics: Optional[bool] = Form(None),
    has_priority_support: Optional[bool] = Form(None),
    has_featured_listing: Optional[bool] = Form(None),
    has_express_service: Optional[bool] = Form(None),
    has_bulk_orders: Optional[bool] = Form(None),
    has_api_access: Optional[bool] = Form(None),
    is_active: Optional[bool] = Form(None),
    is_popular: Optional[bool] = Form(None),
    current_user = Depends(get_admin_user)
):
    """Update a subscription package. Requires admin permissions."""
    try:
        update_data = {}
        if name is not None: update_data["name"] = name
        if description is not None: update_data["description"] = description
        if price is not None: update_data["price"] = price
        if duration_days is not None: update_data["duration_days"] = duration_days
        if max_daily_orders is not None: update_data["max_daily_orders"] = max_daily_orders
        if max_employees is not None: update_data["max_employees"] = max_employees
        if service_radius_km is not None: update_data["service_radius_km"] = service_radius_km
        if priority_level is not None: update_data["priority_level"] = priority_level
        if commission_rate is not None: update_data["commission_rate"] = commission_rate
        if provider_share is not None: update_data["provider_share"] = provider_share
        if has_analytics is not None: update_data["has_analytics"] = has_analytics
        if has_priority_support is not None: update_data["has_priority_support"] = has_priority_support
        if has_featured_listing is not None: update_data["has_featured_listing"] = has_featured_listing
        if has_express_service is not None: update_data["has_express_service"] = has_express_service
        if has_bulk_orders is not None: update_data["has_bulk_orders"] = has_bulk_orders
        if has_api_access is not None: update_data["has_api_access"] = has_api_access
        if is_active is not None: update_data["is_active"] = is_active
        if is_popular is not None: update_data["is_popular"] = is_popular
        
        if not update_data:
            raise HTTPException(status_code=400, detail="No update data provided")
        
        package_update = SubscriptionPackageUpdate(**update_data)
        pkg = await update_subscription_package(package_id, package_update)
        
        return {"message": "Package updated successfully", "package_id": str(pkg.id)}
        
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error updating package: {str(e)}")


@router.delete("/packages/{package_id}")
async def delete_package(
    package_id: str,
    current_user = Depends(get_admin_user)
):
    """Delete a subscription package. Requires admin permissions."""
    try:
        await delete_subscription_package(package_id)
        return {"message": "Package deleted successfully"}
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error deleting package: {str(e)}")


# ============ Provider Subscription Endpoints ============

@router.get("/subscriptions", response_model=List[dict])
async def get_subscriptions(
    provider_id: Optional[str] = Query(None),
    status: Optional[str] = Query(None),
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=1000),
    current_user = Depends(get_manager_user)
):
    """Get all provider subscriptions. Requires manager permissions."""
    try:
        subscriptions = await get_provider_subscriptions(
            provider_id=provider_id,
            status=status,
            skip=skip,
            limit=limit
        )
        
        return [{
            "id": str(sub.id),
            "provider_id": str(sub.provider_id),
            "package_id": str(sub.package_id),
            "status": sub.status,
            "start_date": sub.start_date,
            "end_date": sub.end_date,
            "auto_renew": sub.auto_renew,
            "payment_method": sub.payment_method,
            "amount_paid": sub.amount_paid,
            "custom_commission_rate": sub.custom_commission_rate,
            "custom_provider_share": sub.custom_provider_share,
            "orders_this_period": sub.orders_this_period,
            "revenue_this_period": sub.revenue_this_period,
            "created_at": sub.created_at,
            "updated_at": sub.updated_at
        } for sub in subscriptions]
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error retrieving subscriptions: {str(e)}")


@router.post("/subscriptions")
async def create_subscription(
    provider_id: str = Form(...),
    package_id: str = Form(...),
    payment_method: Optional[str] = Form(None),
    amount_paid: Optional[float] = Form(None),
    auto_renew: bool = Form(True),
    custom_commission_rate: Optional[float] = Form(None),
    custom_provider_share: Optional[float] = Form(None),
    current_user = Depends(get_admin_user)
):
    """Create a new provider subscription. Requires admin permissions."""
    try:
        subscription_data = ProviderSubscriptionCreate(
            provider_id=provider_id,
            package_id=package_id,
            payment_method=payment_method,
            amount_paid=amount_paid or 0.0,
            auto_renew=auto_renew,
            custom_commission_rate=custom_commission_rate,
            custom_provider_share=custom_provider_share
        )
        
        sub = await create_provider_subscription(subscription_data)
        
        return {
            "message": "Subscription created successfully",
            "subscription": {
                "id": str(sub.id),
                "provider_id": str(sub.provider_id),
                "package_id": str(sub.package_id),
                "status": sub.status,
                "start_date": sub.start_date,
                "end_date": sub.end_date
            }
        }
        
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error creating subscription: {str(e)}")


@router.get("/subscriptions/provider/{provider_id}/active")
async def get_active_subscription(provider_id: str):
    """Get active subscription for a provider"""
    try:
        sub = await get_provider_active_subscription(provider_id)
        if not sub:
            return {"message": "No active subscription found", "subscription": None}
        
        return {
            "subscription": {
                "id": str(sub.id),
                "provider_id": str(sub.provider_id),
                "package_id": str(sub.package_id),
                "status": sub.status,
                "start_date": sub.start_date,
                "end_date": sub.end_date,
                "auto_renew": sub.auto_renew,
                "orders_this_period": sub.orders_this_period,
                "revenue_this_period": sub.revenue_this_period
            }
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error getting subscription: {str(e)}")


@router.post("/subscriptions/{subscription_id}/cancel")
async def cancel_subscription(
    subscription_id: str,
    current_user = Depends(get_admin_user)
):
    """Cancel a provider subscription. Requires admin permissions."""
    try:
        sub = await cancel_provider_subscription(subscription_id)
        return {
            "message": "Subscription cancelled successfully",
            "subscription_id": str(sub.id),
            "status": sub.status
        }
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error cancelling subscription: {str(e)}")


@router.post("/subscriptions/{subscription_id}/renew")
async def renew_subscription(
    subscription_id: str,
    current_user = Depends(get_admin_user)
):
    """Renew a provider subscription. Requires admin permissions."""
    try:
        sub = await renew_provider_subscription(subscription_id)
        return {
            "message": "Subscription renewed successfully",
            "subscription": {
                "id": str(sub.id),
                "status": sub.status,
                "start_date": sub.start_date,
                "end_date": sub.end_date
            }
        }
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error renewing subscription: {str(e)}")


@router.post("/subscribe")
async def initiate_subscription_payment_endpoint(
    package_id: str = Form(...),
    payment_method: PaymentMethod = Form(...),
    return_url: Optional[str] = Form(None),
    current_user: PremiumServiceProvider = Depends(get_current_premium_provider)
):
    """
    Initiate a subscription payment for the authenticated premium provider.
    """
    try:
        # 1. Validate Package
        package = await SubscriptionPackage.get(ObjectId(package_id))
        if not package:
            raise HTTPException(status_code=404, detail="Subscription package not found")
        if not package.is_active:
            raise HTTPException(status_code=400, detail="Subscription package is not active")

        # 2. Check for existing active subscription
        # (Optional: You might allow stacking or early renewal, but for now let's blocking duplicates)
        # existing_details = await get_provider_active_subscription(str(current_user.id))
        # if existing_details:
        #    raise HTTPException(status_code=400, detail="You already have an active subscription.")

        # 3. Create a PENDING ProviderSubscription record
        # We create it now so we have an ID to pass to the payment gateway
        start_date = datetime.utcnow()
        end_date = start_date + timedelta(days=package.duration_days)
        
        subscription = ProviderSubscription(
            provider_id=current_user.id,
            package_id=package.id,
            status="pending", # Initially pending until payment confirms
            start_date=start_date,
            end_date=end_date,
            auto_renew=False, # Can be toggleable later
            payment_method=payment_method.value,
            amount_paid=package.price,
            custom_commission_rate=None, # Will inherit from package defaults if needed
            custom_provider_share=None
        )
        await subscription.insert()

        # 4. Initiate Payment
        result = await payment_service.initiate_subscription_payment(
            subscription_id=str(subscription.id),
            amount=package.price,
            payment_method=payment_method,
            provider=current_user,
            return_url=return_url
        )
        
        return result

    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error initiating subscription payment: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Error initiating payment: {str(e)}")


@router.get("/verify/{transaction_id}")
async def verify_subscription_payment(
    transaction_id: str,
    payment_method: PaymentMethod,
    current_user: PremiumServiceProvider = Depends(get_current_premium_provider)
):
    """
    Verify a subscription payment transaction.
    """
    try:
        # Use the shared payment service verification logic
        # It handles scoped updates (Order vs Subscription) internally
        result = await payment_service.verify_payment(
            transaction_id=transaction_id,
            payment_method=payment_method
        )
        return result
    except Exception as e:
        logger.error(f"Error verifying subscription payment: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Error verifying payment: {str(e)}")


# ============ Commission Endpoints ============

@router.get("/commissions", response_model=List[dict])
async def list_commissions(
    provider_id: Optional[str] = Query(None),
    status: Optional[str] = Query(None),
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=1000),
    current_user = Depends(get_manager_user)
):
    """Get commission records. Requires manager permissions."""
    try:
        commissions = await get_commissions(
            provider_id=provider_id,
            status=status,
            skip=skip,
            limit=limit
        )
        
        return [{
            "id": str(c.id),
            "order_id": str(c.order_id),
            "provider_id": str(c.provider_id),
            "subscription_id": str(c.subscription_id) if c.subscription_id else None,
            "order_amount": c.order_amount,
            "currency": c.currency,
            "commission_rate": c.commission_rate,
            "platform_commission": c.platform_commission,
            "provider_share": c.provider_share,
            "status": c.status,
            "provider_type": c.provider_type,
            "created_at": c.created_at
        } for c in commissions]
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error retrieving commissions: {str(e)}")


@router.post("/commissions/calculate")
async def calculate_order_commission(
    order_amount: float = Form(...),
    provider_id: str = Form(...)
):
    """Calculate commission breakdown for an order"""
    try:
        result = await calculate_commission(order_amount, provider_id)
        return result
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error calculating commission: {str(e)}")


@router.get("/commissions/provider/{provider_id}/summary")
async def get_revenue_summary(
    provider_id: str,
    current_user = Depends(get_manager_user)
):
    """Get revenue summary for a provider. Requires manager permissions."""
    try:
        summary = await get_provider_revenue_summary(provider_id)
        return summary
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error getting revenue summary: {str(e)}")


# ============ Payout Endpoints ============

@router.get("/payouts", response_model=List[dict])
async def list_payouts(
    provider_id: Optional[str] = Query(None),
    status: Optional[str] = Query(None),
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=1000),
    current_user = Depends(get_manager_user)
):
    """Get payout records. Requires manager permissions."""
    try:
        payouts = await get_payouts(
            provider_id=provider_id,
            status=status,
            skip=skip,
            limit=limit
        )
        
        return [{
            "id": str(p.id),
            "provider_id": str(p.provider_id),
            "provider_type": p.provider_type,
            "amount": p.amount,
            "currency": p.currency,
            "period_start": p.period_start,
            "period_end": p.period_end,
            "orders_count": p.orders_count,
            "payment_method": p.payment_method,
            "bank_name": p.bank_name,
            "status": p.status,
            "transaction_reference": p.transaction_reference,
            "created_at": p.created_at,
            "completed_at": p.completed_at
        } for p in payouts]
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error retrieving payouts: {str(e)}")


@router.post("/payouts")
async def create_new_payout(
    provider_id: str = Form(...),
    amount: float = Form(...),
    period_start: datetime = Form(...),
    period_end: datetime = Form(...),
    payment_method: str = Form(...),
    provider_type: str = Form("premium"),
    currency: str = Form("ETB"),
    commission_ids: str = Form("[]"),  # JSON array as string
    bank_name: Optional[str] = Form(None),
    account_number: Optional[str] = Form(None),
    account_holder: Optional[str] = Form(None),
    notes: Optional[str] = Form(None),
    current_user = Depends(get_admin_user)
):
    """Create a new payout for a provider. Requires admin permissions."""
    try:
        import json
        commission_ids_list = json.loads(commission_ids) if commission_ids else []
        
        payout_data = PayoutCreate(
            provider_id=provider_id,
            provider_type=provider_type,
            amount=amount,
            currency=currency,
            period_start=period_start,
            period_end=period_end,
            commission_ids=commission_ids_list,
            payment_method=payment_method,
            bank_name=bank_name,
            account_number=account_number,
            account_holder=account_holder,
            notes=notes
        )
        
        payout = await create_payout(payout_data)
        
        return {
            "message": "Payout created successfully",
            "payout": {
                "id": str(payout.id),
                "provider_id": str(payout.provider_id),
                "amount": payout.amount,
                "status": payout.status
            }
        }
        
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error creating payout: {str(e)}")


@router.post("/payouts/{payout_id}/complete")
async def complete_payout_endpoint(
    payout_id: str,
    transaction_reference: str = Form(...),
    current_user = Depends(get_admin_user)
):
    """Mark a payout as completed. Requires admin permissions."""
    try:
        payout = await complete_payout(payout_id, transaction_reference)
        return {
            "message": "Payout completed successfully",
            "payout_id": str(payout.id),
            "status": payout.status,
            "transaction_reference": payout.transaction_reference
        }
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error completing payout: {str(e)}")


# ============ Platform Revenue Endpoints ============

@router.get("/revenue/platform")
async def platform_revenue(
    start_date: Optional[datetime] = Query(None),
    end_date: Optional[datetime] = Query(None),
    current_user = Depends(get_admin_user)
):
    """Get platform-wide revenue summary. Requires admin permissions."""
    try:
        summary = await get_platform_revenue_summary(start_date, end_date)
        return summary
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error getting platform revenue: {str(e)}")


@router.post("/subscriptions/check-expired")
async def check_expired(current_user = Depends(get_admin_user)):
    """Check and update expired subscriptions. Requires admin permissions."""
    try:
        count = await check_expired_subscriptions()
        return {"message": f"Updated {count} expired subscriptions"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error checking subscriptions: {str(e)}")
