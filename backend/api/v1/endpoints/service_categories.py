import logging
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query, Form
from api.deps import get_admin_user, get_manager_user
from models.mongo_models import User, ServiceCategory, ServiceSubcategory
from schemas.service_category import (
    ServiceCategoryCreate,
    ServiceCategoryUpdate,
    ServiceCategoryResponse,
    ServiceCategoryPublicResponse,
    ServiceSubcategoryCreate,
    ServiceSubcategoryUpdate,
    ServiceSubcategoryResponse,
    ServiceSubcategoryFullResponse,
)
from bson import ObjectId
from datetime import datetime

router = APIRouter()
logger = logging.getLogger("service_categories_logger")
logging.basicConfig(level=logging.INFO)


# ============ Public Endpoints ============

@router.get("/public", response_model=List[ServiceCategoryPublicResponse])
async def get_public_categories():
    """
    Get all active service categories with their subcategories.
    Public endpoint - no authentication required.
    Used by mobile app to display category selection.
    """
    try:
        # Get all active categories, sorted by display_order
        categories = await ServiceCategory.find(
            ServiceCategory.is_active == True
        ).sort("+display_order").to_list()
        
        result = []
        for category in categories:
            # Get subcategories for this category
            subcategories = await ServiceSubcategory.find(
                ServiceSubcategory.category_id == category.id,
                ServiceSubcategory.is_active == True
            ).sort("+display_order").to_list()
            
            # Build response
            cat_response = {
                "id": str(category.id),
                "name": category.name,
                "name_am": category.name_am,
                "description": category.description,
                "description_am": category.description_am,
                "icon": category.icon,
                "color": category.color,
                "subcategories": [
                    {
                        "id": str(sub.id),
                        "name": sub.name,
                        "name_am": sub.name_am,
                        "description": sub.description,
                        "description_am": sub.description_am,
                        "icon": sub.icon,
                        "display_order": sub.display_order,
                        "is_active": sub.is_active,
                    }
                    for sub in subcategories
                ]
            }
            result.append(cat_response)
        
        logger.info(f"Returning {len(result)} public categories")
        return result
    except Exception as e:
        logger.error(f"Error fetching public categories: {e}")
        raise HTTPException(status_code=500, detail=str(e))


# ============ Category Admin Endpoints ============

@router.get("", response_model=List[ServiceCategoryResponse])
async def get_all_categories(
    current_user: User = Depends(get_manager_user),
    is_active: Optional[bool] = Query(None, description="Filter by active status"),
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=1000)
):
    """
    Get all service categories with optional filtering.
    Requires manager or admin permissions.
    """
    try:
        query = {}
        if is_active is not None:
            query["is_active"] = is_active
        
        categories = await ServiceCategory.find(query).sort("+display_order").skip(skip).limit(limit).to_list()
        
        result = []
        for category in categories:
            subcategories = await ServiceSubcategory.find(
                ServiceSubcategory.category_id == category.id
            ).sort("+display_order").to_list()
            
            cat_response = {
                "id": str(category.id),
                "name": category.name,
                "name_am": category.name_am,
                "description": category.description,
                "description_am": category.description_am,
                "icon": category.icon,
                "color": category.color,
                "display_order": category.display_order,
                "is_active": category.is_active,
                "created_at": category.created_at,
                "updated_at": category.updated_at,
                "subcategories": [
                    {
                        "id": str(sub.id),
                        "name": sub.name,
                        "name_am": sub.name_am,
                        "description": sub.description,
                        "description_am": sub.description_am,
                        "icon": sub.icon,
                        "display_order": sub.display_order,
                        "is_active": sub.is_active,
                    }
                    for sub in subcategories
                ]
            }
            result.append(cat_response)
        
        return result
    except Exception as e:
        logger.error(f"Error fetching categories: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/{category_id}", response_model=ServiceCategoryResponse)
