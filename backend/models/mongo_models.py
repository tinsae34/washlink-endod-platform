from beanie import Document, Link, before_event, Replace, Insert, PydanticObjectId
from pydantic import BaseModel, Field, EmailStr, ConfigDict
from typing import Optional, List, Literal, Any
from datetime import datetime
from enum import Enum
import pymongo
from uuid import uuid4

# Note: Using Document directly instead of custom base class to avoid version compatibility issues

# Enums
class UserRole(str, Enum):
    USER = "user"
    MANAGER = "manager"
    ADMIN = "admin"
    SALES = "sales"
    PREMIUM_PROVIDER = "premium_provider"

class OrderStatus(str, Enum):
    PENDING = "pending"
    ASSIGNED = "assigned"
    ACCEPTED = "accepted"
    REJECTED = "rejected"
    IN_PROGRESS = "in_progress"
    READY_FOR_PICKUP = "ready_for_pickup"
    OUT_FOR_DELIVERY = "out_for_delivery"
    DELIVERED = "delivered"
    COMPLETED = "completed"
    CANCELLED = "cancelled"

class ProviderStatus(str, Enum):
    ACTIVE = "active"
    INACTIVE = "inactive"
    BUSY = "busy"
    OFFLINE = "offline"
    SUSPENDED = "suspended"

class DriverStatus(str, Enum):
    AVAILABLE = "available"
    BUSY = "busy"
    OFFLINE = "offline"
    ON_DELIVERY = "on_delivery"
    SUSPENDED = "suspended"

class VehicleType(str, Enum):
    MOTORCYCLE = "motorcycle"
    CAR = "car"
    VAN = "van"
    BICYCLE = "bicycle"
    FOOT = "foot"

class StaffRole(str, Enum):
    GENERAL_MANAGER = "general_manager"
    BRANCH_MANAGER = "branch_manager"
    OPERATIONS_MANAGER = "operations_manager"
    FINANCE_OFFICER = "finance_officer"
    HR_MANAGER = "hr_manager"
    CUSTOMER_SERVICE = "customer_service"
    QUALITY_CONTROL = "quality_control"
    DELIVERY_COORDINATOR = "delivery_coordinator"
    TECHNICIAN = "technician"
    CASHIER = "cashier"
    CLEANER = "cleaner"
    INTERN = "intern"

class StaffStatus(str, Enum):
    ACTIVE = "active"
    ON_LEAVE = "on_leave"
    SUSPENDED = "suspended"
    TERMINATED = "terminated"
    PROBATION = "probation"

class EmploymentType(str, Enum):
    FULL_TIME = "full_time"
    PART_TIME = "part_time"
    CONTRACT = "contract"
    TEMPORARY = "temporary"
    INTERN = "intern"

class ShiftType(str, Enum):
    MORNING = "morning"
    AFTERNOON = "afternoon"
    EVENING = "evening"
    NIGHT = "night"
    FLEXIBLE = "flexible"

class AttendanceStatus(str, Enum):
    PRESENT = "present"
    ABSENT = "absent"
    LATE = "late"
    HALF_DAY = "half_day"
    ON_LEAVE = "on_leave"
    HOLIDAY = "holiday"

class LeaveType(str, Enum):
    ANNUAL = "annual"
    SICK = "sick"
    MATERNITY = "maternity"
    PATERNITY = "paternity"
    UNPAID = "unpaid"
    EMERGENCY = "emergency"

class PayrollStatus(str, Enum):
    DRAFT = "draft"
    PENDING_APPROVAL = "pending_approval"
    APPROVED = "approved"
    PROCESSING = "processing"
    PAID = "paid"
    FAILED = "failed"
    CANCELLED = "cancelled"

class ExpenseCategory(str, Enum):
    RENT = "rent"
    UTILITIES = "utilities"
    SALARIES = "salaries"
    EQUIPMENT = "equipment"
    SUPPLIES = "supplies"
    MARKETING = "marketing"
    TRANSPORT = "transport"
    MAINTENANCE = "maintenance"
    INSURANCE = "insurance"
    TAX = "tax"
    OTHER = "other"

class ExpenseStatus(str, Enum):
    PENDING = "pending"
    APPROVED = "approved"
    REJECTED = "rejected"
    PAID = "paid"

class StoreStatus(str, Enum):
    ACTIVE = "active"
    INACTIVE = "inactive"
    MAINTENANCE = "maintenance"
    CLOSED = "closed"

class ServiceType(str, Enum):
    # Laundry Services
    BY_HAND_WASH = "By Hand Wash"
    PREMIUM_LAUNDRY = "Premium Laundry Service"
    MACHINE_WASH = "Machine Wash"
    DRY_CLEANING = "Dry Cleaning"
    # Car Services
    CAR_WASH = "Car Wash"
    # Home & Office Cleaning
    HOME_CLEANING = "Home Cleaning"
    OFFICE_CLEANING = "Office Cleaning"
    # Specialty Cleaning
    CARPET_CLEANING = "Carpet Cleaning"
    UPHOLSTERY_CLEANING = "Upholstery Cleaning"
    WINDOW_CLEANING = "Window Cleaning"
    POOL_CLEANING = "Pool Cleaning"
    OUTDOOR_CLEANING = "Outdoor Cleaning"
 
