from pydantic import BaseModel, EmailStr, Field
from typing import Optional, Dict, List
from datetime import datetime
from enum import Enum

class SubscriptionStatus(str, Enum):
    ACTIVE = "active"
    SUSPENDED = "suspended"
    EXPIRED = "expired"

class PremiumProviderStatus(str, Enum):
    ACTIVE = "active"
    INACTIVE = "inactive"
    BUSY = "busy"
    OFFLINE = "offline"
    SUSPENDED = "suspended"

class MonetizationType(str, Enum):
    SUBSCRIPTION = "subscription"
    COMMISSION = "commission"

class StaffRole(str, Enum):
    MANAGER = "manager"
    SUPERVISOR = "supervisor"
    WASHER = "washer"
    IRONER = "ironer"
    DRIVER = "driver"
    RECEPTIONIST = "receptionist"
    OTHER = "other"

class StaffMemberSchema(BaseModel):
    """Schema for a staff member within a premium provider"""
    staff_id: Optional[str] = None
    full_name: str = Field(..., min_length=2, max_length=100)
    phone: str = Field(..., min_length=9, max_length=15)
    role: str = Field("other", min_length=2, max_length=50)
    is_active: bool = True

class TermsAndConditionsSchema(BaseModel):
    """Terms and conditions acceptance for premium providers."""
    terms_text: str = Field(..., min_length=10, description="Platform-owned WashLink terms text")
    accepted: bool = False
    manager_name: str = Field(..., min_length=2, max_length=100, description="Name of the authorized representative")
    manager_signature: Optional[str] = Field(None, description="Deprecated; optional legacy image data, not required for acceptance")
    signed_at: Optional[datetime] = None

class ServiceType(str, Enum):
    BY_HAND_WASH = "By Hand Wash"
    PREMIUM_LAUNDRY = "Premium Laundry Service"
    MACHINE_WASH = "Machine Wash"

class ServiceOfferingSchema(BaseModel):
    service_type: ServiceType = ServiceType.MACHINE_WASH
    name: str
    description: Optional[str] = None
    price: float
    currency: str = "ETB"
    estimated_duration_minutes: int = 30
    is_active: bool = True
    
    # Authentication
    password: Optional[str] = Field(None, description="Raw password, will be hashed securely.")
    subcategory_id: Optional[str] = None # Added to support filtering by subcategory

class PremiumServiceProviderCreate(BaseModel):
    """Schema for creating a new premium service provider (company)"""
    # Company Information
    company_name: str = Field(..., min_length=2, max_length=100)
    trade_name: Optional[str] = None
    tax_id: Optional[str] = None
    business_license_number: Optional[str] = None
    
    # Contact Person (Representative)
    contact_person_name: str = Field(..., min_length=2, max_length=100)
    contact_person_phone: str = Field(..., min_length=9, max_length=15)
    contact_person_email: EmailStr
    contact_person_role: str = "Manager"
    
    # Company Contact
    company_phone: Optional[str] = None
    company_email: Optional[EmailStr] = None
    website: Optional[str] = None
    
    # Address & Location
    address: str = Field(..., min_length=5, max_length=200)
    city: str = Field(..., min_length=2, max_length=100)
    sub_city: Optional[str] = None
    latitude: float
    longitude: float
    service_radius: float = 20.0
    
    # Equipment & Capacity
    washing_machines_count: int = 1
    has_industrial_machines: bool = True
    has_dryer: bool = True
    has_iron: bool = True
    has_dry_cleaning: bool = False
    has_express_service: bool = True
    
    # Service Capacity
    max_daily_orders: int = 100
    employees_count: int = 1
    
    # Business Hours
    business_hours: Optional[Dict[str, Dict[str, str]]] = None
    
    # New Fields
    monetization_type: MonetizationType = MonetizationType.SUBSCRIPTION
    services: List[ServiceOfferingSchema] = []
    
    # Branding
    description: Optional[str] = None

    # Authentication
    password: Optional[str] = Field(None, description="Raw password, will be hashed securely.")

    # Staff Members
    staff_members: List[StaffMemberSchema] = []

    # Terms & Conditions
    terms_and_conditions: Optional[TermsAndConditionsSchema] = None

    # Sales tracking
    registered_by_sales: Optional[str] = None