async def get_category_by_id(
    category_id: str,
    current_user: User = Depends(get_manager_user)
):
    """Get a specific service category by ID."""
    try:
        category = await ServiceCategory.get(ObjectId(category_id))
        if not category:
            raise HTTPException(status_code=404, detail="Category not found")
        
        subcategories = await ServiceSubcategory.find(
            ServiceSubcategory.category_id == category.id
        ).sort("+display_order").to_list()
        
        return {
            "id": str(category.id),
            "name": category.name,
            "name_am": category.name_am,
            "description": category.description,
            "description_am": category.description_am,
            "icon": category.icon,
            "color": category.color,
            "display_order": category.display_order,
            "is_active": category.is_active,
            "created_at": category.created_at,
            "updated_at": category.updated_at,
            "subcategories": [
                {
                    "id": str(sub.id),
                    "name": sub.name,
                    "name_am": sub.name_am,
                    "description": sub.description,
                    "description_am": sub.description_am,
                    "icon": sub.icon,
                    "display_order": sub.display_order,
                    "is_active": sub.is_active,
                }
                for sub in subcategories
            ]
        }
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error fetching category {category_id}: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@router.post("", response_model=ServiceCategoryResponse)
async def create_category(
    name: str = Form(...),
    name_am: Optional[str] = Form(None),
    description: Optional[str] = Form(None),
    description_am: Optional[str] = Form(None),
    icon: str = Form("sparkles"),
    color: str = Form("#10B981"),
    display_order: int = Form(0),
    is_active: bool = Form(True),
    current_user: User = Depends(get_admin_user)
):
    """Create a new service category. Requires admin permissions."""
    try:
        # Check for duplicate name
        existing = await ServiceCategory.find_one(ServiceCategory.name == name)
        if existing:
            raise HTTPException(status_code=400, detail="Category with this name already exists")
        
        category = ServiceCategory(
            name=name,
            name_am=name_am,
            description=description,
            description_am=description_am,
            icon=icon,
            color=color,
            display_order=display_order,
            is_active=is_active,
        )
        await category.insert()
        
        logger.info(f"Created category: {name}")
        
        return {
            "id": str(category.id),
            "name": category.name,
            "name_am": category.name_am,
            "description": category.description,
            "description_am": category.description_am,
            "icon": category.icon,
            "color": category.color,
            "display_order": category.display_order,
            "is_active": category.is_active,
            "created_at": category.created_at,
            "updated_at": category.updated_at,
            "subcategories": []
        }
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error creating category: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@router.put("/{category_id}", response_model=ServiceCategoryResponse)
async def update_category(
    category_id: str,
    name: Optional[str] = Form(None),
    name_am: Optional[str] = Form(None),
    description: Optional[str] = Form(None),
    description_am: Optional[str] = Form(None),
    icon: Optional[str] = Form(None),
    color: Optional[str] = Form(None),
    display_order: Optional[int] = Form(None),
    is_active: Optional[bool] = Form(None),
    current_user: User = Depends(get_admin_user)
):
    """Update a service category. Requires admin permissions."""
    try:
        category = await ServiceCategory.get(ObjectId(category_id))
        if not category:
            raise HTTPException(status_code=404, detail="Category not found")
        
        # Update fields if provided
        if name is not None:
            category.name = name
        if name_am is not None:
            category.name_am = name_am
        if description is not None:
            category.description = description
        if description_am is not None:
            category.description_am = description_am
        if icon is not None:
            category.icon = icon
        if color is not None:
            category.color = color
        if display_order is not None:
            category.display_order = display_order
        if is_active is not None:
            category.is_active = is_active
        
        await category.save()
        
        subcategories = await ServiceSubcategory.find(
            ServiceSubcategory.category_id == category.id
        ).sort("+display_order").to_list()
        
        logger.info(f"Updated category: {category_id}")
        
        return {
            "id": str(category.id),
            "name": category.name,
            "name_am": category.name_am,
            "description": category.description,
            "description_am": category.description_am,
            "icon": category.icon,
            "color": category.color,
            "display_order": category.display_order,
            "is_active": category.is_active,
            "created_at": category.created_at,
            "updated_at": category.updated_at,
            "subcategories": [
                {
                    "id": str(sub.id),
                    "name": sub.name,
                    "name_am": sub.name_am,
                    "description": sub.description,
                    "description_am": sub.description_am,
                    "icon": sub.icon,
                    "display_order": sub.display_order,
                    "is_active": sub.is_active,
                }
                for sub in subcategories
            ]
        }
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error updating category {category_id}: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@router.delete("/{category_id}")
async def delete_category(
    category_id: str,
    current_user: User = Depends(get_admin_user)
):
    """Delete a service category and its subcategories. Requires admin permissions."""
    try:
        category = await ServiceCategory.get(ObjectId(category_id))
        if not category:
            raise HTTPException(status_code=404, detail="Category not found")
        
        # Delete all subcategories first
        await ServiceSubcategory.find(
            ServiceSubcategory.category_id == category.id
        ).delete()
        
        # Delete the category
        await category.delete()
        
        logger.info(f"Deleted category: {category_id}")
        
        return {"message": "Category deleted successfully"}
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error deleting category {category_id}: {e}")
        raise HTTPException(status_code=500, detail=str(e))


# ============ Subcategory Admin Endpoints ============

