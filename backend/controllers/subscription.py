from fastapi import HTTPException
from models.mongo_models import (
    SubscriptionPackage, ProviderSubscription, Commission, ProviderPayout,
    PremiumServiceProvider
)
from schemas.subscription import (
    SubscriptionPackageCreate, SubscriptionPackageUpdate,
    ProviderSubscriptionCreate, ProviderSubscriptionUpdate,
    CommissionCreate, CommissionUpdate,
    PayoutCreate, PayoutUpdate
)
from typing import List, Optional
from bson import ObjectId
from datetime import datetime, timedelta
import logging

logger = logging.getLogger(__name__)


# ============ Subscription Package CRUD ============

async def create_subscription_package(package: SubscriptionPackageCreate) -> SubscriptionPackage:
    """Create a new subscription package"""
    try:
        # Check for duplicate name
        existing = await SubscriptionPackage.find_one({"name": package.name})
        if existing:
            raise HTTPException(status_code=400, detail="Package with this name already exists")

        db_package = SubscriptionPackage(
            name=package.name,
            description=package.description,
            price=package.price,
            currency=package.currency,
            duration_days=package.duration_days,
            max_daily_orders=package.max_daily_orders,
            max_employees=package.max_employees,
            service_radius_km=package.service_radius_km,
            priority_level=package.priority_level,
            commission_rate=package.commission_rate,
            provider_share=package.provider_share,
            has_analytics=package.has_analytics,
            has_priority_support=package.has_priority_support,
            has_featured_listing=package.has_featured_listing,
            has_express_service=package.has_express_service,
            has_bulk_orders=package.has_bulk_orders,
            has_api_access=package.has_api_access,
            is_popular=package.is_popular
        )

        await db_package.insert()
        return db_package

    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error creating subscription package: {str(e)}")
        raise HTTPException(status_code=500, detail="Internal server error")


async def get_all_subscription_packages(
    is_active: Optional[bool] = None,
    skip: int = 0,
    limit: int = 100
) -> List[SubscriptionPackage]:
    """Get all subscription packages"""
    try:
        query = {}
        if is_active is not None:
            query["is_active"] = is_active

        packages = await SubscriptionPackage.find(query).skip(skip).limit(limit).to_list()
        return packages

    except Exception as e:
        logger.error(f"Error getting subscription packages: {str(e)}")
        raise HTTPException(status_code=500, detail="Internal server error")


async def get_subscription_package_by_id(package_id: str) -> SubscriptionPackage:
    """Get subscription package by ID"""
    try:
        package = await SubscriptionPackage.get(ObjectId(package_id))
        if not package:
            raise HTTPException(status_code=404, detail="Subscription package not found")
        return package

    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error getting subscription package: {str(e)}")
        raise HTTPException(status_code=500, detail="Internal server error")


async def update_subscription_package(
    package_id: str,
    package_update: SubscriptionPackageUpdate
) -> SubscriptionPackage:
    """Update subscription package"""
    try:
        package = await SubscriptionPackage.get(ObjectId(package_id))
        if not package:
            raise HTTPException(status_code=404, detail="Subscription package not found")

        update_data = package_update.dict(exclude_unset=True)
        for field, value in update_data.items():
            setattr(package, field, value)

        await package.save()
        return package

    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error updating subscription package: {str(e)}")
        raise HTTPException(status_code=500, detail="Internal server error")


async def delete_subscription_package(package_id: str) -> bool:
    """Delete subscription package"""
    try:
        package = await SubscriptionPackage.get(ObjectId(package_id))
        if not package:
            raise HTTPException(status_code=404, detail="Subscription package not found")

        # Check if any active subscriptions use this package
        active_subs = await ProviderSubscription.find({
            "package_id": ObjectId(package_id),
            "status": "active"
        }).count()

        if active_subs > 0:
            raise HTTPException(
                status_code=400,
                detail=f"Cannot delete package with {active_subs} active subscriptions"
            )

        await package.delete()
        return True

    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error deleting subscription package: {str(e)}")
        raise HTTPException(status_code=500, detail="Internal server error")


# ============ Provider Subscription CRUD ============

