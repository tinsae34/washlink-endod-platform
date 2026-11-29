from fastapi import APIRouter, HTTPException, Query
from typing import Optional, List
from beanie import PydanticObjectId
from models.mongo_models import Asset, AssetCategory, AssetStatus, AssetCondition
from datetime import datetime
import random
import string
import json

router = APIRouter()


def generate_asset_tag() -> str:
    """Generate a unique asset tag like AST-A3X9K2"""
    chars = string.ascii_uppercase + string.digits
    suffix = ''.join(random.choices(chars, k=6))
    return f"AST-{suffix}"


# ─── CRUD ────────────────────────────────────────────────────────

@router.get("/", response_model=List[dict])
async def list_assets(
    category: Optional[str] = None,
    status: Optional[str] = None,
    condition: Optional[str] = None,
    store_id: Optional[str] = None,
    search: Optional[str] = None,
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=500),
):
    query = {"is_active": True}
    if category:
        query["category"] = category
    if status:
        query["status"] = status
    if condition:
        query["condition"] = condition
    if store_id:
        query["store_id"] = PydanticObjectId(store_id)
    if search:
        query["$or"] = [
            {"name": {"$regex": search, "$options": "i"}},
            {"asset_tag": {"$regex": search, "$options": "i"}},
            {"brand": {"$regex": search, "$options": "i"}},
            {"serial_number": {"$regex": search, "$options": "i"}},
        ]

    assets = await Asset.find(query).sort("-created_at").skip(skip).limit(limit).to_list()
    # Use model_dump_json to properly serialize PydanticObjectId, then parse back to dict
    return [json.loads(a.model_dump_json()) for a in assets]


@router.get("/stats")
async def get_asset_stats():
    all_assets = await Asset.find({"is_active": True}).to_list()

    total = len(all_assets)
    total_value = sum(a.purchase_price or 0 for a in all_assets)
    total_quantity = sum(a.quantity for a in all_assets)

    by_category = {}
    by_status = {}
    by_condition = {}
    by_store = {}

    for a in all_assets:
        cat = a.category.value if a.category else "other"
        by_category[cat] = by_category.get(cat, 0) + a.quantity

        st = a.status.value if a.status else "active"
        by_status[st] = by_status.get(st, 0) + a.quantity

        cond = a.condition.value if a.condition else "good"
        by_condition[cond] = by_condition.get(cond, 0) + a.quantity

        store = a.store_name or "Unassigned"
        by_store[store] = by_store.get(store, 0) + a.quantity

    needs_maintenance = len([
        a for a in all_assets
        if a.next_maintenance_date and a.next_maintenance_date <= datetime.utcnow()
    ])

    warranty_expiring = len([
        a for a in all_assets
        if a.warranty_expiry and a.warranty_expiry <= datetime.utcnow()
    ])

    return {
        "total_assets": total,
        "total_quantity": total_quantity,
        "total_value": total_value,
        "needs_maintenance": needs_maintenance,
        "warranty_expired": warranty_expiring,
        "in_repair": by_status.get("in_repair", 0),
        "by_category": [{"name": k, "count": v} for k, v in sorted(by_category.items(), key=lambda x: -x[1])],
        "by_status": [{"name": k, "count": v} for k, v in by_status.items()],
        "by_condition": [{"name": k, "count": v} for k, v in by_condition.items()],
        "by_store": [{"name": k, "count": v} for k, v in sorted(by_store.items(), key=lambda x: -x[1])],
    }


@router.get("/{asset_id}")
async def get_asset(asset_id: PydanticObjectId):
    asset = await Asset.get(asset_id)
    if not asset:
        raise HTTPException(status_code=404, detail="Asset not found")
    return json.loads(asset.model_dump_json())


@router.post("/", response_model=dict)
async def create_asset(data: dict):
    tag = data.get("asset_tag") or generate_asset_tag()
    # Ensure unique tag
    existing = await Asset.find_one({"asset_tag": tag})
    while existing:
        tag = generate_asset_tag()
        existing = await Asset.find_one({"asset_tag": tag})

    data["asset_tag"] = tag
    asset = Asset(**data)
    await asset.insert()
    return json.loads(asset.model_dump_json())


@router.put("/{asset_id}", response_model=dict)
async def update_asset(asset_id: PydanticObjectId, data: dict):
    asset = await Asset.get(asset_id)
    if not asset:
        raise HTTPException(status_code=404, detail="Asset not found")

    for key, value in data.items():
        if key not in ("id", "_id", "created_at"):
            setattr(asset, key, value)

    await asset.save()
    return json.loads(asset.model_dump_json())


@router.delete("/{asset_id}")
async def delete_asset(asset_id: PydanticObjectId):
    asset = await Asset.get(asset_id)
    if not asset:
        raise HTTPException(status_code=404, detail="Asset not found")
    asset.is_active = False
    await asset.save()
    return {"message": "Asset deleted"}


# ─── Bulk operations ─────────────────────────────────────────────

@router.post("/bulk-update-status")
async def bulk_update_status(data: dict):
    asset_ids = data.get("asset_ids", [])
    new_status = data.get("status")
    if not asset_ids or not new_status:
        raise HTTPException(status_code=400, detail="asset_ids and status required")

    count = 0
    for aid in asset_ids:
        asset = await Asset.get(PydanticObjectId(aid))
        if asset:
            asset.status = new_status
            await asset.save()
            count += 1
    return {"updated": count}


# ─── Categories & Enums ──────────────────────────────────────────

@router.get("/enums/categories")
async def get_categories():
    return [e.value for e in AssetCategory]


@router.get("/enums/statuses")
async def get_statuses():
    return [e.value for e in AssetStatus]


@router.get("/enums/conditions")
async def get_conditions():
    return [e.value for e in AssetCondition]