@router.get("/subcategories/all", response_model=List[ServiceSubcategoryFullResponse])
async def get_all_subcategories(
    current_user: User = Depends(get_manager_user),
    category_id: Optional[str] = Query(None, description="Filter by category"),
    is_active: Optional[bool] = Query(None, description="Filter by active status"),
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=1000)
):
    """Get all service subcategories with optional filtering."""
    try:
        query = {}
        if category_id:
            query["category_id"] = ObjectId(category_id)
        if is_active is not None:
            query["is_active"] = is_active
        
        subcategories = await ServiceSubcategory.find(query).sort("+display_order").skip(skip).limit(limit).to_list()
        
        return [
            {
                "id": str(sub.id),
                "name": sub.name,
                "name_am": sub.name_am,
                "description": sub.description,
                "description_am": sub.description_am,
                "category_id": str(sub.category_id),
                "icon": sub.icon,
                "display_order": sub.display_order,
                "is_active": sub.is_active,
                "created_at": sub.created_at,
                "updated_at": sub.updated_at,
            }
            for sub in subcategories
        ]
    except Exception as e:
        logger.error(f"Error fetching subcategories: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/subcategories", response_model=ServiceSubcategoryFullResponse)
async def create_subcategory(
    name: str = Form(...),
    name_am: Optional[str] = Form(None),
    description: Optional[str] = Form(None),
    description_am: Optional[str] = Form(None),
    category_id: str = Form(...),
    icon: Optional[str] = Form(None),
    display_order: int = Form(0),
    is_active: bool = Form(True),
    current_user: User = Depends(get_admin_user)
):
    """Create a new service subcategory. Requires admin permissions."""
    try:
        # Verify category exists
        category = await ServiceCategory.get(ObjectId(category_id))
        if not category:
            raise HTTPException(status_code=404, detail="Parent category not found")
        
        subcategory = ServiceSubcategory(
            name=name,
            name_am=name_am,
            description=description,
            description_am=description_am,
            category_id=ObjectId(category_id),
            icon=icon,
            display_order=display_order,
            is_active=is_active,
        )
        await subcategory.insert()
        
        logger.info(f"Created subcategory: {name} under category {category_id}")
        
        return {
            "id": str(subcategory.id),
            "name": subcategory.name,
            "name_am": subcategory.name_am,
            "description": subcategory.description,
            "description_am": subcategory.description_am,
            "category_id": str(subcategory.category_id),
            "icon": subcategory.icon,
            "display_order": subcategory.display_order,
            "is_active": subcategory.is_active,
            "created_at": subcategory.created_at,
            "updated_at": subcategory.updated_at,
        }
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error creating subcategory: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@router.put("/subcategories/{subcategory_id}", response_model=ServiceSubcategoryFullResponse)
async def update_subcategory(
    subcategory_id: str,
    name: Optional[str] = Form(None),
    name_am: Optional[str] = Form(None),
    description: Optional[str] = Form(None),
    description_am: Optional[str] = Form(None),
    category_id: Optional[str] = Form(None),
    icon: Optional[str] = Form(None),
    display_order: Optional[int] = Form(None),
    is_active: Optional[bool] = Form(None),
    current_user: User = Depends(get_admin_user)
):
    """Update a service subcategory. Requires admin permissions."""
    try:
        subcategory = await ServiceSubcategory.get(ObjectId(subcategory_id))
        if not subcategory:
            raise HTTPException(status_code=404, detail="Subcategory not found")
        
        if name is not None:
            subcategory.name = name
        if name_am is not None:
            subcategory.name_am = name_am
        if description is not None:
            subcategory.description = description
        if description_am is not None:
            subcategory.description_am = description_am
        if category_id is not None:
            # Verify new category exists
            category = await ServiceCategory.get(ObjectId(category_id))
            if not category:
                raise HTTPException(status_code=404, detail="Parent category not found")
            subcategory.category_id = ObjectId(category_id)
        if icon is not None:
            subcategory.icon = icon
        if display_order is not None:
            subcategory.display_order = display_order
        if is_active is not None:
            subcategory.is_active = is_active
        
        await subcategory.save()
        
        logger.info(f"Updated subcategory: {subcategory_id}")
        
        return {
            "id": str(subcategory.id),
            "name": subcategory.name,
            "name_am": subcategory.name_am,
            "description": subcategory.description,
            "description_am": subcategory.description_am,
            "category_id": str(subcategory.category_id),
            "icon": subcategory.icon,
            "display_order": subcategory.display_order,
            "is_active": subcategory.is_active,
            "created_at": subcategory.created_at,
            "updated_at": subcategory.updated_at,
        }
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error updating subcategory {subcategory_id}: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@router.delete("/subcategories/{subcategory_id}")
async def delete_subcategory(
    subcategory_id: str,
    current_user: User = Depends(get_admin_user)
):
    """Delete a service subcategory. Requires admin permissions."""
    try:
        subcategory = await ServiceSubcategory.get(ObjectId(subcategory_id))
        if not subcategory:
            raise HTTPException(status_code=404, detail="Subcategory not found")
        
        await subcategory.delete()
        
        logger.info(f"Deleted subcategory: {subcategory_id}")
        
        return {"message": "Subcategory deleted successfully"}
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error deleting subcategory {subcategory_id}: {e}")
        raise HTTPException(status_code=500, detail=str(e))