class PaymentMethod(str, Enum):
    CHAPA = "chapa"
    TELEBIRR = "telebirr"
    CASH_ON_DELIVERY = "cash_on_delivery"

class PaymentStatus(str, Enum):
    PENDING = "pending"
    COMPLETED = "completed"
    FAILED = "failed"
    CANCELLED = "cancelled"

# Service Category Model - Top level categories (e.g., Laundry, Car Wash, Home Cleaning)
class ServiceCategory(Document):
    model_config = ConfigDict(arbitrary_types_allowed=True)
    name: str = Field(unique=True)
    name_am: Optional[str] = None  # Amharic translation
    description: Optional[str] = None
    description_am: Optional[str] = None  # Amharic translation
    icon: str = "sparkles"  # Ionicons icon name
    color: str = "#10B981"  # Hex color code
    display_order: int = 0  # For sorting categories
    is_active: bool = True
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)

    @before_event([Replace, Insert])
    def update_timestamp(self):
        self.updated_at = datetime.utcnow()

    class Settings:
        name = "service_categories"
        indexes = [
            "name",
            "is_active",
            "display_order",
        ]

# Service Subcategory Model - Child of category (e.g., Hand Wash, Machine Wash for Laundry)
class ServiceSubcategory(Document):
    model_config = ConfigDict(arbitrary_types_allowed=True)
    name: str
    name_am: Optional[str] = None  # Amharic translation
    description: Optional[str] = None
    description_am: Optional[str] = None  # Amharic translation
    category_id: PydanticObjectId  # Reference to ServiceCategory
    icon: Optional[str] = None  # Optional specific icon
    display_order: int = 0  # For sorting within category
    is_active: bool = True
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)

    @before_event([Replace, Insert])
    def update_timestamp(self):
        self.updated_at = datetime.utcnow()

    class Settings:
        name = "service_subcategories"
        indexes = [
            "name",
            "category_id",
            "is_active",
            "display_order",
        ]


# User Model
class User(Document):
    model_config = ConfigDict(arbitrary_types_allowed=True)
    full_name: str
    phone_number: str = Field(unique=True)
    email: Optional[EmailStr] = Field(unique=True, default=None)
    hashed_password: Optional[str] = None
    role: UserRole = UserRole.USER
    is_active: bool = True
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)
    last_login: Optional[datetime] = None

    @before_event([Replace, Insert])
    def update_timestamp(self):
        self.updated_at = datetime.utcnow()

    @property
    def is_admin(self) -> bool:
        return self.role == UserRole.ADMIN

    @property
    def is_manager(self) -> bool:
        return self.role == UserRole.MANAGER

    @property
    def has_admin_access(self) -> bool:
        return self.role in [UserRole.ADMIN, UserRole.MANAGER]

    class Settings:
        name = "users"
        indexes = [
            "email",
            "phone_number",
            "role",
            "is_active",
        ]

# Service Provider Model
class ServiceProvider(Document):
    model_config = ConfigDict(arbitrary_types_allowed=True)
    first_name: str
    middle_name: str
    last_name: str
    address: str
    phone_number: int = Field(unique=True)
    email: EmailStr = Field(unique=True)
    hashed_password: Optional[str] = None
    status: ProviderStatus = ProviderStatus.OFFLINE
    is_active: bool = True
    is_available: bool = True
    is_verified: bool = False
    
    # Location
    latitude: float
    longitude: float
    service_radius: float = 10.0
    nearby_condominum: str
    
    # Personal info
    date_of_birth: datetime = Field(default=datetime(2000, 1, 1))
    
    # Equipment
    washing_machine: bool = True
    has_dryer: bool = False
    has_iron: bool = True
    
    # Service capacity
    max_daily_orders: int = 20
    current_order_count: int = 0
    average_completion_time: float = 24.0  # hours
    rating: float = 0.0
    total_orders_completed: int = 0
    
    # Business details
    business_name: Optional[str] = None
    business_license: Optional[str] = None
    description: Optional[str] = None
    
    # Creator tracking
    created_by_id: Optional[PydanticObjectId] = None
    registered_by_sales: Optional[PydanticObjectId] = None
    
    # Timestamps
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)
    last_active: datetime = Field(default_factory=datetime.utcnow)

    @before_event([Replace, Insert])
    def update_timestamp(self):
        self.updated_at = datetime.utcnow()

    @property
    def full_name(self) -> str:
        return f"{self.first_name} {self.middle_name} {self.last_name}".strip()

    class Settings:
        name = "service_providers"
        indexes = [
            "email",
            "phone_number",
            "status",
            [("latitude", pymongo.ASCENDING), ("longitude", pymongo.ASCENDING)],
            [("is_active", pymongo.ASCENDING), ("is_available", pymongo.ASCENDING)],
            "registered_by_sales",
        ]