async def create_provider_subscription(subscription: ProviderSubscriptionCreate) -> ProviderSubscription:
    """Create a new subscription for a provider"""
    try:
        # Verify provider exists
        provider = await PremiumServiceProvider.get(ObjectId(subscription.provider_id))
        if not provider:
            raise HTTPException(status_code=404, detail="Provider not found")

        # Verify package exists and is active
        package = await SubscriptionPackage.get(ObjectId(subscription.package_id))
        if not package:
            raise HTTPException(status_code=404, detail="Subscription package not found")
        if not package.is_active:
            raise HTTPException(status_code=400, detail="Subscription package is not active")

        # Check for existing active subscription
        existing = await ProviderSubscription.find_one({
            "provider_id": ObjectId(subscription.provider_id),
            "status": "active"
        })
        if existing:
            raise HTTPException(status_code=400, detail="Provider already has an active subscription")

        # Calculate end date
        start_date = datetime.utcnow()
        end_date = start_date + timedelta(days=package.duration_days)

        db_subscription = ProviderSubscription(
            provider_id=ObjectId(subscription.provider_id),
            package_id=ObjectId(subscription.package_id),
            status="active",
            start_date=start_date,
            end_date=end_date,
            auto_renew=subscription.auto_renew,
            payment_method=subscription.payment_method,
            amount_paid=subscription.amount_paid or package.price,
            custom_commission_rate=subscription.custom_commission_rate,
            custom_provider_share=subscription.custom_provider_share
        )

        await db_subscription.insert()

        # Update provider subscription status
        provider.subscription_status = "active"
        provider.subscription_expiry = end_date
        provider.max_daily_orders = package.max_daily_orders
        provider.priority_level = package.priority_level
        provider.service_radius = package.service_radius_km
        await provider.save()

        return db_subscription

    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error creating provider subscription: {str(e)}")
        raise HTTPException(status_code=500, detail="Internal server error")


async def get_provider_subscriptions(
    provider_id: Optional[str] = None,
    status: Optional[str] = None,
    skip: int = 0,
    limit: int = 100
) -> List[ProviderSubscription]:
    """Get provider subscriptions with optional filtering"""
    try:
        query = {}
        if provider_id:
            query["provider_id"] = ObjectId(provider_id)
        if status:
            query["status"] = status

        subscriptions = await ProviderSubscription.find(query).skip(skip).limit(limit).to_list()
        return subscriptions

    except Exception as e:
        logger.error(f"Error getting provider subscriptions: {str(e)}")
        raise HTTPException(status_code=500, detail="Internal server error")


async def get_provider_active_subscription(provider_id: str) -> Optional[ProviderSubscription]:
    """Get active subscription for a provider"""
    try:
        subscription = await ProviderSubscription.find_one({
            "provider_id": ObjectId(provider_id),
            "status": "active"
        })
        return subscription

    except Exception as e:
        logger.error(f"Error getting provider active subscription: {str(e)}")
        return None


async def cancel_provider_subscription(subscription_id: str) -> ProviderSubscription:
    """Cancel a provider subscription"""
    try:
        subscription = await ProviderSubscription.get(ObjectId(subscription_id))
        if not subscription:
            raise HTTPException(status_code=404, detail="Subscription not found")

        subscription.status = "cancelled"
        subscription.cancelled_at = datetime.utcnow()
        subscription.auto_renew = False
        await subscription.save()

        # Update provider subscription status
        provider = await PremiumServiceProvider.get(subscription.provider_id)
        if provider:
            provider.subscription_status = "cancelled"
            await provider.save()

        return subscription

    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error cancelling subscription: {str(e)}")
        raise HTTPException(status_code=500, detail="Internal server error")


async def renew_provider_subscription(subscription_id: str) -> ProviderSubscription:
    """Renew a provider subscription"""
    try:
        subscription = await ProviderSubscription.get(ObjectId(subscription_id))
        if not subscription:
            raise HTTPException(status_code=404, detail="Subscription not found")

        package = await SubscriptionPackage.get(subscription.package_id)
        if not package:
            raise HTTPException(status_code=404, detail="Subscription package not found")

        # Extend the subscription
        new_start = subscription.end_date if subscription.status == "active" else datetime.utcnow()
        new_end = new_start + timedelta(days=package.duration_days)

        subscription.start_date = new_start
        subscription.end_date = new_end
        subscription.status = "active"
        subscription.orders_this_period = 0
        subscription.revenue_this_period = 0.0
        await subscription.save()

        # Update provider
        provider = await PremiumServiceProvider.get(subscription.provider_id)
        if provider:
            provider.subscription_status = "active"
            provider.subscription_expiry = new_end
            await provider.save()

        return subscription

    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error renewing subscription: {str(e)}")
        raise HTTPException(status_code=500, detail="Internal server error")


# ============ Commission CRUD ============