class PremiumServiceProviderUpdate(BaseModel):
    """Schema for updating a premium service provider"""
    
    company_name: Optional[str] = None
    trade_name: Optional[str] = None
    tax_id: Optional[str] = None
    business_license_number: Optional[str] = None
    
    # Contact Person
    contact_person_name: Optional[str] = None
    contact_person_phone: Optional[str] = None
    contact_person_email: Optional[EmailStr] = None
    contact_person_role: Optional[str] = None
    
    # Company Contact
    company_phone: Optional[str] = None
    company_email: Optional[EmailStr] = None
    website: Optional[str] = None
    
    # Address & Location
    address: Optional[str] = None
    city: Optional[str] = None
    sub_city: Optional[str] = None
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    service_radius: Optional[float] = None
    
    # Status
    status: Optional[PremiumProviderStatus] = None
    is_active: Optional[bool] = None
    is_available: Optional[bool] = None
    is_verified: Optional[bool] = None
    subscription_status: Optional[SubscriptionStatus] = None
    subscription_expiry: Optional[datetime] = None
    
    # Equipment & Capacity
    washing_machines_count: Optional[int] = None
    has_industrial_machines: Optional[bool] = None
    has_dryer: Optional[bool] = None
    has_iron: Optional[bool] = None
    has_dry_cleaning: Optional[bool] = None
    has_express_service: Optional[bool] = None
    
    # Service Capacity
    max_daily_orders: Optional[int] = None
    employees_count: Optional[int] = None
    
    # Business Hours
    business_hours: Optional[Dict[str, Dict[str, str]]] = None
    
    # Branding
    logo_url: Optional[str] = None
    banner_url: Optional[str] = None
    description: Optional[str] = None
    
    # Premium Features
    priority_level: Optional[int] = None
    commission_rate: Optional[float] = None
    
    # New Fields
    monetization_type: Optional[MonetizationType] = None
    services: Optional[List[ServiceOfferingSchema]] = None
    registered_by_sales: Optional[str] = None

    # Authentication
    password: Optional[str] = None

    # Staff Members
    staff_members: Optional[List[StaffMemberSchema]] = None

    # Terms & Conditions
    terms_and_conditions: Optional[TermsAndConditionsSchema] = None


class PremiumServiceProviderLogin(BaseModel):
    """Schema for premium provider login"""
    phone_number: str
    otp: str


class PremiumServiceProviderApproval(BaseModel):
    """Schema for approving/rejecting a premium provider"""
    approval_status: str  # "approved" or "rejected"
    rejection_reason: Optional[str] = None


class PremiumServiceProviderResponse(BaseModel):
    """Response schema for premium service provider"""
    id: str
    company_name: str
    trade_name: Optional[str]
    tax_id: Optional[str]
    business_license_number: Optional[str]
    
    contact_person_name: str
    contact_person_phone: str
    contact_person_email: EmailStr
    contact_person_role: str
    
    company_phone: Optional[str]
    company_email: Optional[EmailStr]
    website: Optional[str]
    
    address: str
    city: str
    sub_city: Optional[str]
    latitude: float
    longitude: float
    service_radius: float
    
    status: PremiumProviderStatus
    is_active: bool
    is_available: bool
    is_verified: bool
    subscription_status: str
    subscription_expiry: Optional[datetime]
    
    business_hours: Optional[Dict[str, Dict[str, str]]]
    
    washing_machines_count: int
    has_industrial_machines: bool
    has_dryer: bool
    has_iron: bool
    has_dry_cleaning: bool
    has_express_service: bool
    
    max_daily_orders: int
    current_order_count: int
    employees_count: int
    average_completion_time: float
    
    rating: float
    total_orders_completed: int
    total_revenue: float
    
    logo_url: Optional[str]
    banner_url: Optional[str]
    description: Optional[str]
    
    priority_level: int
    commission_rate: float
    
    monetization_type: Optional[MonetizationType] = None
    services: List[ServiceOfferingSchema] = []

    # Staff Members
    staff_members: List[StaffMemberSchema] = []

    # Terms & Conditions
    terms_and_conditions: Optional[TermsAndConditionsSchema] = None
    
    created_at: datetime
    updated_at: datetime
    last_active: datetime
    registered_by_sales: Optional[str] = None

    class Config:
        from_attributes = True