# Service Offering Model (Embedded)
class ServiceOffering(BaseModel):
    subcategory_id: Optional[PydanticObjectId] = None  # Reference to ServiceSubcategory
    service_type: Optional[ServiceType] = None # Deprecated, kept for migration
    name: str  # e.g. "Gold Package", "Exterior Only"
    description: Optional[str] = None
    price: float
    currency: str = "ETB"
    estimated_duration_minutes: int = 30
    is_active: bool = True

class MonetizationType(str, Enum):
    SUBSCRIPTION = "subscription"
    COMMISSION = "commission"

# Staff Member (Embedded)
class StaffMember(BaseModel):
    staff_id: str = Field(default_factory=lambda: str(uuid4()))
    full_name: str
    phone: str
    role: str = "other"  # manager, supervisor, washer, ironer, driver, receptionist, other
    is_active: bool = True

# Terms and Conditions (Embedded)
class TermsAndConditions(BaseModel):
    terms_text: str
    accepted: bool = False
    manager_name: str
    manager_signature: Optional[str] = None  # Deprecated; acceptance uses `accepted` + `signed_at` only
    signed_at: Optional[datetime] = None

# Premium Service Provider Model (Company)
class PremiumServiceProvider(Document):
    model_config = ConfigDict(arbitrary_types_allowed=True)
    
    # Company Information
    company_name: str = Field(unique=True)
    trade_name: Optional[str] = None  # DBA name if different
    tax_id: Optional[str] = None  # Tax identification number
    business_license_number: Optional[str] = None
    
    # Contact Person (Representative)
    contact_person_name: str
    contact_person_phone: str = Field(unique=True)
    contact_person_email: EmailStr = Field(unique=True)
    contact_person_role: str = "Manager"  # e.g., Owner, Manager, Admin
    
    # Company Contact
    company_phone: Optional[str] = None
    company_email: Optional[EmailStr] = None
    website: Optional[str] = None
    
    # Hashed password for login
    hashed_password: Optional[str] = None
    
    # Address & Location
    address: str
    city: str
    sub_city: Optional[str] = None
    latitude: float
    longitude: float
    service_radius: float = 20.0  # Larger radius for premium
    
    # Status
    status: ProviderStatus = ProviderStatus.OFFLINE
    is_active: bool = True
    is_available: bool = True
    is_verified: bool = False
    
    # Monetization & Subscription
    monetization_type: MonetizationType = MonetizationType.COMMISSION    
    subscription_status: str = "active"  # active, suspended, expired
    subscription_expiry: Optional[datetime] = None
    
    # Business Hours
    business_hours: Optional[dict] = None  # e.g., {"monday": {"open": "08:00", "close": "18:00"}, ...}
    
    # Services Offered
    services: List[ServiceOffering] = []
    
    # Equipment & Capacity
    washing_machines_count: int = 1
    has_industrial_machines: bool = True
    has_dryer: bool = True
    has_iron: bool = True
    has_dry_cleaning: bool = False
    has_express_service: bool = True
    
    # Service Capacity
    max_daily_orders: int = 100  # Higher capacity for premium
    current_order_count: int = 0
    employees_count: int = 1
    average_completion_time: float = 12.0  # hours - faster for premium
    
    # Performance Metrics
    rating: float = 0.0
    total_orders_completed: int = 0
    total_revenue: float = 0.0
    
    # Branding
    logo_url: Optional[str] = None
    banner_url: Optional[str] = None
    description: Optional[str] = None
    
    # Premium Features
    priority_level: int = 2  # Higher priority for order assignment
    commission_rate: float = 0.10  # 10% commission for premium (lower than regular)
    
    # Staff Members
    staff_members: List[StaffMember] = []

    # Terms & Conditions with digital signature
    terms_and_conditions: Optional[TermsAndConditions] = None

    # Creator tracking
    created_by_id: Optional[PydanticObjectId] = None
    registered_by_sales: Optional[PydanticObjectId] = None
    
    # Timestamps
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)
    last_active: datetime = Field(default_factory=datetime.utcnow)

    @before_event([Replace, Insert])
    def update_timestamp(self):
        self.updated_at = datetime.utcnow()

    class Settings:
        name = "premium_service_providers"
        indexes = [
            "company_name",
            "contact_person_email",
            "contact_person_phone",
            "status",
            "subscription_status",
            "monetization_type",
            [("latitude", pymongo.ASCENDING), ("longitude", pymongo.ASCENDING)],
            [("is_active", pymongo.ASCENDING), ("is_available", pymongo.ASCENDING)],
            "registered_by_sales",
        ]

