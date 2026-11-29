from pydantic import BaseModel, EmailStr, constr, confloat
from typing import Optional, List
from datetime import datetime
from enum import Enum

class DriverStatus(str, Enum):
    AVAILABLE = "available"
    BUSY = "busy"
    OFFLINE = "offline"
    SUSPENDED = "suspended"

class DriverBase(BaseModel):
    full_name: constr(min_length=2, max_length=100)
    email: EmailStr
    password:str
    phone_number: constr(min_length=10, max_length=15)
    license_number: str
    vehicle_type: str
    vehicle_plate: str
    current_location: Optional[List[float]] = None

class DriverCreate(DriverBase):
    password: str

class DriverLogin(BaseModel):
    phone_number: str
    otp: str

class DriverUpdate(BaseModel):
    full_name: Optional[str] = None
    email: Optional[EmailStr] = None
    phone_number: Optional[str] = None
    license_number: Optional[str] = None
    vehicle_type: Optional[str] = None
    vehicle_plate: Optional[str] = None
    status: Optional[DriverStatus] = None
    is_available: Optional[bool] = None
    current_location: Optional[List[float]] = None  # [longitude, latitude]
    registered_by_sales: Optional[str] = None

class DriverApproval(BaseModel):
    approval_status: str  # "approved" or "rejected"
    rejection_reason: Optional[str] = None

class DriverResponse(DriverBase):
    id: str  # MongoDB ObjectId as string
    status: DriverStatus
    is_verified: bool
    is_available: bool
    rating: float
    total_deliveries: int = 0
    created_at: datetime
    updated_at: Optional[datetime] = None
    registered_by_sales: Optional[str] = None

    class Config:
        from_attributes = True

class LocationUpdate(BaseModel):
    latitude: float
    longitude: float