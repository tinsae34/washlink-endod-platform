"""
Seed script: Insert the Washlink GCS Inventory List into the Asset management system.

Usage (run from the backend/ directory):
    python seed_inventory_assets.py

All items are seeded as condition=new, status=active, store_name="Washlink HQ".
Re-running is safe — items with the same asset_tag are skipped.
"""

import asyncio
from datetime import datetime
from dotenv import load_dotenv

load_dotenv()

from database import connect_to_mongo
from models.mongo_models import Asset, AssetCategory, AssetStatus, AssetCondition

# ─── Inventory data from Washlink GCS Inventory List ───────────────────────────
# Fields: (asset_tag, name, description, category, quantity, purchase_price)
INVENTORY = [
    # ── Managerial Chairs ──────────────────────────────────────────────────────
    ("WLMC001", "Managerial Chair Large Size",  "Managerial Chair Large Size",  AssetCategory.FURNITURE,  1, 11500.0),
    ("WLMC002", "Managerial Chair Medium Size", "Managerial Chair Medium Size", AssetCategory.FURNITURE,  1,  9500.0),
    ("WLMC003", "Managerial Chair Medium Size", "Managerial Chair Medium Size", AssetCategory.FURNITURE,  1,  9500.0),

    # ── Staff Chairs ───────────────────────────────────────────────────────────
    ("WLSC001",  "Staff Chair", "Staff Chair", AssetCategory.FURNITURE, 1, 4000.0),
    ("WLSC002",  "Staff Chair", "Staff Chair", AssetCategory.FURNITURE, 1, 4000.0),
    ("WLSC003",  "Staff Chair", "Staff Chair", AssetCategory.FURNITURE, 1, 4000.0),
    ("WLSC004",  "Staff Chair", "Staff Chair", AssetCategory.FURNITURE, 1, 4000.0),
    ("WLSC005",  "Staff Chair", "Staff Chair", AssetCategory.FURNITURE, 1, 4000.0),
    ("WLSC006",  "Staff Chair", "Staff Chair", AssetCategory.FURNITURE, 1, 4000.0),
    ("WLSC007",  "Staff Chair", "Staff Chair", AssetCategory.FURNITURE, 1, 4000.0),
    ("WLSC008",  "Staff Chair", "Staff Chair", AssetCategory.FURNITURE, 1, 4000.0),
    ("WLSC009",  "Staff Chair", "Staff Chair", AssetCategory.FURNITURE, 1, 4000.0),
    ("WLSC010",  "Staff Chair", "Staff Chair", AssetCategory.FURNITURE, 1, 4000.0),
    ("WLSC011",  "Staff Chair", "Staff Chair", AssetCategory.FURNITURE, 1, 4000.0),
    ("WLSC012",  "Staff Chair", "Staff Chair", AssetCategory.FURNITURE, 1, 4000.0),

    # ── Television ────────────────────────────────────────────────────────────
    ("WLTV001", "Leader Television", "Leader Television", AssetCategory.OTHER, 1, 31000.0),

    # ── Printer ───────────────────────────────────────────────────────────────
    ("WLPR001", "Epson Printer L3011 Series", "Epson printer L3011 Series", AssetCategory.PRINTER, 1, 36000.0),

    # ── Generator ─────────────────────────────────────────────────────────────
    ("WLGR001", "Tiger Generator", "Tiger Generator", AssetCategory.GENERATOR, 1, 23000.0),

    # ── Computers ─────────────────────────────────────────────────────────────
    ("WLPC001", "Dell Core i7 10th Gen",              "Dell core I7, 10th generation",             AssetCategory.COMPUTER, 1, 90000.0),
    ("WLPC002", "Lenovo ThinkPad Core i7 8th Gen",    "Lenovo Thinkpad core I7, 8th generation",   AssetCategory.LAPTOP,   1, 40000.0),
    ("WLPC003", "Lenovo ThinkPad Core i3 4th Gen",    "Lenovo Thinkpad core I3, 4th generation",   AssetCategory.LAPTOP,   1, 17000.0),
    ("WLPC004", "Dell Core i3 4th Gen",               "Dell core I3, 4th generation",              AssetCategory.COMPUTER, 1, 18000.0),
    ("WLPC005", "Acer Core i3 4th Gen",               "Acer core I3, 4th generation",              AssetCategory.COMPUTER, 1, 12000.0),
    ("WLPC006", "Dell Desktop Core i3",               "DELL Desktop core i3",                      AssetCategory.COMPUTER, 1,  7500.0),

    # ── Tables ────────────────────────────────────────────────────────────────
    ("WLT001", "Conference Table",    "Conference table (large)",  AssetCategory.FURNITURE, 1, 25000.0),
    ("WLT002", "Conference Table",    "Conference table (large)",  AssetCategory.FURNITURE, 1, 25000.0),
    ("WLT003", "Managerial Table",    "Managerial Table",          AssetCategory.FURNITURE, 1, 20000.0),
    ("WLT004", "Small Sized Table",   "Small sized Table",         AssetCategory.FURNITURE, 1,  8000.0),

    # ── Shelves ───────────────────────────────────────────────────────────────
    ("WLS-001", "Document Shelf",       "Document shelf",          AssetCategory.FURNITURE, 1, 12000.0),
    ("WLS-002", "Small Items Treasury", "Small Items Treasury",    AssetCategory.FURNITURE, 1,  6000.0),
]

STORE_NAME  = "Washlink HQ"
DEPARTMENT  = "General"

# ─── Main ──────────────────────────────────────────────────────────────────────
async def seed():
    await connect_to_mongo()

    total   = len(INVENTORY)
    created = 0
    skipped = 0

    print(f"Seeding {total} inventory items into Asset management...\n")

    for asset_tag, name, description, category, quantity, price in INVENTORY:
        existing = await Asset.find_one({"asset_tag": asset_tag})
        if existing:
            print(f"  SKIP   [{asset_tag}] '{name}' — already exists")
            skipped += 1
            continue

        asset = Asset(
            asset_tag=asset_tag,
            name=name,
            description=description,
            category=category,
            quantity=quantity,
            purchase_price=price,
            status=AssetStatus.ACTIVE,
            condition=AssetCondition.NEW,
            store_name=STORE_NAME,
            department=DEPARTMENT,
            unit="piece",
            is_active=True,
        )

        await asset.insert()
        created += 1
        print(f"  OK     [{asset_tag}] '{name}' — {category.value} — ETB {price:,.0f}")

    subtotal = sum(p for *_, q, p in INVENTORY)
    print(f"\n{'='*55}")
    print(f"Done.")
    print(f"  Created : {created}")
    print(f"  Skipped : {skipped}")
    print(f"  Subtotal: ETB {subtotal:,.0f}")

if __name__ == "__main__":
    asyncio.run(seed())