# Driver Model
class Driver(Document):
    model_config = ConfigDict(arbitrary_types_allowed=True)
    first_name: str
    last_name: str
    email: EmailStr = Field(unique=True)
    phone_number: str = Field(unique=True)
   

    # Vehicle details
    vehicle_type: VehicleType
    vehicle_plate: str = Field(unique=True)
    vehicle_model: Optional[str] = None
    vehicle_color: Optional[str] = None
    
    # Status and verification
    status: DriverStatus = DriverStatus.AVAILABLE
    is_active: bool = True
    is_verified: bool = False
    
    # Location
    current_latitude: Optional[float] = None
    current_longitude: Optional[float] = None
    last_location_update: Optional[datetime] = None
    service_radius: float = 15.0
    base_latitude: Optional[float] = None
    base_longitude: Optional[float] = None
    
    # Performance metrics
    rating: float = 0.0
    total_deliveries: int = 0
    successful_deliveries: int = 0
    average_delivery_time: float = 30.0  # minutes
    
    # Current assignment
    current_order_id: Optional[PydanticObjectId] = None
    
    # Creator tracking
    created_by_id: Optional[PydanticObjectId] = None
    registered_by_sales: Optional[PydanticObjectId] = None
    
    # Timestamps
    date_joined: datetime = Field(default_factory=datetime.utcnow)
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)
    last_active: datetime = Field(default_factory=datetime.utcnow)

    @before_event([Replace, Insert])
    def update_timestamp(self):
        self.updated_at = datetime.utcnow()

    @property
    def full_name(self) -> str:
        return f"{self.first_name} {self.last_name}"

    class Settings:
        name = "drivers"
        indexes = [
            "email",
            "phone_number",
            "vehicle_plate",
            "status",
            [("current_latitude", pymongo.ASCENDING), ("current_longitude", pymongo.ASCENDING)],
            [("is_active", pymongo.ASCENDING), ("status", pymongo.ASCENDING)],
            "registered_by_sales",
        ]

# Item Model
class Item(Document):
    model_config = ConfigDict(arbitrary_types_allowed=True)
    name: str
    description: Optional[str] = None
    price: float
    currency: str = "ETB"
    category: Optional[str] = None # Deprecated, use category_id
    category_id: Optional[PydanticObjectId] = None
    subcategory_id: Optional[PydanticObjectId] = None
    is_active: bool = True
    estimated_time: Optional[str] = None
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)

    @before_event([Replace, Insert])
    def update_timestamp(self):
        self.updated_at = datetime.utcnow()

    class Settings:
        name = "items"
        indexes = [
            "category",
            "is_active",
        ]

# Order Item Model - This is a BaseModel, not a Document
class OrderItem(BaseModel):
    model_config = ConfigDict(arbitrary_types_allowed=True)
    product_id: str  # Changed to string to handle both ObjectId and integer IDs
    category_id: int
    quantity: int
    price: float
    service_type: Optional[str] = None

# Order Model
class Order(Document):
    model_config = ConfigDict(arbitrary_types_allowed=True)
    user_id: PydanticObjectId
    service_provider_id: Optional[PydanticObjectId] = None
    driver_id: Optional[PydanticObjectId] = None
    
    # Location details
    pickup_latitude: Optional[float] = None
    pickup_longitude: Optional[float] = None
    pickup_address: Optional[str] = None
    delivery_latitude: Optional[float] = None
    delivery_longitude: Optional[float] = None
    delivery_address: Optional[str] = None
    
    # Order details
    price_tag: float = 0.0
    subtotal: float
    payment_option: Optional[str] = None
    delivery: bool = False
    delivery_km: float = 0.0
    delivery_charge: float = 0.0
    cash_on_delivery: bool = False
    note: Optional[str] = None
    
    # Status and service
    status: OrderStatus = OrderStatus.PENDING
    service_type: ServiceType = ServiceType.MACHINE_WASH
    
    # Order items
    items: List[OrderItem] = []
    
    # Timestamps
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)
    assigned_at: Optional[datetime] = None
    accepted_at: Optional[datetime] = None
    completed_at: Optional[datetime] = None
    estimated_pickup_time: Optional[datetime] = None
    estimated_completion_time: Optional[datetime] = None
    estimated_delivery_time: Optional[datetime] = None
    
    # Assignment details
    assignment_attempts: int = 0
    max_assignment_radius: float = 5.0
    special_instructions: Optional[str] = None
    priority_level: int = 1

    @before_event([Replace, Insert])
    def update_timestamp(self):
        self.updated_at = datetime.utcnow()

    class Settings:
        name = "orders"
        indexes = [
            "user_id",
            "service_provider_id",
            "driver_id",
            "status",
            "created_at",
            [("pickup_latitude", pymongo.ASCENDING), ("pickup_longitude", pymongo.ASCENDING)],
            [("delivery_latitude", pymongo.ASCENDING), ("delivery_longitude", pymongo.ASCENDING)],
        ]

class PaymentScope(str, Enum):
    ORDER = "order"
    SUBSCRIPTION = "subscription"

