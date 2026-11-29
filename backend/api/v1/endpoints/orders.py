from typing import List, Optional
from pydantic import BaseModel, Field 
from fastapi import APIRouter, Depends, HTTPException, Query, Request
from api.deps import get_current_active_user, get_manager_user, get_current_service_provider_fixed, get_current_driver
from schemas.order import OrderCreate, OrderUpdate, OrderResponse, OrderItemResponse, OrderItemCreate, AdminOrderCreate
from models.mongo_models import User, UserRole, Order, OrderStatus,Driver, ServiceProvider, PydanticObjectId, Item
from crud.mongo_order import order_mongo_crud
from services.order_service import create_order_with_items
from bson import ObjectId
from utils.afromessage import send_sms

from datetime import datetime, timezone
from services.assignment_service import assignment_service
import logging

# Set up logger for this module
logger = logging.getLogger(__name__)

router = APIRouter()

# Test endpoint to check if the router is working
@router.get("/test")
async def test_endpoint():
    logger.info("🧪 Test endpoint called!")
    return {"message": "Test endpoint working"}

# Test endpoint with dependency
@router.get("/test-auth")
async def test_auth_endpoint(current_provider: ServiceProvider = Depends(get_current_service_provider_fixed)):
    logger.info("🧪 Test auth endpoint called!")
    return {"message": "Test auth endpoint working", "provider": current_provider.full_name}

# Test endpoint with dependency using a different approach
@router.get("/test-auth-simple")
async def test_auth_simple_endpoint(request: Request):
    logger.info("🧪 Test auth simple endpoint called!")
    try:
        provider = await get_current_service_provider_fixed(request)
        return {"message": "Test auth simple endpoint working", "provider": provider.full_name}
    except Exception as e:
        logger.error(f"❌ Error in test auth simple endpoint: {e}")
        return {"error": str(e)}

class OrderAssignment(BaseModel):
    provider_id: str = Field(..., description="The ID of the service provider to assign")
    driver_id: str = Field(..., description="The ID of the driver to assign")

@router.post("/", response_model=OrderResponse)
async def create_order(
    order: OrderCreate,
    current_user: User = Depends(get_current_active_user)
):
    """Create a new order with automatic provider assignment"""
    if current_user.role == UserRole.USER:
        order.user_id = str(current_user.id)
    elif not order.user_id:
        order.user_id = str(current_user.id)
    
    # Create the order
    created_order = await create_order_with_items(order)
    
    # Convert to OrderResponse format
    return OrderResponse(
        id=str(created_order.id),
        user_id=str(created_order.user_id),
        driver_id=str(created_order.driver_id) if created_order.driver_id else None,
        provider_id=str(created_order.service_provider_id) if created_order.service_provider_id else None,
        status=created_order.status,
        total_amount=created_order.subtotal,  # Map subtotal to total_amount
        pickup_address=created_order.pickup_address or "",
        delivery_address=created_order.delivery_address or "",
        pickup_lat=created_order.pickup_latitude,
        pickup_lng=created_order.pickup_longitude,
        delivery_lat=created_order.delivery_latitude,
        delivery_lng=created_order.delivery_longitude,
        notes=created_order.note,
        payment_method=created_order.payment_option,
        cash_on_delivery=created_order.cash_on_delivery,
        created_at=created_order.created_at,
        updated_at=created_order.updated_at,
        accepted_at=created_order.accepted_at,
        picked_up_at=None,  # Order model doesn't have this field
        completed_at=created_order.completed_at,
        cancelled_at=None,  # Order model doesn't have this field
        cancellation_reason=None,  # Order model doesn't have this field
        items=[
            OrderItemResponse(
                id=i,  # Use index as ID since OrderItem doesn't have an ID field
                product_id=item.product_id,
                category_id=item.category_id,
                quantity=item.quantity,
                price=item.price,
                service_type=item.service_type or ""
            ) for i, item in enumerate(created_order.items)
        ]
    )

