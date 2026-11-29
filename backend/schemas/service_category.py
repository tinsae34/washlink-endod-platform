from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import datetime


# --- Service Category Schemas ---

class ServiceCategoryCreate(BaseModel):
    """Schema for creating a new service category"""
    name: str = Field(..., min_length=2, max_length=100)
    name_am: Optional[str] = None
    description: Optional[str] = None
    description_am: Optional[str] = None
    icon: str = "sparkles"
    color: str = "#10B981"
    display_order: int = 0
    is_active: bool = True


class ServiceCategoryUpdate(BaseModel):
    """Schema for updating a service category"""
    name: Optional[str] = None
    name_am: Optional[str] = None
    description: Optional[str] = None
    description_am: Optional[str] = None
    icon: Optional[str] = None
    color: Optional[str] = None
    display_order: Optional[int] = None
    is_active: Optional[bool] = None


class ServiceSubcategoryResponse(BaseModel):
    """Response schema for subcategory (nested in category)"""
    id: str
    name: str
    name_am: Optional[str] = None
    description: Optional[str] = None
    description_am: Optional[str] = None
    icon: Optional[str] = None
    display_order: int = 0
    is_active: bool = True

    class Config:
        from_attributes = True


class ServiceCategoryResponse(BaseModel):
    """Response schema for service category"""
    id: str
    name: str
    name_am: Optional[str] = None
    description: Optional[str] = None
    description_am: Optional[str] = None
    icon: str
    color: str
    display_order: int
    is_active: bool
    subcategories: List[ServiceSubcategoryResponse] = []
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


class ServiceCategoryPublicResponse(BaseModel):
    """Simplified response for public/mobile app"""
    id: str
    name: str
    name_am: Optional[str] = None
    description: Optional[str] = None
    description_am: Optional[str] = None
    icon: str
    color: str
    subcategories: List[ServiceSubcategoryResponse] = []

    class Config:
        from_attributes = True


# --- Service Subcategory Schemas ---

class ServiceSubcategoryCreate(BaseModel):
    """Schema for creating a new service subcategory"""
    name: str = Field(..., min_length=2, max_length=100)
    name_am: Optional[str] = None
    description: Optional[str] = None
    description_am: Optional[str] = None
    category_id: str  # ObjectId as string
    icon: Optional[str] = None
    display_order: int = 0
    is_active: bool = True


class ServiceSubcategoryUpdate(BaseModel):
    """Schema for updating a service subcategory"""
    name: Optional[str] = None
    name_am: Optional[str] = None
    description: Optional[str] = None
    description_am: Optional[str] = None
    category_id: Optional[str] = None
    icon: Optional[str] = None
    display_order: Optional[int] = None
    is_active: Optional[bool] = None


class ServiceSubcategoryFullResponse(BaseModel):
    """Full response schema for subcategory (standalone)"""
    id: str
    name: str
    name_am: Optional[str] = None
    description: Optional[str] = None
    description_am: Optional[str] = None
    category_id: str
    icon: Optional[str] = None
    display_order: int
    is_active: bool
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True