# Payment Model
class Payment(Document):
    model_config = ConfigDict(arbitrary_types_allowed=True)
    scope: PaymentScope = PaymentScope.ORDER
    order_id: Optional[PydanticObjectId] = None
    subscription_id: Optional[PydanticObjectId] = None
    user_id: PydanticObjectId # In subscription case, this is the provider's user ID (or we might need provider_id field)
    provider_id: Optional[PydanticObjectId] = None # For subscription payments
    amount: float
    currency: str = "ETB"
    payment_method: PaymentMethod
    status: PaymentStatus = PaymentStatus.PENDING
    external_transaction_id: Optional[str] = None
    gateway_reference: Optional[str] = None
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)
    completed_at: Optional[datetime] = None

    @before_event([Replace, Insert])
    def update_timestamp(self):
        self.updated_at = datetime.utcnow()

    class Settings:
        name = "payments"
        indexes = [
            "order_id",
            "subscription_id",
            "user_id",
            "provider_id",
            "status",
            "payment_method",
            "created_at",
            "external_transaction_id",
        ]
#provider login schema
class ProviderLogin(Document):
    model_config = ConfigDict(arbitrary_types_allowed=True)
    phone_number: str
    otp: str



class  get_service_provider_by_phone(Document):
    model_config = ConfigDict(arbitrary_types_allowed=True)
    phone_number: int

class DriverLogin(Document):
    model_config = ConfigDict(arbitrary_types_allowed=True)
    phone_number: str
    otp: str

class  get_driver_by_phone(Document):
    model_config = ConfigDict(arbitrary_types_allowed=True)
    phone_number:str
# Notification Model
class Notification(Document):
    model_config = ConfigDict(arbitrary_types_allowed=True)
    user_id: PydanticObjectId
    title: str
    message: str
    type: str  # e.g., 'order_update', 'payment_confirmation', etc.
    is_read: bool = False
    data: Optional[dict] = None  # Additional data for the notification
    created_at: datetime = Field(default_factory=datetime.utcnow)
    expires_at: Optional[datetime] = None

    class Settings:
        name = "notifications"
        indexes = [
            "user_id",
            "is_read",
            "created_at",
            "expires_at",
        ]


# Subscription Package Model - defines available subscription tiers
class SubscriptionPackage(Document):
    model_config = ConfigDict(arbitrary_types_allowed=True)
    
    # Package Details
    name: str = Field(unique=True)  # e.g., "Basic", "Professional", "Enterprise"
    description: Optional[str] = None
    
    # Pricing
    price: float
    currency: str = "ETB"
    duration_days: int = 30  # Subscription duration in days
    
    # Features & Limits
    max_daily_orders: int = 50
    max_employees: int = 5
    service_radius_km: float = 15.0
    priority_level: int = 1  # Order assignment priority
    
    # Commission Settings
    commission_rate: float = 0.15  # Platform commission (15% default)
    provider_share: float = 0.85  # Provider revenue share (85% default)
    
    # Features Included
    has_analytics: bool = True
    has_priority_support: bool = False
    has_featured_listing: bool = False
    has_express_service: bool = True
    has_bulk_orders: bool = False
    has_api_access: bool = False
    
    # Status
    is_active: bool = True
    is_popular: bool = False  # Highlight as recommended
    
    # Timestamps
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)

    @before_event([Replace, Insert])
    def update_timestamp(self):
        self.updated_at = datetime.utcnow()

    class Settings:
        name = "subscription_packages"
        indexes = [
            "name",
            "is_active",
            "price",
        ]


# Provider Subscription - tracks active subscriptions for providers
class ProviderSubscription(Document):
    model_config = ConfigDict(arbitrary_types_allowed=True)
    
    # Links
    provider_id: PydanticObjectId  # PremiumServiceProvider ID
    package_id: PydanticObjectId  # SubscriptionPackage ID
    
    # Subscription Status
    status: str = "active"  # active, expired, cancelled, suspended
    
    # Duration
    start_date: datetime = Field(default_factory=datetime.utcnow)
    end_date: datetime  # Calculated from package duration
    auto_renew: bool = True
    
    # Payment Reference
    payment_id: Optional[PydanticObjectId] = None
    payment_method: Optional[str] = None
    amount_paid: float = 0.0
    
    # Commission Override (if different from package default)
    custom_commission_rate: Optional[float] = None
    custom_provider_share: Optional[float] = None
    
    # Usage Tracking
    orders_this_period: int = 0
    revenue_this_period: float = 0.0
    
    # Timestamps
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)
    cancelled_at: Optional[datetime] = None

    @before_event([Replace, Insert])
    def update_timestamp(self):
        self.updated_at = datetime.utcnow()

    class Settings:
        name = "provider_subscriptions"
        indexes = [
            "provider_id",
            "package_id",
            "status",
            "start_date",
            "end_date",
        ]


# Commission/Revenue Record - tracks revenue sharing per order
class Commission(Document):
    model_config = ConfigDict(arbitrary_types_allowed=True)
    
    # References
    order_id: PydanticObjectId
    provider_id: PydanticObjectId
    subscription_id: Optional[PydanticObjectId] = None
    
    # Order Details
    order_amount: float  # Total order value
    currency: str = "ETB"
    
    # Commission Breakdown
    commission_rate: float  # Rate applied (e.g., 0.15 for 15%)
    platform_commission: float  # Amount platform keeps
    provider_share: float  # Amount provider receives
    
    # Payment Status
    status: str = "pending"  # pending, paid, on_hold, disputed
    payout_date: Optional[datetime] = None
    payout_reference: Optional[str] = None
    
    # Provider Type
    provider_type: str = "premium"  # "regular" or "premium"
    
    # Notes
    notes: Optional[str] = None
    
    # Timestamps
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)

    @before_event([Replace, Insert])
    def update_timestamp(self):
        self.updated_at = datetime.utcnow()

    class Settings:
        name = "commissions"
        indexes = [
            "order_id",
            "provider_id",
            "subscription_id",
            "status",
            "created_at",
            "payout_date",
        ]


