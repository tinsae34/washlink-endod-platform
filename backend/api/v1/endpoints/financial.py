from fastapi import APIRouter, HTTPException, Query, Form
from typing import Optional, List
from beanie import PydanticObjectId
from datetime import datetime, timedelta
from models.mongo_models import (
    Expense, Revenue, ExpenseCategory, ExpenseStatus,
    Payroll, PayrollStatus, Order, Payment, Commission,
    PremiumServiceProvider, StoreLocation
)
import logging

logger = logging.getLogger(__name__)
router = APIRouter()


# =====================================================
# EXPENSE ENDPOINTS
# =====================================================

@router.get("/expenses")
async def get_expenses(
    store_id: Optional[str] = None,
    department_id: Optional[str] = None,
    category: Optional[str] = None,
    status: Optional[str] = None,
    date_from: Optional[str] = None,
    date_to: Optional[str] = None,
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=500),
):
    query = {}
    if store_id:
        query["store_id"] = PydanticObjectId(store_id)
    if department_id:
        query["department_id"] = PydanticObjectId(department_id)
    if category:
        query["category"] = category
    if status:
        query["status"] = status
    if date_from:
        query["date"] = {"$gte": datetime.fromisoformat(date_from)}
    if date_to:
        if "date" in query:
            query["date"]["$lte"] = datetime.fromisoformat(date_to)
        else:
            query["date"] = {"$lte": datetime.fromisoformat(date_to)}

    expenses = await Expense.find(query).skip(skip).limit(limit).sort("-date").to_list()
    results = []
    for e in expenses:
        d = e.dict()
        d["id"] = str(e.id)
        if e.store_id:
            d["store_id"] = str(e.store_id)
        if e.department_id:
            d["department_id"] = str(e.department_id)
        if e.submitted_by:
            d["submitted_by"] = str(e.submitted_by)
        if e.approved_by:
            d["approved_by"] = str(e.approved_by)
        results.append(d)
    return results


@router.post("/expenses")
async def create_expense(
    title: str = Form(...),
    amount: float = Form(...),
    category: str = Form("other"),
    description: Optional[str] = Form(None),
    date: Optional[str] = Form(None),
    vendor: Optional[str] = Form(None),
    store_id: Optional[str] = Form(None),
    department_id: Optional[str] = Form(None),
    notes: Optional[str] = Form(None),
):
    expense = Expense(
        title=title,
        amount=amount,
        category=category,
        description=description,
        date=datetime.fromisoformat(date) if date else datetime.utcnow(),
        vendor=vendor,
        store_id=PydanticObjectId(store_id) if store_id else None,
        department_id=PydanticObjectId(department_id) if department_id else None,
        notes=notes,
    )
    await expense.insert()
    d = expense.dict()
    d["id"] = str(expense.id)
    return d


@router.put("/expenses/{expense_id}")
async def update_expense(
    expense_id: str,
    title: Optional[str] = Form(None),
    amount: Optional[float] = Form(None),
    category: Optional[str] = Form(None),
    description: Optional[str] = Form(None),
    vendor: Optional[str] = Form(None),
    status: Optional[str] = Form(None),
    notes: Optional[str] = Form(None),
):
    expense = await Expense.get(PydanticObjectId(expense_id))
    if not expense:
        raise HTTPException(status_code=404, detail="Expense not found")
    if title is not None:
        expense.title = title
    if amount is not None:
        expense.amount = amount
    if category is not None:
        expense.category = category
    if description is not None:
        expense.description = description
    if vendor is not None:
        expense.vendor = vendor
    if status is not None:
        expense.status = status
    if notes is not None:
        expense.notes = notes
    await expense.save()
    d = expense.dict()
    d["id"] = str(expense.id)
    return d


@router.delete("/expenses/{expense_id}")
async def delete_expense(expense_id: str):
    expense = await Expense.get(PydanticObjectId(expense_id))
    if not expense:
        raise HTTPException(status_code=404, detail="Expense not found")
    await expense.delete()
    return {"message": "Expense deleted"}


# =====================================================
# REVENUE ENDPOINTS
# =====================================================

@router.get("/revenues")
async def get_revenues(
    store_id: Optional[str] = None,
    source: Optional[str] = None,
    date_from: Optional[str] = None,
    date_to: Optional[str] = None,
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=500),
):
    query = {}
    if store_id:
        query["store_id"] = PydanticObjectId(store_id)
    if source:
        query["source"] = source
    if date_from:
        query["date"] = {"$gte": datetime.fromisoformat(date_from)}
    if date_to:
        if "date" in query:
            query["date"]["$lte"] = datetime.fromisoformat(date_to)
        else:
            query["date"] = {"$lte": datetime.fromisoformat(date_to)}

    revenues = await Revenue.find(query).skip(skip).limit(limit).sort("-date").to_list()
    results = []
    for r in revenues:
        d = r.dict()
        d["id"] = str(r.id)
        if r.store_id:
            d["store_id"] = str(r.store_id)
        if r.order_id:
            d["order_id"] = str(r.order_id)
        if r.provider_id:
            d["provider_id"] = str(r.provider_id)
        results.append(d)
    return results


