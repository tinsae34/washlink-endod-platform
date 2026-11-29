from fastapi import APIRouter, HTTPException, status
from pydantic import BaseModel, ConfigDict, Field
from beanie import Document, PydanticObjectId, before_event, Insert, Replace
from datetime import datetime
from typing import Optional, List
from enum import Enum
import pymongo

# ==========================================================
# 1. ENUMS
# ==========================================================

class BookingType(str, Enum):
    """Defines the type of booking."""
    PERSONAL = "personal"
    COMPANY = "company"

class BookingStatus(str, Enum):
    """Defines the possible statuses for a booking."""
    PENDING = "pending"
    CONFIRMED = "confirmed"
    IN_PROGRESS = "in_progress"
    COMPLETED = "completed"
    CANCELLED = "cancelled"


# ==========================================================
# 2. BEANIE DATABASE MODEL
# ==========================================================

class WashLinkPackage(Document):
    """Represents a booking document in the MongoDB collection."""
    phone: str
    email: Optional[str] = None
    full_name: Optional[str] = None
    company_name: Optional[str] = None
    service_id: str
    service_name: str
    scheduled_date: datetime
    booking_type: BookingType = BookingType.PERSONAL
    status: BookingStatus = BookingStatus.PENDING
    location: str
    notes: Optional[str] = None
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)

    @before_event(Insert, Replace)
    def update_timestamp(self):
        self.updated_at = datetime.utcnow()

    class Settings:
        name = "washlink_packages"
        indexes = [
            "phone",
            "booking_type",
            "status",
            [("phone", pymongo.ASCENDING), ("created_at", pymongo.DESCENDING)],
        ]


# ==========================================================
# 3. PYDANTIC API SCHEMAS
# ==========================================================

class WashLinkPackageCreate(BaseModel):
    """Schema for creating a new booking via the API."""
    phone: str
    email: Optional[str] = None
    full_name: Optional[str] = None
    company_name: Optional[str] = None
    service_id: str
    service_name: str
    scheduled_date: datetime
    booking_type: BookingType = BookingType.PERSONAL
    location: str
    notes: Optional[str] = None

    model_config = ConfigDict(
        json_schema_extra={
            "example": {
                "phone": "+251912345678",
                "email": "contact@abccorp.com",
                "full_name": "Samuel Tadesse",
                "company_name": "ABC Corporation",
                "service_id": "premium_office_clean",
                "service_name": "Premium Office Cleaning",
                "scheduled_date": "2025-09-15T09:00:00Z",
                "booking_type": "company",
                "location": "Kazanchis, ABC Tower, 5th Floor",
                "notes": "Please contact security upon arrival."
            }
        }
    )

class WashLinkPackageStatusUpdate(BaseModel):
    """Schema for updating only the status of a booking."""
    status: BookingStatus

class WashLinkPackageResponse(BaseModel):
    """Schema for returning a booking to the client."""
    id: PydanticObjectId = Field(..., alias="_id")
    phone: str
    email: Optional[str] = None
    full_name: Optional[str] = None
    company_name: Optional[str] = None
    service_id: str
    service_name: str
    scheduled_date: datetime
    booking_type: BookingType
    status: BookingStatus
    location: str
    notes: Optional[str] = None
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(
        populate_by_name=True,
        json_encoders={PydanticObjectId: str}
    )


# ==========================================================
# 4. CRUD LOGIC (CONTROLLER FUNCTIONS)
# ==========================================================

async def create_package(data: WashLinkPackageCreate) -> WashLinkPackage:
    """Creates a package document in the database."""
    package = WashLinkPackage(**data.model_dump())
    return await package.insert()

async def get_package_by_id(package_id: PydanticObjectId) -> Optional[WashLinkPackage]:
    """Retrieves a single package by its ID."""
    return await WashLinkPackage.get(package_id)

async def get_packages_by_phone(phone: str) -> List[WashLinkPackage]:
    """Finds all packages associated with a phone number."""
    return await WashLinkPackage.find(WashLinkPackage.phone == phone).to_list()

async def get_packages_by_type(booking_type: BookingType) -> List[WashLinkPackage]:
    """Finds all packages of a specific booking type."""
    return await WashLinkPackage.find(WashLinkPackage.booking_type == booking_type).to_list()

async def update_package_status(package_id: PydanticObjectId, status: BookingStatus) -> Optional[WashLinkPackage]:
    """Updates the status of a specific package."""
    package = await WashLinkPackage.get(package_id)
    if package:
        package.status = status
        await package.save()
    return package

async def list_all_packages() -> List[WashLinkPackage]:
    """Lists all packages in the collection."""
    return await WashLinkPackage.find_all().to_list()


# ==========================================================
# 5. API ROUTES
# ==========================================================

# FIX: The prefix has been REMOVED from this line.
# The prefix ("/washlink-packages") is correctly defined in your main `api/v1/router.py` file.
router = APIRouter(tags=["WashLink Packages"])
@router.post("/", response_model=WashLinkPackageResponse, status_code=status.HTTP_201_CREATED)
async def create_washlink_package_endpoint(data: WashLinkPackageCreate):
    """Book a WashLink service (personal or company)."""
    return await create_package(data)

@router.get("/", response_model=List[WashLinkPackageResponse])
async def get_all_packages_endpoint():
    """List all packages (admin use)."""
    return await list_all_packages()

@router.get("/{package_id}", response_model=WashLinkPackageResponse)
async def get_washlink_package_by_id_endpoint(package_id: PydanticObjectId):
    """Get a specific package by its unique ID."""
    package = await get_package_by_id(package_id)
    if not package:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Package not found")
    return package

@router.get("/phone/{phone}", response_model=List[WashLinkPackageResponse])
async def get_packages_by_phone_number_endpoint(phone: str):
    """Get all packages booked with a specific phone number."""
    return await get_packages_by_phone(phone)

@router.get("/type/{booking_type}", response_model=List[WashLinkPackageResponse])
async def get_packages_by_booking_type_endpoint(booking_type: BookingType):
    """Get all packages of a specific type: 'personal' or 'company'."""
    return await get_packages_by_type(booking_type)

@router.patch("/{package_id}/status", response_model=WashLinkPackageResponse)
async def update_package_status_by_id_endpoint(
    package_id: PydanticObjectId,
    status_update: WashLinkPackageStatusUpdate
):
    """Update a package's status (e.g., to 'confirmed' or 'completed')."""
    updated_package = await update_package_status(package_id, status_update.status)
    if not updated_package:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Package not found")
    return updated_package