# Provider Payout - tracks bulk payouts to providers
class ProviderPayout(Document):
    model_config = ConfigDict(arbitrary_types_allowed=True)
    
    # Provider Reference
    provider_id: PydanticObjectId
    provider_type: str = "premium"  # "regular" or "premium"
    
    # Payout Details
    amount: float
    currency: str = "ETB"
    
    # Period Covered
    period_start: datetime
    period_end: datetime
    
    # Orders & Commissions Included
    orders_count: int = 0
    commission_ids: List[PydanticObjectId] = []
    
    # Payment Method
    payment_method: str  # "bank_transfer", "mobile_money", "chapa", etc.
    bank_name: Optional[str] = None
    account_number: Optional[str] = None
    account_holder: Optional[str] = None
    
    # Status
    status: str = "pending"  # pending, processing, completed, failed
    transaction_reference: Optional[str] = None
    
    # Notes
    notes: Optional[str] = None
    
    # Timestamps
    created_at: datetime = Field(default_factory=datetime.utcnow)
    processed_at: Optional[datetime] = None
    completed_at: Optional[datetime] = None

    class Settings:
        name = "provider_payouts"
        indexes = [
            "provider_id",
            "status",
            "created_at",
            "period_start",
            "period_end",
        ]


# =====================================================
# STAFF MANAGEMENT MODELS
# =====================================================

class Department(Document):
    model_config = ConfigDict(arbitrary_types_allowed=True)
    name: str = Field(unique=True)
    description: Optional[str] = None
    head_staff_id: Optional[PydanticObjectId] = None
    store_id: Optional[PydanticObjectId] = None
    budget_monthly: float = 0.0
    is_active: bool = True
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)

    @before_event([Replace, Insert])
    def update_timestamp(self):
        self.updated_at = datetime.utcnow()

    class Settings:
        name = "departments"
        indexes = ["name", "store_id", "is_active"]


class EmergencyContact(BaseModel):
    name: str
    relationship: str
    phone_number: str


class BankInfo(BaseModel):
    bank_name: str
    account_number: str
    account_holder: str


class SalaryStructure(BaseModel):
    base_salary: float = 0.0
    housing_allowance: float = 0.0
    transport_allowance: float = 0.0
    meal_allowance: float = 0.0
    performance_bonus: float = 0.0
    overtime_rate_per_hour: float = 0.0
    tax_rate: float = 0.0
    pension_rate: float = 0.0
    other_deductions: float = 0.0


class Staff(Document):
    model_config = ConfigDict(arbitrary_types_allowed=True)

    # Personal Info
    first_name: str
    last_name: str
    email: EmailStr = Field(unique=True)
    phone_number: str = Field(unique=True)
    date_of_birth: Optional[datetime] = None
    gender: Optional[str] = None
    national_id: Optional[str] = None
    address: Optional[str] = None
    city: Optional[str] = None
    profile_image_url: Optional[str] = None

    # Employment Details
    employee_id: str = Field(unique=True)
    department_id: Optional[PydanticObjectId] = None
    store_id: Optional[PydanticObjectId] = None
    staff_role: StaffRole = StaffRole.CLEANER
    employment_type: EmploymentType = EmploymentType.FULL_TIME
    shift: ShiftType = ShiftType.MORNING
    status: StaffStatus = StaffStatus.ACTIVE
    hire_date: datetime = Field(default_factory=datetime.utcnow)
    termination_date: Optional[datetime] = None
    probation_end_date: Optional[datetime] = None

    # Auth (optional - if staff can log in to admin)
    hashed_password: Optional[str] = None
    can_login: bool = False

    # Salary & Compensation
    salary: SalaryStructure = Field(default_factory=SalaryStructure)
    currency: str = "ETB"

    # Bank Details
    bank_info: Optional[BankInfo] = None

    # Emergency Contact
    emergency_contact: Optional[EmergencyContact] = None

    # Leave Balances
    annual_leave_balance: float = 20.0
    sick_leave_balance: float = 10.0

    # Performance
    rating: float = 0.0
    total_tasks_completed: int = 0
    warnings_count: int = 0
    notes: Optional[str] = None

    # Timestamps
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)
    last_active: Optional[datetime] = None

    @before_event([Replace, Insert])
    def update_timestamp(self):
        self.updated_at = datetime.utcnow()

    @property
    def full_name(self) -> str:
        return f"{self.first_name} {self.last_name}"

    @property
    def gross_salary(self) -> float:
        s = self.salary
        return s.base_salary + s.housing_allowance + s.transport_allowance + s.meal_allowance + s.performance_bonus

    @property
    def net_salary(self) -> float:
        gross = self.gross_salary
        s = self.salary
        deductions = (gross * s.tax_rate) + (gross * s.pension_rate) + s.other_deductions
        return gross - deductions

    class Settings:
        name = "staff"
        indexes = [
            "email",
            "phone_number",
            "employee_id",
            "department_id",
            "store_id",
            "staff_role",
            "status",
            "employment_type",
            [("status", pymongo.ASCENDING), ("department_id", pymongo.ASCENDING)],
        ]