async def create_commission(commission: CommissionCreate) -> Commission:
    """Create a new commission record for an order"""
    try:
        db_commission = Commission(
            order_id=ObjectId(commission.order_id),
            provider_id=ObjectId(commission.provider_id),
            subscription_id=ObjectId(commission.subscription_id) if commission.subscription_id else None,
            order_amount=commission.order_amount,
            currency=commission.currency,
            commission_rate=commission.commission_rate,
            platform_commission=commission.platform_commission,
            provider_share=commission.provider_share,
            provider_type=commission.provider_type,
            notes=commission.notes
        )

        await db_commission.insert()

        # Update provider's revenue tracking
        provider = await PremiumServiceProvider.get(ObjectId(commission.provider_id))
        if provider:
            provider.total_revenue += commission.provider_share
            provider.total_orders_completed += 1
            await provider.save()

        # Update subscription usage
        if commission.subscription_id:
            subscription = await ProviderSubscription.get(ObjectId(commission.subscription_id))
            if subscription:
                subscription.orders_this_period += 1
                subscription.revenue_this_period += commission.order_amount
                await subscription.save()

        return db_commission

    except Exception as e:
        logger.error(f"Error creating commission: {str(e)}")
        raise HTTPException(status_code=500, detail="Internal server error")


async def calculate_commission(order_amount: float, provider_id: str) -> dict:
    """Calculate commission for an order based on provider's subscription"""
    try:
        # Get provider's active subscription
        subscription = await get_provider_active_subscription(provider_id)

        if subscription:
            # Use custom rates if set, otherwise use package rates
            commission_rate = subscription.custom_commission_rate
            provider_share_rate = subscription.custom_provider_share

            if commission_rate is None or provider_share_rate is None:
                package = await SubscriptionPackage.get(subscription.package_id)
                if package:
                    commission_rate = commission_rate or package.commission_rate
                    provider_share_rate = provider_share_rate or package.provider_share
                else:
                    commission_rate = 0.15
                    provider_share_rate = 0.85
        else:
            # Default rates for providers without subscription
            commission_rate = 0.20  # 20% for non-subscribed providers
            provider_share_rate = 0.80

        platform_commission = order_amount * commission_rate
        provider_share = order_amount * provider_share_rate

        return {
            "order_amount": order_amount,
            "commission_rate": commission_rate,
            "provider_share_rate": provider_share_rate,
            "platform_commission": round(platform_commission, 2),
            "provider_share": round(provider_share, 2),
            "subscription_id": str(subscription.id) if subscription else None
        }

    except Exception as e:
        logger.error(f"Error calculating commission: {str(e)}")
        raise HTTPException(status_code=500, detail="Internal server error")


async def get_commissions(
    provider_id: Optional[str] = None,
    status: Optional[str] = None,
    start_date: Optional[datetime] = None,
    end_date: Optional[datetime] = None,
    skip: int = 0,
    limit: int = 100
) -> List[Commission]:
    """Get commission records with optional filtering"""
    try:
        query = {}
        if provider_id:
            query["provider_id"] = ObjectId(provider_id)
        if status:
            query["status"] = status
        if start_date:
            query["created_at"] = {"$gte": start_date}
        if end_date:
            if "created_at" in query:
                query["created_at"]["$lte"] = end_date
            else:
                query["created_at"] = {"$lte": end_date}

        commissions = await Commission.find(query).skip(skip).limit(limit).to_list()
        return commissions

    except Exception as e:
        logger.error(f"Error getting commissions: {str(e)}")
        raise HTTPException(status_code=500, detail="Internal server error")


async def get_provider_revenue_summary(provider_id: str) -> dict:
    """Get revenue summary for a provider"""
    try:
        commissions = await Commission.find({"provider_id": ObjectId(provider_id)}).to_list()

        total_orders = len(commissions)
        total_revenue = sum(c.order_amount for c in commissions)
        total_platform_commission = sum(c.platform_commission for c in commissions)
        total_provider_earnings = sum(c.provider_share for c in commissions)
        pending_payout = sum(c.provider_share for c in commissions if c.status == "pending")
        paid_out = sum(c.provider_share for c in commissions if c.status == "paid")

        return {
            "provider_id": provider_id,
            "total_orders": total_orders,
            "total_revenue": round(total_revenue, 2),
            "total_platform_commission": round(total_platform_commission, 2),
            "total_provider_earnings": round(total_provider_earnings, 2),
            "pending_payout": round(pending_payout, 2),
            "paid_out": round(paid_out, 2),
            "currency": "ETB"
        }

    except Exception as e:
        logger.error(f"Error getting provider revenue summary: {str(e)}")
        raise HTTPException(status_code=500, detail="Internal server error")