@router.get("/", response_model=List[OrderResponse])
async def get_orders(
    current_user: User = Depends(get_current_active_user),
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=1000)
):
    """Get orders with role-based filtering"""
    if current_user.role == UserRole.USER:
        orders = await order_mongo_crud.get_by_user(str(current_user.id), skip=skip, limit=limit)
    elif current_user.role == UserRole.PREMIUM_PROVIDER:
        orders = await order_mongo_crud.get_by_provider(str(current_user.id), skip=skip, limit=limit)
    else:
        orders = await order_mongo_crud.get_multi(skip=skip, limit=limit)
    
    return [OrderResponse(
        id=str(order.id),
        user_id=str(order.user_id),
        driver_id=str(order.driver_id) if order.driver_id else None,
        provider_id=str(order.service_provider_id) if order.service_provider_id else None,
        status=order.status,
        total_amount=order.subtotal,  # Map subtotal to total_amount
        pickup_address=order.pickup_address or "",
        delivery_address=order.delivery_address or "",
        pickup_lat=order.pickup_latitude,
        pickup_lng=order.pickup_longitude,
        delivery_lat=order.delivery_latitude,
        delivery_lng=order.delivery_longitude,
        notes=order.note,
        payment_method=order.payment_option,
        cash_on_delivery=order.cash_on_delivery,
        created_at=order.created_at,
        updated_at=order.updated_at,
        accepted_at=order.accepted_at,
        picked_up_at=None,  # Order model doesn't have this field
        completed_at=order.completed_at,
        cancelled_at=None,  # Order model doesn't have this field
        cancellation_reason=None,  # Order model doesn't have this field
        items=[
            OrderItemResponse(
                id=i,  # Use index as ID since OrderItem doesn't have an ID field
                product_id=item.product_id,
                category_id=item.category_id,
                quantity=item.quantity,
                price=item.price,
                service_type=item.service_type or ""
            ) for i, item in enumerate(order.items)
        ]
    ) for order in orders]
# ==============================================================================
# CORRECTED and PERFECTED `assign_order` function
# ==============================================================================
# Make sure these are imported at the top of your file:


# Replace your existing assign_order function with this:
@router.put("/{order_id}/assign", response_model=OrderResponse)
async def assign_order(
    order_id: str,
    assignment: OrderAssignment,
    current_user: User = Depends(get_manager_user)
):
    """
    Manually assign an order to a specific provider and driver.
    """
    logger.info(f"🔄 Admin Panel Order Assignment:")
    logger.info(f"   Order ID: {order_id}")
    logger.info(f"   Provider ID: {assignment.provider_id}")
    logger.info(f"   Driver ID: {assignment.driver_id}")
    
    # 1. Fetch the order using the correct Beanie method
    # This converts the string 'order_id' to a PydanticObjectId for the database query.
    order = await Order.get(PydanticObjectId(order_id))
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")

    logger.info(f"   Found order: {order.id}, current provider_id: {order.service_provider_id} (type: {type(order.service_provider_id)})")

    # 2. Validate the order's current status
    if order.status not in [OrderStatus.PENDING, OrderStatus.REJECTED]:
        raise HTTPException(
            status_code=400,
            detail=f"Cannot assign an order with status '{order.status.value}'. Only PENDING or REJECTED orders can be assigned."
        )

    # 3. Validate that the Provider and Driver exist in the database
    provider = await ServiceProvider.get(PydanticObjectId(assignment.provider_id))
    if not provider:
        raise HTTPException(status_code=404, detail=f"Service Provider with ID {assignment.provider_id} not found.")

    driver = await Driver.get(PydanticObjectId(assignment.driver_id))
    if not driver:
        raise HTTPException(status_code=404, detail=f"Driver with ID {assignment.driver_id} not found.")

    logger.info(f"   Provider found: {provider.full_name} (ID: {provider.id}, type: {type(provider.id)})")
    logger.info(f"   Driver found: {driver.full_name} (ID: {driver.id}, type: {type(driver.id)})")

    # 4. Update the order with the new IDs and status
    order.service_provider_id = provider.id  # Store as ObjectId (consistent with model)
    order.driver_id = driver.id  # Store as ObjectId (consistent with model)
    order.status = OrderStatus.ASSIGNED
    order.assigned_at = datetime.now(timezone.utc)
    
    logger.info(f"   Setting provider_id to: {order.service_provider_id} (type: {type(order.service_provider_id)})")
    logger.info(f"   Setting driver_id to: {order.driver_id} (type: {type(order.driver_id)})")
    
    await order.save()
    
    logger.info(f"✅ Order {order.id} assigned successfully!")

    # 5. Send SMS notifications to provider and driver
    try:
        # Fetch user information for the order
        user = await User.get(order.user_id)
        user_name = user.full_name if user else "Customer"
        
        # Format order information for SMS - try to get item names
        items_list = []
        for item in order.items[:5]:  # Limit to first 5 items for SMS
            try:
                item_obj = await Item.get(ObjectId(item.product_id))
                item_name = item_obj.name if item_obj else "Item"
                items_list.append(f"{item.quantity}x {item_name}")
            except:
                items_list.append(f"{item.quantity}x Item")
        items_text = ", ".join(items_list)
        if len(order.items) > 5:
            items_text += f" +{len(order.items) - 5} more"
        
        total_amount = order.price_tag if order.price_tag > 0 else (order.subtotal + order.delivery_charge)
        
        # Format phone numbers
        provider_phone = str(provider.phone_number)
        if not provider_phone.startswith('251'):
            provider_phone = '251' + provider_phone.lstrip('0')
        
        driver_phone = str(driver.phone_number)
        if not driver_phone.startswith('251'):
            driver_phone = '251' + driver_phone.lstrip('0')
        
        # SMS message for Service Provider
        provider_message = (
            f"NEW ORDER ASSIGNED\n"
            f"Order ID: #{order.id}\n"
            f"Customer: {user_name}\n"
            f"Items: {items_text}\n"
            f"Total: ETB {total_amount:.2f}\n"
            f"Pickup: {order.pickup_address or 'N/A'}\n"
            f"Delivery: {order.delivery_address or 'N/A'}\n"
            f"Payment: {order.payment_option or 'Cash on Delivery'}\n"
            f"Status: {order.status.value.upper()}"
        )
        
        # SMS message for Driver
        driver_message = (
            f"NEW ORDER ASSIGNED\n"
            f"Order ID: #{order.id}\n"
            f"Customer: {user_name}\n"
            f"Pickup: {order.pickup_address or 'N/A'}\n"
            f"Delivery: {order.delivery_address or 'N/A'}\n"
            f"Total: ETB {total_amount:.2f}\n"
            f"Provider: {provider.full_name}\n"
            f"Status: {order.status.value.upper()}"
        )
        
        # Send SMS to provider
        provider_sms_sent = send_sms(provider_phone, provider_message)
        if provider_sms_sent:
            logger.info(f"✅ SMS sent to provider {provider.full_name} at {provider_phone}")
        else:
            logger.warning(f"⚠️ Failed to send SMS to provider {provider.full_name} at {provider_phone}")
        
        # Send SMS to driver
        driver_sms_sent = send_sms(driver_phone, driver_message)
        if driver_sms_sent:
            logger.info(f"✅ SMS sent to driver {driver.full_name} at {driver_phone}")
        else:
            logger.warning(f"⚠️ Failed to send SMS to driver {driver.full_name} at {driver_phone}")
            
    except Exception as sms_error:
        # Don't fail the assignment if SMS fails, just log the error
        logger.error(f"❌ Error sending SMS notifications: {str(sms_error)}")

    # 6. Use the helper function to return a consistent response
    return _map_order_to_response(order)
def _map_order_to_response(order: Order) -> OrderResponse:
    """Helper function to consistently map an Order DB model to an OrderResponse schema."""
    return OrderResponse(
        id=str(order.id),
        user_id=str(order.user_id),
        driver_id=str(order.driver_id) if order.driver_id else None,
        provider_id=str(order.service_provider_id) if order.service_provider_id else None,
        status=order.status,
        total_amount=order.subtotal,  # Consistently map subtotal to total_amount
        pickup_address=order.pickup_address or "",
        delivery_address=order.delivery_address or "",
        pickup_lat=order.pickup_latitude,
        pickup_lng=order.pickup_longitude,
        delivery_lat=order.delivery_latitude,
        delivery_lng=order.delivery_longitude,
        notes=order.note,
        payment_method=order.payment_option,
        cash_on_delivery=order.cash_on_delivery,
        created_at=order.created_at,
        updated_at=order.updated_at,
        accepted_at=order.accepted_at,
        picked_up_at=None,  # These fields can be added to your Order model later if needed
        completed_at=order.completed_at,
        cancelled_at=None,
        cancellation_reason=None,
        items=[
            OrderItemResponse(
                id=i,  # Using index as temporary ID
                product_id=item.product_id,
                category_id=item.category_id,
                quantity=item.quantity,
                price=item.price,
                service_type=item.service_type or ""
            ) for i, item in enumerate(order.items)
        ]
    )