class Attendance(Document):
    model_config = ConfigDict(arbitrary_types_allowed=True)
    staff_id: PydanticObjectId
    store_id: Optional[PydanticObjectId] = None
    date: datetime
    check_in: Optional[datetime] = None
    check_out: Optional[datetime] = None
    status: AttendanceStatus = AttendanceStatus.PRESENT
    hours_worked: float = 0.0
    overtime_hours: float = 0.0
    leave_type: Optional[LeaveType] = None
    notes: Optional[str] = None
    approved_by: Optional[PydanticObjectId] = None
    created_at: datetime = Field(default_factory=datetime.utcnow)

    class Settings:
        name = "attendance"
        indexes = [
            "staff_id",
            "store_id",
            "date",
            "status",
            [("staff_id", pymongo.ASCENDING), ("date", pymongo.ASCENDING)],
        ]


class Payroll(Document):
    model_config = ConfigDict(arbitrary_types_allowed=True)
    staff_id: PydanticObjectId
    store_id: Optional[PydanticObjectId] = None
    department_id: Optional[PydanticObjectId] = None

    # Period
    period_start: datetime
    period_end: datetime
    pay_date: Optional[datetime] = None

    # Earnings
    base_salary: float = 0.0
    housing_allowance: float = 0.0
    transport_allowance: float = 0.0
    meal_allowance: float = 0.0
    performance_bonus: float = 0.0
    overtime_hours: float = 0.0
    overtime_pay: float = 0.0
    gross_pay: float = 0.0

    # Deductions
    income_tax: float = 0.0
    pension_employee: float = 0.0
    pension_employer: float = 0.0
    other_deductions: float = 0.0
    total_deductions: float = 0.0

    # Net
    net_pay: float = 0.0
    currency: str = "ETB"

    # Status
    status: PayrollStatus = PayrollStatus.DRAFT
    approved_by: Optional[PydanticObjectId] = None
    paid_via: Optional[str] = None
    transaction_reference: Optional[str] = None
    notes: Optional[str] = None

    # Timestamps
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)

    @before_event([Replace, Insert])
    def update_timestamp(self):
        self.updated_at = datetime.utcnow()

    class Settings:
        name = "payroll"
        indexes = [
            "staff_id",
            "store_id",
            "department_id",
            "status",
            "period_start",
            "period_end",
            "pay_date",
            [("staff_id", pymongo.ASCENDING), ("period_start", pymongo.ASCENDING)],
        ]


# =====================================================
# STORE MANAGEMENT MODELS
# =====================================================

class StoreLocation(Document):
    model_config = ConfigDict(arbitrary_types_allowed=True)

    # Basic Info
    name: str = Field(unique=True)
    code: str = Field(unique=True)
    description: Optional[str] = None
    store_type: str = "branch"

    # Contact
    phone_number: Optional[str] = None
    email: Optional[EmailStr] = None
    manager_staff_id: Optional[PydanticObjectId] = None

    # Address & Location
    address: str
    city: str
    sub_city: Optional[str] = None
    latitude: float
    longitude: float
    service_radius: float = 10.0

    # Business Hours
    business_hours: Optional[dict] = None
    is_24_hours: bool = False

    # Capacity
    max_daily_orders: int = 100
    current_order_count: int = 0
    total_staff_count: int = 0
    washing_machines_count: int = 0
    dryers_count: int = 0

    # Financial
    monthly_rent: float = 0.0
    monthly_utilities: float = 0.0
    monthly_target_revenue: float = 0.0
    total_revenue: float = 0.0
    total_expenses: float = 0.0

    # Status
    status: StoreStatus = StoreStatus.ACTIVE
    opened_date: Optional[datetime] = None

    # Performance
    rating: float = 0.0
    total_orders_completed: int = 0

    # Timestamps
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)

    @before_event([Replace, Insert])
    def update_timestamp(self):
        self.updated_at = datetime.utcnow()

    class Settings:
        name = "store_locations"
        indexes = [
            "name",
            "code",
            "status",
            "city",
            "manager_staff_id",
            [("latitude", pymongo.ASCENDING), ("longitude", pymongo.ASCENDING)],
        ]


# =====================================================
# FINANCIAL MANAGEMENT MODELS
# =====================================================

