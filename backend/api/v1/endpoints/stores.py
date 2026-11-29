from fastapi import APIRouter, HTTPException, Query, Form
from typing import Optional, List
from beanie import PydanticObjectId
from datetime import datetime
from models.mongo_models import StoreLocation, StoreStatus, Staff, StaffStatus
import logging

logger = logging.getLogger(__name__)
router = APIRouter()


def store_to_dict(store: StoreLocation) -> dict:
    d = store.dict()
    d["id"] = str(store.id)
    if store.manager_staff_id:
        d["manager_staff_id"] = str(store.manager_staff_id)
    return d


@router.get("", response_model=List[dict])
async def get_stores(
    status: Optional[str] = None,
    city: Optional[str] = None,
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=500),
):
    query = {}
    if status:
        query["status"] = status
    if city:
        query["city"] = city
    stores = await StoreLocation.find(query).skip(skip).limit(limit).sort("-created_at").to_list()
    results = []
    for store in stores:
        d = store_to_dict(store)
        staff_count = await Staff.find(
            Staff.store_id == store.id,
            Staff.status == StaffStatus.ACTIVE
        ).count()
        d["active_staff_count"] = staff_count
        results.append(d)
    return results


@router.get("/stats")
async def get_store_stats():
    total = await StoreLocation.find().count()
    active = await StoreLocation.find(StoreLocation.status == StoreStatus.ACTIVE).count()
    inactive = await StoreLocation.find(StoreLocation.status == StoreStatus.INACTIVE).count()
    maintenance = await StoreLocation.find(StoreLocation.status == StoreStatus.MAINTENANCE).count()

    stores = await StoreLocation.find(StoreLocation.status == StoreStatus.ACTIVE).to_list()
    total_revenue = sum(s.total_revenue for s in stores)
    total_expenses = sum(s.total_expenses for s in stores)
    total_capacity = sum(s.max_daily_orders for s in stores)

    return {
        "total": total,
        "active": active,
        "inactive": inactive,
        "maintenance": maintenance,
        "total_revenue": total_revenue,
        "total_expenses": total_expenses,
        "total_capacity": total_capacity,
    }


@router.get("/{store_id}")
async def get_store_by_id(store_id: str):
    store = await StoreLocation.get(PydanticObjectId(store_id))
    if not store:
        raise HTTPException(status_code=404, detail="Store not found")
    d = store_to_dict(store)
    staff_count = await Staff.find(
        Staff.store_id == store.id,
        Staff.status == StaffStatus.ACTIVE
    ).count()
    d["active_staff_count"] = staff_count
    return d


@router.post("")
async def create_store(
    name: str = Form(...),
    code: str = Form(...),
    address: str = Form(...),
    city: str = Form(...),
    latitude: float = Form(...),
    longitude: float = Form(...),
    description: Optional[str] = Form(None),
    store_type: str = Form("branch"),
    phone_number: Optional[str] = Form(None),
    email: Optional[str] = Form(None),
    sub_city: Optional[str] = Form(None),
    service_radius: float = Form(10.0),
    is_24_hours: bool = Form(False),
    max_daily_orders: int = Form(100),
    washing_machines_count: int = Form(0),
    dryers_count: int = Form(0),
    monthly_rent: float = Form(0.0),
    monthly_utilities: float = Form(0.0),
    monthly_target_revenue: float = Form(0.0),
    manager_staff_id: Optional[str] = Form(None),
):
    existing = await StoreLocation.find_one({"$or": [{"name": name}, {"code": code}]})
    if existing:
        raise HTTPException(status_code=400, detail="Store with this name or code already exists")

    store = StoreLocation(
        name=name,
        code=code,
        address=address,
        city=city,
        latitude=latitude,
        longitude=longitude,
        description=description,
        store_type=store_type,
        phone_number=phone_number,
        email=email,
        sub_city=sub_city,
        service_radius=service_radius,
        is_24_hours=is_24_hours,
        max_daily_orders=max_daily_orders,
        washing_machines_count=washing_machines_count,
        dryers_count=dryers_count,
        monthly_rent=monthly_rent,
        monthly_utilities=monthly_utilities,
        monthly_target_revenue=monthly_target_revenue,
        manager_staff_id=PydanticObjectId(manager_staff_id) if manager_staff_id else None,
    )
    await store.insert()
    return store_to_dict(store)


@router.put("/{store_id}")
async def update_store(
    store_id: str,
    name: Optional[str] = Form(None),
    code: Optional[str] = Form(None),
    address: Optional[str] = Form(None),
    city: Optional[str] = Form(None),
    latitude: Optional[float] = Form(None),
    longitude: Optional[float] = Form(None),
    description: Optional[str] = Form(None),
    store_type: Optional[str] = Form(None),
    phone_number: Optional[str] = Form(None),
    email: Optional[str] = Form(None),
    sub_city: Optional[str] = Form(None),
    service_radius: Optional[float] = Form(None),
    is_24_hours: Optional[bool] = Form(None),
    max_daily_orders: Optional[int] = Form(None),
    washing_machines_count: Optional[int] = Form(None),
    dryers_count: Optional[int] = Form(None),
    monthly_rent: Optional[float] = Form(None),
    monthly_utilities: Optional[float] = Form(None),
    monthly_target_revenue: Optional[float] = Form(None),
    manager_staff_id: Optional[str] = Form(None),
    status: Optional[str] = Form(None),
):
    store = await StoreLocation.get(PydanticObjectId(store_id))
    if not store:
        raise HTTPException(status_code=404, detail="Store not found")

    for field, value in [
        ("name", name), ("code", code), ("address", address), ("city", city),
        ("description", description), ("store_type", store_type),
        ("phone_number", phone_number), ("email", email), ("sub_city", sub_city),
        ("status", status),
    ]:
        if value is not None:
            setattr(store, field, value)

    for field, value in [
        ("latitude", latitude), ("longitude", longitude), ("service_radius", service_radius),
        ("monthly_rent", monthly_rent), ("monthly_utilities", monthly_utilities),
        ("monthly_target_revenue", monthly_target_revenue),
    ]:
        if value is not None:
            setattr(store, field, value)

    for field, value in [
        ("max_daily_orders", max_daily_orders), ("washing_machines_count", washing_machines_count),
        ("dryers_count", dryers_count),
    ]:
        if value is not None:
            setattr(store, field, value)

    if is_24_hours is not None:
        store.is_24_hours = is_24_hours
    if manager_staff_id is not None:
        store.manager_staff_id = PydanticObjectId(manager_staff_id) if manager_staff_id else None

    await store.save()
    return store_to_dict(store)


@router.delete("/{store_id}")
async def delete_store(store_id: str):
    store = await StoreLocation.get(PydanticObjectId(store_id))
    if not store:
        raise HTTPException(status_code=404, detail="Store not found")
    staff_count = await Staff.find(Staff.store_id == store.id).count()
    if staff_count > 0:
        raise HTTPException(status_code=400, detail=f"Cannot delete store with {staff_count} assigned staff")
    await store.delete()
    return {"message": "Store deleted"}