@router.get("/my-orders", response_model=List[OrderResponse])
async def get_my_orders(
    current_user: User = Depends(get_current_active_user),
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=1000)
):
    """Get current user's orders"""
    orders = await order_mongo_crud.get_by_user(str(current_user.id), skip=skip, limit=limit)
    return [OrderResponse(
        id=str(order.id),
        user_id=str(order.user_id),
        driver_id=str(order.driver_id) if order.driver_id else None,
        provider_id=str(order.service_provider_id) if order.service_provider_id else None,
        status=order.status,
        total_amount=order.subtotal,  # Map subtotal to total_amount
        pickup_address=order.pickup_address or "",
        delivery_address=order.delivery_address or "",
        pickup_lat=order.pickup_latitude,
        pickup_lng=order.pickup_longitude,
        delivery_lat=order.delivery_latitude,
        delivery_lng=order.delivery_longitude,
        notes=order.note,
        payment_method=order.payment_option,
        cash_on_delivery=order.cash_on_delivery,
        created_at=order.created_at,
        updated_at=order.updated_at,
        accepted_at=order.accepted_at,
        picked_up_at=None,  # Order model doesn't have this field
        completed_at=order.completed_at,
        cancelled_at=None,  # Order model doesn't have this field
        cancellation_reason=None,  # Order model doesn't have this field
        items=[
            OrderItemResponse(
                id=i,  # Use index as ID since OrderItem doesn't have an ID field
                product_id=item.product_id,
                category_id=item.category_id,
                quantity=item.quantity,
                price=item.price,
                service_type=item.service_type or ""
            ) for i, item in enumerate(order.items)
        ]
    ) for order in orders]

# ==============================
# Service Provider Orders Endpoint (MUST come before /{order_id} route)
# ==============================
@router.get("/provider-orders", response_model=List[OrderResponse])
async def get_provider_orders(
    current_provider: ServiceProvider = Depends(get_current_service_provider_fixed),
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=1000)
):
    """
    Get current service provider's orders
    """
    logger.info("=" * 50)
    logger.info("📦 get_provider_orders endpoint called!")
    logger.info("=" * 50)
    logger.info(f"   Provider: {current_provider.full_name} (ID: {current_provider.id})")
    logger.info(f"   Skip: {skip}, Limit: {limit}")
    
    provider_id_str = str(current_provider.id)
    logger.info(f"   Searching for orders with provider_id: {provider_id_str}")
    
    orders = await order_mongo_crud.get_by_provider(
        provider_id_str,
        skip=skip,
        limit=limit
    )
    
    logger.info(f"   Found {len(orders)} orders")
    
    # Debug: Show details of found orders
    for i, order in enumerate(orders):
        logger.info(f"   Order {i+1}: ID={order.id}, provider_id={order.service_provider_id}, status={order.status}")
    
    logger.info("✅ Returning orders successfully")

    return [_map_order_to_response(order) for order in orders]