class Expense(Document):
    model_config = ConfigDict(arbitrary_types_allowed=True)
    store_id: Optional[PydanticObjectId] = None
    department_id: Optional[PydanticObjectId] = None
    category: ExpenseCategory = ExpenseCategory.OTHER
    title: str
    description: Optional[str] = None
    amount: float
    currency: str = "ETB"
    date: datetime = Field(default_factory=datetime.utcnow)
    receipt_url: Optional[str] = None
    vendor: Optional[str] = None
    status: ExpenseStatus = ExpenseStatus.PENDING
    submitted_by: Optional[PydanticObjectId] = None
    approved_by: Optional[PydanticObjectId] = None
    notes: Optional[str] = None
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)

    @before_event([Replace, Insert])
    def update_timestamp(self):
        self.updated_at = datetime.utcnow()

    class Settings:
        name = "expenses"
        indexes = [
            "store_id",
            "department_id",
            "category",
            "status",
            "date",
            [("store_id", pymongo.ASCENDING), ("date", pymongo.ASCENDING)],
        ]


class Revenue(Document):
    model_config = ConfigDict(arbitrary_types_allowed=True)
    store_id: Optional[PydanticObjectId] = None
    source: str
    description: Optional[str] = None
    amount: float
    currency: str = "ETB"
    date: datetime = Field(default_factory=datetime.utcnow)
    order_id: Optional[PydanticObjectId] = None
    provider_id: Optional[PydanticObjectId] = None
    payment_method: Optional[str] = None
    notes: Optional[str] = None
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)

    @before_event([Replace, Insert])
    def update_timestamp(self):
        self.updated_at = datetime.utcnow()

    class Settings:
        name = "revenues"
        indexes = [
            "store_id",
            "source",
            "date",
            "order_id",
            [("store_id", pymongo.ASCENDING), ("date", pymongo.ASCENDING)],
        ]


# ─── Asset Management ───────────────────────────────────────────

class AssetCategory(str, Enum):
    COMPUTER = "computer"
    LAPTOP = "laptop"
    TABLET = "tablet"
    PHONE = "phone"
    PRINTER = "printer"
    SCANNER = "scanner"
    MONITOR = "monitor"
    WASHING_MACHINE = "washing_machine"
    DRYER = "dryer"
    IRON = "iron"
    POS_TERMINAL = "pos_terminal"
    FURNITURE = "furniture"
    VEHICLE = "vehicle"
    NETWORKING = "networking"
    SECURITY_CAMERA = "security_camera"
    AIR_CONDITIONER = "air_conditioner"
    GENERATOR = "generator"
    OTHER = "other"

class AssetStatus(str, Enum):
    ACTIVE = "active"
    IN_REPAIR = "in_repair"
    DECOMMISSIONED = "decommissioned"
    DISPOSED = "disposed"
    IN_STORAGE = "in_storage"
    RESERVED = "reserved"

class AssetCondition(str, Enum):
    NEW = "new"
    EXCELLENT = "excellent"
    GOOD = "good"
    FAIR = "fair"
    POOR = "poor"
    DAMAGED = "damaged"


class Asset(Document):
    asset_tag: str = Field(unique=True)
    name: str
    category: AssetCategory
    description: Optional[str] = None
    brand: Optional[str] = None
    model: Optional[str] = None
    serial_number: Optional[str] = None

    status: AssetStatus = AssetStatus.ACTIVE
    condition: AssetCondition = AssetCondition.GOOD

    store_id: Optional[PydanticObjectId] = None
    store_name: Optional[str] = None
    department: Optional[str] = None
    assigned_to_staff_id: Optional[PydanticObjectId] = None
    assigned_to_name: Optional[str] = None
    location_detail: Optional[str] = None  # e.g. "Room 3, 2nd Floor"

    purchase_date: Optional[datetime] = None
    purchase_price: Optional[float] = 0
    supplier: Optional[str] = None
    warranty_expiry: Optional[datetime] = None

    quantity: int = 1
    unit: Optional[str] = "piece"  # piece, set, pair, etc.

    last_maintenance_date: Optional[datetime] = None
    next_maintenance_date: Optional[datetime] = None
    maintenance_notes: Optional[str] = None

    notes: Optional[str] = None
    is_active: bool = True
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)

    @before_event([Replace, Insert])
    def update_timestamp(self):
        self.updated_at = datetime.utcnow()

    class Settings:
        name = "assets"
        indexes = [
            "asset_tag",
            "category",
            "status",
            "store_id",
            "assigned_to_staff_id",
            "is_active",
            [("category", pymongo.ASCENDING), ("status", pymongo.ASCENDING)],
        ]


class BlogPost(Document):
    """News / blog articles managed in admin; public feed for website and app."""

    model_config = ConfigDict(arbitrary_types_allowed=True)

    title: str
    slug: str = Field(unique=True)
    excerpt: Optional[str] = None
    body: str
    cover_image_url: Optional[str] = None
    author_name: str = "WashLink"
    published: bool = False
    published_at: Optional[datetime] = None
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)

    @before_event([Replace, Insert])
    def update_timestamp(self):
        self.updated_at = datetime.utcnow()

    class Settings:
        name = "blog_posts"
        indexes = [
            "slug",
            "published",
            "published_at",
            [("published", pymongo.ASCENDING), ("published_at", pymongo.DESCENDING)],
        ]