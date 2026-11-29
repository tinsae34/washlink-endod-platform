from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query, Form
from api.deps import get_admin_user, get_manager_user
from models.mongo_models import User, Item
from datetime import datetime
import json
from bson import ObjectId

router = APIRouter(redirect_slashes=False)

# Remove the hardcoded ITEMS_STORAGE - we'll use MongoDB instead

@router.get("/public", response_model=List[dict])
async def get_public_items(
    category: Optional[str] = Query(None, description="Filter by category"),
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=1000)
):
    """Get active items/services for customers (public access)"""
    try:
        # Query MongoDB for active items
        query = {"is_active": True}
        if category:
            query["category"] = category
            
        items = await Item.find(query).skip(skip).limit(limit).to_list()
        
        # Convert to dict format for compatibility
        return [
            {
                "id": str(item.id),
                "name": item.name,
                "description": item.description,
                "price": item.price,
                "currency": item.currency,
                "category": item.category,
                "is_active": item.is_active,
                "estimated_time": item.estimated_time,
                "created_at": item.created_at.isoformat() if item.created_at else None,
                "updated_at": item.updated_at.isoformat() if item.updated_at else None
            }
            for item in items
        ]
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error fetching items: {str(e)}")

@router.get("/", response_model=List[dict])
async def get_all_items(
    current_user: User = Depends(get_manager_user),
    category: Optional[str] = Query(None, description="Filter by category"),
    is_active: Optional[bool] = Query(None, description="Filter by active status"),
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=1000)
):
    """Get all items/services (Manager/Admin only)"""
    try:
        # Build query
        query = {}
        if category:
            query["category"] = category
        if is_active is not None:
            query["is_active"] = is_active
            
        items = await Item.find(query).skip(skip).limit(limit).to_list()
        
        # Convert to dict format for compatibility
        return [
            {
                "id": str(item.id),
                "name": item.name,
                "description": item.description,
                "price": item.price,
                "currency": item.currency,
                "category": item.category,
                "is_active": item.is_active,
                "estimated_time": item.estimated_time,
                "created_at": item.created_at.isoformat() if item.created_at else None,
                "updated_at": item.updated_at.isoformat() if item.updated_at else None
            }
            for item in items
        ]
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error fetching items: {str(e)}")