#updating the status of the order as service provider
@router.put("/provider-orders/{order_id}/status")
async def update_provider_order_status(
    order_id: str,
    status_data: dict,
    current_provider: ServiceProvider = Depends(get_current_service_provider_fixed)
):
    """Update order status (Service Provider only)"""
    logger.info(f"🔄 Updating order status:")
    logger.info(f"   Order ID: {order_id}")
    logger.info(f"   Provider: {current_provider.full_name} (ID: {current_provider.id})")
    logger.info(f"   Status data: {status_data}")
    
    try:
        order = await order_mongo_crud.get(order_id)
        if not order:
            raise HTTPException(status_code=404, detail="Order not found")
        
        # Verify the order belongs to this service provider
        if str(order.service_provider_id) != str(current_provider.id):
            raise HTTPException(status_code=403, detail="Not authorized to update this order")
        
        # Update order status
        new_status = status_data.get("status")
        if new_status:
            # Convert status to uppercase and handle different formats
            status_upper = new_status.upper()
            
            # Map common status formats to actual OrderStatus enum values
            status_mapping = {
                "PICKED_UP": "IN_PROGRESS",  # Map picked_up to in_progress
                "COMPLETED": "COMPLETED", 
                "CANCELLED": "CANCELLED",
                "ASSIGNED": "ASSIGNED",
                "READY_FOR_PICKUP": "READY_FOR_PICKUP",
                "IN_PROGRESS": "IN_PROGRESS",
                "DELIVERED": "DELIVERED"
            }
            
            mapped_status = status_mapping.get(status_upper)
            if mapped_status and hasattr(OrderStatus, mapped_status):
                order.status = getattr(OrderStatus, mapped_status)
                
                # Set appropriate timestamps based on status (using available fields only)
                if mapped_status == "IN_PROGRESS":  # This is for picked_up
                    # Use accepted_at as proxy for picked_up time
                    order.accepted_at = datetime.now(timezone.utc)
                elif mapped_status == "COMPLETED":
                    order.completed_at = datetime.now(timezone.utc)
                elif mapped_status == "CANCELLED":
                    # For cancelled orders, we'll use the note field for cancellation reason
                    if "reason" in status_data:
                        order.note = f"Cancelled: {status_data['reason']}"
                    # No cancelled_at field available, status change is tracked via updated_at
                
                updated_order = await order_mongo_crud.update(order_id, order)
                return {"message": "Order status updated successfully", "order": _map_order_to_response(updated_order)}
            else:
                raise HTTPException(status_code=400, detail=f"Invalid status: {new_status}")
        else:
            raise HTTPException(status_code=400, detail="Status is required")
            
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to update order status: {str(e)}")

#getting my orders as driver
@router.get("/driver-orders", response_model=List[OrderResponse])
async def get_driver_orders(
    current_driver: Driver = Depends(get_current_driver),
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=1000)
):
    """Get current driver's orders"""
    orders = await order_mongo_crud.get_by_driver(str(current_driver.id), skip=skip, limit=limit)
    return [_map_order_to_response(order) for order in orders]

@router.get("/{order_id}", response_model=OrderResponse)
async def get_order(
    order_id: str,
    current_user: User = Depends(get_current_active_user)
):
    """Get order by ID"""
    order = await order_mongo_crud.get(order_id)
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")
    
    if current_user.role == UserRole.USER and str(order.user_id) != str(current_user.id):
        raise HTTPException(status_code=403, detail="Not authorized to view this order")
        
    if current_user.role == UserRole.PREMIUM_PROVIDER and str(order.service_provider_id) != str(current_user.id):
        raise HTTPException(status_code=403, detail="Not authorized to view this order")
    
    return OrderResponse(
        id=str(order.id),
        user_id=str(order.user_id),
        service_provider_id=str(order.service_provider_id) if order.service_provider_id else None,
        driver_id=str(order.driver_id) if order.driver_id else None,
        status=order.status,
        service_type=order.service_type,
        subtotal=order.subtotal,
        delivery=order.delivery,
        delivery_charge=order.delivery_charge,
        pickup_address=order.pickup_address,
        delivery_address=order.delivery_address,
        created_at=order.created_at,
        items=order.items
    )

@router.put("/{order_id}", response_model=OrderResponse)
async def update_order(
    order_id: str,
    order_update: OrderUpdate,
    current_user: User = Depends(get_current_active_user)
):
    """Update order details"""
    order = await order_mongo_crud.get(order_id)
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")
    
    # Only allow users to update their own orders or managers/admins to update any order
    if current_user.role == UserRole.USER and str(order.user_id) != str(current_user.id):
        raise HTTPException(status_code=403, detail="Not authorized to update this order")
    
    updated_order = await order_mongo_crud.update(order_id, order_update)
    if not updated_order:
        raise HTTPException(status_code=400, detail="Failed to update order")
    
    return OrderResponse(
        id=str(updated_order.id),
        user_id=str(updated_order.user_id),
        service_provider_id=str(updated_order.service_provider_id) if updated_order.service_provider_id else None,
        driver_id=str(updated_order.driver_id) if updated_order.driver_id else None,
        status=updated_order.status,
        service_type=updated_order.service_type,
        subtotal=updated_order.subtotal,
        delivery=updated_order.delivery,
        delivery_charge=updated_order.delivery_charge,
        pickup_address=updated_order.pickup_address,
        delivery_address=updated_order.delivery_address,
        created_at=updated_order.created_at,
        items=updated_order.items
    )

