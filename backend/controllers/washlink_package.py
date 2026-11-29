# controllers/washlink_package.py
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from datetime import datetime
from beanie import Document, PydanticObjectId
from typing import Optional, List
from enum import Enum

# =============================
# 1. ENUM: Booking Type (Personal or Company)
# =============================
class BookingType(str, Enum):
    personal = "personal"
    company = "company"


# =============================
# 2. MODEL: WashLink Package (with booking type)
# =============================
class WashLinkPackage(Document):
    phone: str
    email: Optional[str] = None
    full_name: Optional[str] = None
    company_name: Optional[str] = None  # Only for company bookings

    service_id: str
    service_name: str
    scheduled_date: datetime
    booking_type: BookingType = BookingType.personal  # Default: personal
    status: str = "pending"  # pending, confirmed, in_progress, completed, cancelled
    location: str
    notes: Optional[str] = None
    created_at: datetime = datetime.utcnow()

    class Settings:
        name = "washlink_packages"  # ← MongoDB collection name

    class Config:
        json_schema_extra = {
            "example": {
                "phone": "+251911234567",
                "email": "info@company.com",
                "full_name": "Kaleb Eyasu",
                "company_name": "Ethio Cleaners LLC",
                "service_id": "corporate_cleaning_001",
                "service_name": "Office Cleaning",
                "scheduled_date": "2025-04-05T08:00:00Z",
                "booking_type": "company",
                "status": "pending",
                "location": "Bole, Addis Ababa",
                "notes": "Access via main reception"
            }
        }


# =============================
# 3. SCHEMAS: Pydantic Models for API
# =============================
class WashLinkPackageCreate(BaseModel):
    phone: str
    email: Optional[str] = None
    full_name: Optional[str] = None
    company_name: Optional[str] = None
    service_id: str
    service_name: str
    scheduled_date: datetime
    booking_type: BookingType = BookingType.personal
    location: str
    notes: Optional[str] = None

    class Config:
        json_schema_extra = {
            "example": {
                "phone": "+251911234567",
                "email": "user@example.com",
                "full_name": "Kaleb Eyasu",
                "company_name": "Green Shine Services",
                "service_id": "laundry_pro",
                "service_name": "Laundry",
                "scheduled_date": "2025-04-06T10:00:00Z",
                "booking_type": "company",
                "location": "Cotton House",
                "notes": "Call before entry"
            }
        }


class WashLinkPackageResponse(BaseModel):
    id: PydanticObjectId
    phone: str
    email: Optional[str] = None
    full_name: Optional[str] = None
    company_name: Optional[str] = None
    service_id: str
    service_name: str
    scheduled_date: datetime
    booking_type: BookingType
    status: str
    location: str
    notes: Optional[str] = None
    created_at: datetime


# =============================
# 4. CONTROLLER: Business Logic
# =============================
class WashLinkPackageController:
    @staticmethod
    async def create_package(data: WashLinkPackageCreate) -> WashLinkPackage:
        package = WashLinkPackage(**data.dict())
        return await package.insert()

    @staticmethod
    async def get_package_by_id(package_id: str) -> Optional[WashLinkPackage]:
        return await WashLinkPackage.get(package_id)

    @staticmethod
    async def get_packages_by_phone(phone: str) -> List[WashLinkPackage]:
        return await WashLinkPackage.find(WashLinkPackage.phone == phone).to_list()

    @staticmethod
    async def get_packages_by_type(booking_type: BookingType) -> List[WashLinkPackage]:
        return await WashLinkPackage.find(WashLinkPackage.booking_type == booking_type).to_list()

    @staticmethod
    async def update_package_status(package_id: str, status: str) -> Optional[WashLinkPackage]:
        valid_statuses = ["pending", "confirmed", "in_progress", "completed", "cancelled"]
        if status not in valid_statuses:
            raise HTTPException(status_code=400, detail="Invalid status value.")

        package = await WashLinkPackage.get(package_id)
        if not package:
            raise HTTPException(status_code=404, detail="Package not found.")

        package.status = status
        await package.save()
        return package

    @staticmethod
    async def list_all_packages() -> List[WashLinkPackage]:
        return await WashLinkPackage.find_all().to_list()


# =============================
# 5. ROUTES: FastAPI Endpoints
# =============================
router = APIRouter(prefix="/api/v1/packages", tags=["WashLink Packages"])

@router.post("/", response_model=WashLinkPackageResponse, status_code=201)
async def create_washlink_package(data: WashLinkPackageCreate):
    """Book a WashLink service (personal or company)."""
    package = await WashLinkPackageController.create_package(data)
    return package


@router.get("/{package_id}", response_model=WashLinkPackageResponse)
async def get_washlink_package(package_id: str):
    """Get a specific package by ID."""
    package = await WashLinkPackageController.get_package_by_id(package_id)
    if not package:
        raise HTTPException(status_code=404, detail="Package not found")
    return package


@router.get("/phone/{phone}", response_model=List[WashLinkPackageResponse])
async def get_packages_by_phone(phone: str):
    """Get all packages booked with a phone number."""
    packages = await WashLinkPackageController.get_packages_by_phone(phone)
    if not packages:
        raise HTTPException(status_code=404, detail="No packages found for this phone")
    return packages


@router.get("/type/{booking_type}", response_model=List[WashLinkPackageResponse])
async def get_packages_by_type(booking_type: BookingType):
    """Get all packages of a specific type: 'personal' or 'company'."""
    packages = await WashLinkPackageController.get_packages_by_type(booking_type)
    return packages


@router.patch("/{package_id}/status")
async def update_package_status(package_id: str, status: str):
    """Update package status (admin/internal use)."""
    await WashLinkPackageController.update_package_status(package_id, status)
    return {"message": f"Package status updated to '{status}'"}


@router.get("/", response_model=List[WashLinkPackageResponse])
async def list_all_packages():
    """List all packages (admin use)."""
    return await WashLinkPackageController.list_all_packages()