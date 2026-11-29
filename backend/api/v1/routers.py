from fastapi import APIRouter
from api.v1.endpoints import (
    auth,
    users,
    providers,
    premium_providers,
    subscriptions,
    items,
    orders,
    payments,
    analytics,
    drivers,
    notifications,
    washlink_packages,
    bulk_messages,
    service_categories,
    staff,
    stores,
    financial,
    assets,
    blog,
    meta_public,
)

api_router = APIRouter()

# Service Categories routes (for hierarchical service selection)
api_router.include_router(service_categories.router, prefix="/service-categories", tags=["service-categories"])

# Authentication routes
api_router.include_router(auth.router, prefix="/auth", tags=["auth"])

# User management routes
api_router.include_router(users.router, prefix="/users", tags=["users"])

# Service provider routes (individual providers)
api_router.include_router(providers.router, prefix="/providers", tags=["providers"])

# Premium service provider routes (company providers)
api_router.include_router(premium_providers.router, prefix="/premium-providers", tags=["premium-providers"])

# Subscription & Commission routes
api_router.include_router(subscriptions.router, prefix="/subscriptions", tags=["subscriptions"])

# Items/Services routes
api_router.include_router(items.router, prefix="/items", tags=["items"])

# Order management routes
api_router.include_router(orders.router, prefix="/orders", tags=["orders"])

# Payment routes
api_router.include_router(payments.router, prefix="/payments", tags=["payments"])

# Analytics routes
api_router.include_router(analytics.router, prefix="/analytics", tags=["analytics"])

# Driver management routes
api_router.include_router(drivers.router, prefix="/drivers", tags=["drivers"])

# Notification routes
api_router.include_router(notifications.router, prefix="/notifications", tags=["notifications"])

# Package routes
api_router.include_router(washlink_packages.router, prefix="/washlink-packages", tags=["washlink-packages"])

# Bulk messaging routes
api_router.include_router(bulk_messages.router, prefix="/bulk-messages", tags=["bulk-messages"])

# Staff management routes
api_router.include_router(staff.router, prefix="/staff", tags=["staff"])

# Store management routes
api_router.include_router(stores.router, prefix="/stores", tags=["stores"])

# Financial management routes
api_router.include_router(financial.router, prefix="/financial", tags=["financial"])

# Asset management routes
api_router.include_router(assets.router, prefix="/assets", tags=["assets"])

# Blog / news (public + admin)
api_router.include_router(blog.router, prefix="/blog", tags=["blog"])

# Public meta (Telegram URL, etc.)
api_router.include_router(meta_public.router, prefix="/meta", tags=["meta"])