@router.post("/revenues")
async def create_revenue(
    source: str = Form(...),
    amount: float = Form(...),
    description: Optional[str] = Form(None),
    date: Optional[str] = Form(None),
    store_id: Optional[str] = Form(None),
    payment_method: Optional[str] = Form(None),
    notes: Optional[str] = Form(None),
):
    revenue = Revenue(
        source=source,
        amount=amount,
        description=description,
        date=datetime.fromisoformat(date) if date else datetime.utcnow(),
        store_id=PydanticObjectId(store_id) if store_id else None,
        payment_method=payment_method,
        notes=notes,
    )
    await revenue.insert()
    d = revenue.dict()
    d["id"] = str(revenue.id)
    return d


@router.delete("/revenues/{revenue_id}")
async def delete_revenue(revenue_id: str):
    revenue = await Revenue.get(PydanticObjectId(revenue_id))
    if not revenue:
        raise HTTPException(status_code=404, detail="Revenue not found")
    await revenue.delete()
    return {"message": "Revenue deleted"}


# =====================================================
# FINANCIAL DASHBOARD / SUMMARY
# =====================================================

@router.get("/dashboard")
async def get_financial_dashboard(
    store_id: Optional[str] = None,
    period: str = Query("month", regex="^(week|month|quarter|year)$"),
):
    now = datetime.utcnow()
    if period == "week":
        start_date = now - timedelta(days=7)
    elif period == "month":
        start_date = now - timedelta(days=30)
    elif period == "quarter":
        start_date = now - timedelta(days=90)
    else:
        start_date = now - timedelta(days=365)

    date_query = {"date": {"$gte": start_date, "$lte": now}}
    if store_id:
        date_query["store_id"] = PydanticObjectId(store_id)

    # Expenses
    expenses = await Expense.find(date_query).to_list()
    total_expenses = sum(e.amount for e in expenses)
    expense_by_category = {}
    for e in expenses:
        cat = e.category if isinstance(e.category, str) else e.category.value
        expense_by_category[cat] = expense_by_category.get(cat, 0) + e.amount

    # Revenue
    revenue_query = {"date": {"$gte": start_date, "$lte": now}}
    if store_id:
        revenue_query["store_id"] = PydanticObjectId(store_id)
    revenues = await Revenue.find(revenue_query).to_list()
    total_revenue = sum(r.amount for r in revenues)
    revenue_by_source = {}
    for r in revenues:
        revenue_by_source[r.source] = revenue_by_source.get(r.source, 0) + r.amount

    # Payroll
    payroll_query = {"period_start": {"$gte": start_date}}
    if store_id:
        payroll_query["store_id"] = PydanticObjectId(store_id)
    payrolls = await Payroll.find(payroll_query).to_list()
    total_payroll_gross = sum(p.gross_pay for p in payrolls)
    total_payroll_net = sum(p.net_pay for p in payrolls)
    payroll_paid = sum(p.net_pay for p in payrolls if p.status == "paid")
    payroll_pending = sum(p.net_pay for p in payrolls if p.status in ["draft", "pending_approval", "approved"])

    # Orders revenue (from orders)
    order_query = {"created_at": {"$gte": start_date}}
    orders = await Order.find(order_query).to_list()
    total_order_revenue = sum(o.subtotal for o in orders)
    total_orders = len(orders)
    completed_orders = len([o for o in orders if o.status.value == "completed"])

    # Commissions
    commission_query = {"created_at": {"$gte": start_date}}
    commissions = await Commission.find(commission_query).to_list()
    total_commission_earned = sum(c.platform_commission for c in commissions)
    total_provider_payouts = sum(c.provider_share for c in commissions)

    # Premium providers stats
    premium_providers = await PremiumServiceProvider.find(
        PremiumServiceProvider.is_active == True
    ).to_list()

    top_providers = sorted(premium_providers, key=lambda p: p.total_revenue, reverse=True)[:3]
    top_3_providers = [
        {
            "id": str(p.id),
            "company_name": p.company_name,
            "total_revenue": p.total_revenue,
            "total_orders": p.total_orders_completed,
            "commission_rate": p.commission_rate,
            "rating": p.rating,
        }
        for p in top_providers
    ]

    net_profit = total_revenue + total_order_revenue + total_commission_earned - total_expenses - total_payroll_net

    return {
        "period": period,
        "start_date": start_date.isoformat(),
        "end_date": now.isoformat(),
        "summary": {
            "total_revenue": total_revenue,
            "total_order_revenue": total_order_revenue,
            "total_commission_earned": total_commission_earned,
            "total_expenses": total_expenses,
            "total_payroll_gross": total_payroll_gross,
            "total_payroll_net": total_payroll_net,
            "payroll_paid": payroll_paid,
            "payroll_pending": payroll_pending,
            "net_profit": net_profit,
            "total_orders": total_orders,
            "completed_orders": completed_orders,
            "total_provider_payouts": total_provider_payouts,
        },
        "expense_by_category": expense_by_category,
        "revenue_by_source": revenue_by_source,
        "top_3_premium_providers": top_3_providers,
    }