@router.put("/{order_id}/status")
async def update_order_status(
    order_id: str,
    status_data: dict,
    current_user: User = Depends(get_manager_user)
):
    """Update order status (Manager/Admin only)"""
    try:
        order = await order_mongo_crud.get(order_id)
        if not order:
            raise HTTPException(status_code=404, detail="Order not found")
        
        new_status = OrderStatus(status_data.get("status"))
        order.status = new_status
        await order.save()
        
        return {
            "message": "Order status updated successfully",
            "order_id": str(order.id),
            "status": order.status
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error updating order status: {str(e)}")
# service provider gets their own order
# helper function to get orders for a specific service provider
def _map_order_to_response(order) -> OrderResponse:
    return OrderResponse(
        id=str(order.id),
        user_id=str(order.user_id),
        driver_id=str(order.driver_id) if order.driver_id else None,
        provider_id=str(order.service_provider_id) if order.service_provider_id else None,
        status=order.status,
        total_amount=order.subtotal,  # Map subtotal to total_amount
        pickup_address=order.pickup_address or "",
        delivery_address=order.delivery_address or "",
        pickup_lat=order.pickup_latitude,
        pickup_lng=order.pickup_longitude,
        delivery_lat=order.delivery_latitude,
        delivery_lng=order.delivery_longitude,
        notes=order.note,
        payment_method=order.payment_option,
        cash_on_delivery=order.cash_on_delivery,
        created_at=order.created_at,
        updated_at=order.updated_at,
        accepted_at=order.accepted_at,
        picked_up_at=getattr(order, "picked_up_at", None),
        completed_at=order.completed_at,
        cancelled_at=getattr(order, "cancelled_at", None),
        cancellation_reason=getattr(order, "cancellation_reason", None),
        items=[
            OrderItemResponse(
                id=i,
                product_id=item.product_id,
                category_id=item.category_id,
                quantity=item.quantity,
                price=item.price,
                service_type=item.service_type or ""
            ) for i, item in enumerate(order.items)
        ]
    )



@router.get("/provider-orders", response_model=List[OrderResponse])
async def get_provider_orders(
    current_provider: ServiceProvider = Depends(get_current_service_provider_fixed),
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=1000)
):
    """
    Get current service provider's orders
    """
    logger.info("=" * 50)
    logger.info("📦 get_provider_orders endpoint called!")
    logger.info("=" * 50)
    logger.info(f"   Provider: {current_provider.full_name} (ID: {current_provider.id})")
    logger.info(f"   Skip: {skip}, Limit: {limit}")
    
    provider_id_str = str(current_provider.id)
    logger.info(f"   Searching for orders with provider_id: {provider_id_str}")
    
    orders = await order_mongo_crud.get_by_provider(
        provider_id_str,
        skip=skip,
        limit=limit
    )
    
    logger.info(f"   Found {len(orders)} orders")
    
    # Debug: Show details of found orders
    for i, order in enumerate(orders):
        logger.info(f"   Order {i+1}: ID={order.id}, provider_id={order.service_provider_id}, status={order.status}")
    
    logger.info("✅ Returning orders successfully")

    return [_map_order_to_response(order) for order in orders]

