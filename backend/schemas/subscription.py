from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import datetime

class SubscriptionPackageCreate(BaseModel):
    name: str
    description: Optional[str] = None
    price: float
    duration_days: int = 30
    
    max_daily_orders: int = 50
    commission_rate: float = 0.15
    
    is_active: bool = True
    is_popular: bool = False

class SubscriptionPackageResponse(BaseModel):
    id: str
    name: str
    description: Optional[str]
    price: float
    duration_days: int
    max_daily_orders: int
    commission_rate: float
    is_active: bool
    is_popular: bool
    created_at: datetime

    class Config:
        from_attributes = True

class ProviderSubscriptionResponse(BaseModel):
    id: str
    provider_id: str
    package_id: str
    status: str
    start_date: datetime
    end_date: datetime
    auto_renew: bool
    amount_paid: float
    
    class Config:
        from_attributes = True


class SubscriptionPackageUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None
    price: Optional[float] = None
    duration_days: Optional[int] = None
    max_daily_orders: Optional[int] = None
    commission_rate: Optional[float] = None
    is_active: Optional[bool] = None
    is_popular: Optional[bool] = None


class ProviderSubscriptionCreate(BaseModel):
    provider_id: str
    package_id: str
    auto_renew: bool = False


class ProviderSubscriptionUpdate(BaseModel):
    status: Optional[str] = None
    auto_renew: Optional[bool] = None
    end_date: Optional[datetime] = None


class CommissionCreate(BaseModel):
    order_id: str
    provider_id: str
    amount: float
    rate: float


class CommissionUpdate(BaseModel):
    status: Optional[str] = None
    paid_at: Optional[datetime] = None


class PayoutCreate(BaseModel):
    provider_id: str
    amount: float
    payment_method: str


class PayoutUpdate(BaseModel):
    status: Optional[str] = None
    processed_at: Optional[datetime] = None
    transaction_reference: Optional[str] = None