# ============ Payout CRUD ============

async def create_payout(payout: PayoutCreate) -> ProviderPayout:
    """Create a payout for a provider"""
    try:
        db_payout = ProviderPayout(
            provider_id=ObjectId(payout.provider_id),
            provider_type=payout.provider_type,
            amount=payout.amount,
            currency=payout.currency,
            period_start=payout.period_start,
            period_end=payout.period_end,
            orders_count=len(payout.commission_ids),
            commission_ids=[ObjectId(cid) for cid in payout.commission_ids],
            payment_method=payout.payment_method,
            bank_name=payout.bank_name,
            account_number=payout.account_number,
            account_holder=payout.account_holder,
            notes=payout.notes
        )

        await db_payout.insert()

        # Mark commissions as processing
        for commission_id in payout.commission_ids:
            commission = await Commission.get(ObjectId(commission_id))
            if commission:
                commission.status = "processing"
                await commission.save()

        return db_payout

    except Exception as e:
        logger.error(f"Error creating payout: {str(e)}")
        raise HTTPException(status_code=500, detail="Internal server error")


async def complete_payout(payout_id: str, transaction_reference: str) -> ProviderPayout:
    """Mark a payout as completed"""
    try:
        payout = await ProviderPayout.get(ObjectId(payout_id))
        if not payout:
            raise HTTPException(status_code=404, detail="Payout not found")

        payout.status = "completed"
        payout.transaction_reference = transaction_reference
        payout.completed_at = datetime.utcnow()
        await payout.save()

        # Mark all commissions as paid
        for commission_id in payout.commission_ids:
            commission = await Commission.get(commission_id)
            if commission:
                commission.status = "paid"
                commission.payout_date = datetime.utcnow()
                commission.payout_reference = transaction_reference
                await commission.save()

        return payout

    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error completing payout: {str(e)}")
        raise HTTPException(status_code=500, detail="Internal server error")


async def get_payouts(
    provider_id: Optional[str] = None,
    status: Optional[str] = None,
    skip: int = 0,
    limit: int = 100
) -> List[ProviderPayout]:
    """Get payouts with optional filtering"""
    try:
        query = {}
        if provider_id:
            query["provider_id"] = ObjectId(provider_id)
        if status:
            query["status"] = status

        payouts = await ProviderPayout.find(query).skip(skip).limit(limit).to_list()
        return payouts

    except Exception as e:
        logger.error(f"Error getting payouts: {str(e)}")
        raise HTTPException(status_code=500, detail="Internal server error")


async def get_platform_revenue_summary(
    start_date: Optional[datetime] = None,
    end_date: Optional[datetime] = None
) -> dict:
    """Get platform-wide revenue summary"""
    try:
        query = {}
        if start_date:
            query["created_at"] = {"$gte": start_date}
        if end_date:
            if "created_at" in query:
                query["created_at"]["$lte"] = end_date
            else:
                query["created_at"] = {"$lte": end_date}

        commissions = await Commission.find(query).to_list()

        total_orders = len(commissions)
        total_order_value = sum(c.order_amount for c in commissions)
        total_platform_commission = sum(c.platform_commission for c in commissions)
        total_provider_payouts = sum(c.provider_share for c in commissions if c.status == "paid")
        pending_payouts = sum(c.provider_share for c in commissions if c.status == "pending")

        return {
            "total_orders": total_orders,
            "total_order_value": round(total_order_value, 2),
            "total_platform_commission": round(total_platform_commission, 2),
            "total_provider_payouts": round(total_provider_payouts, 2),
            "pending_payouts": round(pending_payouts, 2),
            "currency": "ETB",
            "period_start": start_date,
            "period_end": end_date
        }

    except Exception as e:
        logger.error(f"Error getting platform revenue summary: {str(e)}")
        raise HTTPException(status_code=500, detail="Internal server error")


# ============ Utility Functions ============

async def check_expired_subscriptions():
    """Check and update expired subscriptions - to be called periodically"""
    try:
        now = datetime.utcnow()
        expired = await ProviderSubscription.find({
            "status": "active",
            "end_date": {"$lt": now}
        }).to_list()

        for subscription in expired:
            subscription.status = "expired"
            await subscription.save()

            # Update provider
            provider = await PremiumServiceProvider.get(subscription.provider_id)
            if provider:
                provider.subscription_status = "expired"
                await provider.save()

        return len(expired)

    except Exception as e:
        logger.error(f"Error checking expired subscriptions: {str(e)}")
        return 0