#updating the status of the order as service provider
@router.put("/provider-orders/{order_id}/status")
async def update_provider_order_status(
    order_id: str,
    status_data: dict,
    current_provider: ServiceProvider = Depends(get_current_service_provider_fixed)
):
    """Update order status (Service Provider only)"""
    logger.info(f"🔄 Updating order status:")
    logger.info(f"   Order ID: {order_id}")
    logger.info(f"   Provider: {current_provider.full_name} (ID: {current_provider.id})")
    logger.info(f"   Status data: {status_data}")
    
    try:
        order = await order_mongo_crud.get(order_id)
        if not order:
            raise HTTPException(status_code=404, detail="Order not found")
        
        if str(order.service_provider_id) != str(current_provider.id):
            raise HTTPException(status_code=403, detail="Not authorized to update this order")
        
        new_status = OrderStatus(status_data.get("status"))
        order.status = new_status
        await order.save()
        
        return {
            "message": "Order status updated successfully",
            "order_id": str(order.id),
            "status": order.status
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error updating order status: {str(e)}")

# ==============================
# Driver Orders Endpoints - MOVED TO DRIVERS ROUTER
# ==============================
# Note: Driver-specific endpoints have been moved to api/v1/endpoints/drivers.py
# to avoid route conflicts and maintain proper separation of concerns.

@router.delete("/{order_id}")
async def delete_order(
    order_id: str,
    current_user: User = Depends(get_current_active_user)
):
    """Delete order"""
    order = await order_mongo_crud.get(order_id) 
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")
    
    # Only allow users to delete their own pending orders or managers/admins to delete any order
    if current_user.role == UserRole.USER:
        if str(order.user_id) != str(current_user.id):
            raise HTTPException(status_code=403, detail="Not authorized to delete this order")
        if order.status != OrderStatus.PENDING:
            raise HTTPException(status_code=400, detail="Can only delete pending orders")
    
    success = await order_mongo_crud.delete(order_id)
    if not success:
        raise HTTPException(status_code=400, detail="Failed to delete order")
    
    return {"message": "Order deleted successfully"}

@router.post("/admin/create", response_model=OrderResponse)
async def create_order_for_customer(
    admin_order: AdminOrderCreate,
    current_user: User = Depends(get_manager_user)
):
    """
    Create an order for a customer who doesn't use the app.
    Admin/Manager can create orders on behalf of customers by providing customer info.
    """
    try:
        # Find or create the customer user
        user = await User.find_one(User.phone_number == admin_order.customer_phone)
        
        if not user:
            # Create new user if doesn't exist
            user = User(
                full_name=admin_order.customer_name,
                phone_number=admin_order.customer_phone,
                email=admin_order.customer_email,
                role=UserRole.USER,
                is_active=True,
                created_at=datetime.utcnow()
            )
            await user.insert()
            logger.info(f"Created new user for admin order: {admin_order.customer_phone}")
        else:
            # Update user info if needed
            if admin_order.customer_name and user.full_name != admin_order.customer_name:
                user.full_name = admin_order.customer_name
            if admin_order.customer_email and user.email != admin_order.customer_email:
                user.email = admin_order.customer_email
            await user.save()
        
        # Calculate order totals and prepare items
        total_subtotal = 0
        order_items = []
        
        for item in admin_order.items:
            # Fetch item data from MongoDB
            try:
                item_data = await Item.get(ObjectId(item.product_id))
            except:
                raise HTTPException(status_code=404, detail=f"Item with ID {item.product_id} not found")
            
            if not item_data:
                raise HTTPException(status_code=404, detail=f"Item with ID {item.product_id} not found")
            
            if not item_data.is_active:
                raise HTTPException(status_code=400, detail=f"Item '{item_data.name}' is not available")
            
            item_subtotal = item_data.price * item.quantity
            total_subtotal += item_subtotal
            
            # Create OrderItemCreate for the order
            # category_id is already provided in the request item
            order_items.append(OrderItemCreate(
                product_id=str(item_data.id),
                category_id=item.category_id,
                quantity=item.quantity,
                price=item_data.price,
                service_type=item.service_type or "Machine Wash"
            ))
        
        # Calculate delivery charge if needed
        delivery_charge = admin_order.delivery_charge if admin_order.delivery_charge else (admin_order.delivery_km * 5 if admin_order.delivery else 0)
        total_amount = total_subtotal + delivery_charge
        
        # Create the order using OrderCreate schema structure
        # Note: total_amount in OrderCreate maps to subtotal in Order model
        order_data = OrderCreate(
            user_id=str(user.id),
            items=order_items,
            total_amount=total_subtotal,  # subtotal without delivery
            pickup_address=admin_order.pickup_address,
            delivery_address=admin_order.delivery_address,
            pickup_lat=admin_order.pickup_lat,
            pickup_lng=admin_order.pickup_lng,
            delivery_lat=admin_order.delivery_lat,
            delivery_lng=admin_order.delivery_lng,
            notes=admin_order.notes,
            payment_method=admin_order.payment_method,
            cash_on_delivery=admin_order.cash_on_delivery
        )
        
        # Create the order using existing service
        created_order = await create_order_with_items(order_data)
        
        # Update order with delivery info if needed
        created_order.delivery = admin_order.delivery
        created_order.delivery_km = admin_order.delivery_km
        created_order.delivery_charge = delivery_charge
        created_order.price_tag = total_amount  # Total including delivery
        created_order.subtotal = total_subtotal  # Subtotal without delivery
        await created_order.save()
        
        # Convert to OrderResponse format
        return _map_order_to_response(created_order)
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error creating admin order: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Failed to create order: {str(e)}")