@router.get("/{item_id}", response_model=dict)
async def get_item_by_id(
    item_id: str,
    current_user: User = Depends(get_manager_user)
):
    """Get item/service by ID"""
    try:
        item = await Item.get(ObjectId(item_id))
        if not item:
            raise HTTPException(status_code=404, detail="Item not found")
        
        return {
            "id": str(item.id),
            "name": item.name,
            "description": item.description,
            "price": item.price,
            "currency": item.currency,
            "category": item.category,
            "is_active": item.is_active,
            "estimated_time": item.estimated_time,
            "created_at": item.created_at.isoformat() if item.created_at else None,
            "updated_at": item.updated_at.isoformat() if item.updated_at else None
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error fetching item: {str(e)}")

@router.post("/", response_model=dict)
async def create_item(
    name: str = Form(...),
    description: str = Form(...),
    price: float = Form(...),
    currency: str = Form("ETB"),
    category: str = Form(...),
    estimated_time: str = Form("24 hours"),
    is_active: bool = Form(True),
    current_user: User = Depends(get_admin_user)
):
    """Create a new item/service (Admin only)"""
    try:
        # Check if item name already exists
        existing_item = await Item.find_one(Item.name == name)
        if existing_item:
            raise HTTPException(status_code=400, detail="Item name already exists")
        
        # Create new item in MongoDB
        new_item = Item(
            name=name,
            description=description,
            price=price,
            currency=currency,
            category=category,
            is_active=is_active,
            estimated_time=estimated_time,
            created_at=datetime.utcnow(),
            updated_at=datetime.utcnow()
        )
        
        await new_item.insert()
        
        return {
            "id": str(new_item.id),
            "name": new_item.name,
            "description": new_item.description,
            "price": new_item.price,
            "currency": new_item.currency,
            "category": new_item.category,
            "is_active": new_item.is_active,
            "estimated_time": new_item.estimated_time,
            "created_at": new_item.created_at.isoformat() if new_item.created_at else None,
            "updated_at": new_item.updated_at.isoformat() if new_item.updated_at else None,
            "message": "Item created successfully"
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error creating item: {str(e)}")

@router.put("/{item_id}", response_model=dict)
async def update_item(
    item_id: str,
    name: Optional[str] = Form(None),
    description: Optional[str] = Form(None),
    price: Optional[float] = Form(None),
    currency: Optional[str] = Form(None),
    category: Optional[str] = Form(None),
    estimated_time: Optional[str] = Form(None),
    is_active: Optional[bool] = Form(None),
    current_user: User = Depends(get_admin_user)
):
    """Update item/service (Admin only)"""
    try:
        item = await Item.get(ObjectId(item_id))
        if not item:
            raise HTTPException(status_code=404, detail="Item not found")
        
        # Check if new name already exists (if being updated)
        if name and name.lower() != item.name.lower():
            existing_item = await Item.find_one(Item.name == name)
            if existing_item:
                raise HTTPException(status_code=400, detail="Item name already exists")
        
        # Update fields
        if name is not None:
            item.name = name
        if description is not None:
            item.description = description
        if price is not None:
            item.price = price
        if currency is not None:
            item.currency = currency
        if category is not None:
            item.category = category
        if estimated_time is not None:
            item.estimated_time = estimated_time
        if is_active is not None:
            item.is_active = is_active
        
        item.updated_at = datetime.utcnow()
        await item.save()
        
        return {
            "id": str(item.id),
            "name": item.name,
            "description": item.description,
            "price": item.price,
            "currency": item.currency,
            "category": item.category,
            "is_active": item.is_active,
            "estimated_time": item.estimated_time,
            "created_at": item.created_at.isoformat() if item.created_at else None,
            "updated_at": item.updated_at.isoformat() if item.updated_at else None,
            "message": "Item updated successfully"
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error updating item: {str(e)}")

@router.delete("/{item_id}")
async def delete_item(
    item_id: str,
    current_user: User = Depends(get_admin_user)
):
    """Delete item/service (Admin only)"""
    try:
        item = await Item.get(ObjectId(item_id))
        if not item:
            raise HTTPException(status_code=404, detail="Item not found")
        
        await item.delete()
        
        return {
            "message": "Item deleted successfully",
            "deleted_item": {
                "id": str(item.id),
                "name": item.name
            }
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error deleting item: {str(e)}")

@router.put("/{item_id}/toggle-status", response_model=dict)
async def toggle_item_status(
    item_id: str,
    current_user: User = Depends(get_admin_user)
):
    """Toggle item active status (Admin only)"""
    try:
        item = await Item.get(ObjectId(item_id))
        if not item:
            raise HTTPException(status_code=404, detail="Item not found")
        
        item.is_active = not item.is_active
        item.updated_at = datetime.utcnow()
        await item.save()
        
        return {
            "id": str(item.id),
            "name": item.name,
            "is_active": item.is_active,
            "message": f"Item {'activated' if item.is_active else 'deactivated'} successfully"
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error toggling item status: {str(e)}")

@router.get("/category/{category}", response_model=List[dict])
async def get_items_by_category(
    category: str,
    current_user: User = Depends(get_manager_user),
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=1000),
    active_only: bool = Query(True, description="Show only active items")
):
    """Get items by category (Manager/Admin only)"""
    try:
        query = {"category": category}
        if active_only:
            query["is_active"] = True
            
        items = await Item.find(query).skip(skip).limit(limit).to_list()
        
        if not items:
            raise HTTPException(status_code=404, detail=f"No items found in category: {category}")
        
        return [
            {
                "id": str(item.id),
                "name": item.name,
                "description": item.description,
                "price": item.price,
                "currency": item.currency,
                "category": item.category,
                "is_active": item.is_active,
                "estimated_time": item.estimated_time,
                "created_at": item.created_at.isoformat() if item.created_at else None,
                "updated_at": item.updated_at.isoformat() if item.updated_at else None
            }
            for item in items
        ]
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Error fetching items by category: {str(e)}") 
