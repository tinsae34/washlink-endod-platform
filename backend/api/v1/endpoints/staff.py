from fastapi import APIRouter, HTTPException, Query, Form
from typing import Optional, List
from beanie import PydanticObjectId
from datetime import datetime
from models.mongo_models import (
    Staff, Department, Attendance, Payroll,
    StaffRole, StaffStatus, EmploymentType, ShiftType,
    AttendanceStatus, LeaveType, PayrollStatus,
    SalaryStructure, BankInfo, EmergencyContact
)
import logging

logger = logging.getLogger(__name__)
router = APIRouter()


# =====================================================
# DEPARTMENT ENDPOINTS
# =====================================================

@router.get("/departments", response_model=List[dict])
async def get_departments(
    is_active: Optional[bool] = None,
    store_id: Optional[str] = None,
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=500),
):
    query = {}
    if is_active is not None:
        query["is_active"] = is_active
    if store_id:
        query["store_id"] = PydanticObjectId(store_id)
    departments = await Department.find(query).skip(skip).limit(limit).to_list()
    results = []
    for dept in departments:
        d = dept.dict()
        d["id"] = str(dept.id)
        if dept.store_id:
            d["store_id"] = str(dept.store_id)
        if dept.head_staff_id:
            d["head_staff_id"] = str(dept.head_staff_id)
        results.append(d)
    return results


@router.post("/departments")
async def create_department(
    name: str = Form(...),
    description: Optional[str] = Form(None),
    store_id: Optional[str] = Form(None),
    budget_monthly: float = Form(0.0),
):
    existing = await Department.find_one(Department.name == name)
    if existing:
        raise HTTPException(status_code=400, detail="Department name already exists")
    dept = Department(
        name=name,
        description=description,
        store_id=PydanticObjectId(store_id) if store_id else None,
        budget_monthly=budget_monthly,
    )
    await dept.insert()
    result = dept.dict()
    result["id"] = str(dept.id)
    return result


@router.put("/departments/{dept_id}")
async def update_department(
    dept_id: str,
    name: Optional[str] = Form(None),
    description: Optional[str] = Form(None),
    store_id: Optional[str] = Form(None),
    budget_monthly: Optional[float] = Form(None),
    head_staff_id: Optional[str] = Form(None),
    is_active: Optional[bool] = Form(None),
):
    dept = await Department.get(PydanticObjectId(dept_id))
    if not dept:
        raise HTTPException(status_code=404, detail="Department not found")
    if name is not None:
        dept.name = name
    if description is not None:
        dept.description = description
    if store_id is not None:
        dept.store_id = PydanticObjectId(store_id) if store_id else None
    if budget_monthly is not None:
        dept.budget_monthly = budget_monthly
    if head_staff_id is not None:
        dept.head_staff_id = PydanticObjectId(head_staff_id) if head_staff_id else None
    if is_active is not None:
        dept.is_active = is_active
    await dept.save()
    result = dept.dict()
    result["id"] = str(dept.id)
    return result


@router.delete("/departments/{dept_id}")
async def delete_department(dept_id: str):
    dept = await Department.get(PydanticObjectId(dept_id))
    if not dept:
        raise HTTPException(status_code=404, detail="Department not found")
    staff_count = await Staff.find(Staff.department_id == dept.id).count()
    if staff_count > 0:
        raise HTTPException(status_code=400, detail=f"Cannot delete department with {staff_count} staff members")
    await dept.delete()
    return {"message": "Department deleted"}


# =====================================================
# STAFF ENDPOINTS
# =====================================================

def staff_to_dict(staff: Staff) -> dict:
    d = staff.dict()
    d["id"] = str(staff.id)
    d["full_name"] = staff.full_name
    d["gross_salary"] = staff.gross_salary
    d["net_salary"] = staff.net_salary
    if staff.department_id:
        d["department_id"] = str(staff.department_id)
    if staff.store_id:
        d["store_id"] = str(staff.store_id)
    return d


@router.get("", response_model=List[dict])
async def get_staff(
    status: Optional[str] = None,
    department_id: Optional[str] = None,
    store_id: Optional[str] = None,
    staff_role: Optional[str] = None,
    employment_type: Optional[str] = None,
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=500),
):
    query = {}
    if status:
        query["status"] = status
    if department_id:
        query["department_id"] = PydanticObjectId(department_id)
    if store_id:
        query["store_id"] = PydanticObjectId(store_id)
    if staff_role:
        query["staff_role"] = staff_role
    if employment_type:
        query["employment_type"] = employment_type
    staff_list = await Staff.find(query).skip(skip).limit(limit).sort("-created_at").to_list()
    return [staff_to_dict(s) for s in staff_list]


@router.get("/stats")
async def get_staff_stats():
    total = await Staff.find().count()
    active = await Staff.find(Staff.status == StaffStatus.ACTIVE).count()
    on_leave = await Staff.find(Staff.status == StaffStatus.ON_LEAVE).count()
    suspended = await Staff.find(Staff.status == StaffStatus.SUSPENDED).count()
    terminated = await Staff.find(Staff.status == StaffStatus.TERMINATED).count()
    probation = await Staff.find(Staff.status == StaffStatus.PROBATION).count()

    departments = await Department.find(Department.is_active == True).to_list()
    dept_stats = []
    for dept in departments:
        count = await Staff.find(Staff.department_id == dept.id, Staff.status == StaffStatus.ACTIVE).count()
        dept_stats.append({"name": dept.name, "id": str(dept.id), "staff_count": count})

    all_staff = await Staff.find(Staff.status == StaffStatus.ACTIVE).to_list()
    total_payroll = sum(s.gross_salary for s in all_staff)

    return {
        "total": total,
        "active": active,
        "on_leave": on_leave,
        "suspended": suspended,
        "terminated": terminated,
        "probation": probation,
        "departments": dept_stats,
        "total_monthly_payroll": total_payroll,
    }


@router.get("/{staff_id}")
async def get_staff_by_id(staff_id: str):
    staff = await Staff.get(PydanticObjectId(staff_id))
    if not staff:
        raise HTTPException(status_code=404, detail="Staff not found")
    return staff_to_dict(staff)


@router.post("")
async def create_staff(
    first_name: str = Form(...),
    last_name: str = Form(...),
    email: str = Form(...),
    phone_number: str = Form(...),
    employee_id: str = Form(...),
    staff_role: str = Form("cleaner"),
    employment_type: str = Form("full_time"),
    shift: str = Form("morning"),
    department_id: Optional[str] = Form(None),
    store_id: Optional[str] = Form(None),
    date_of_birth: Optional[str] = Form(None),
    gender: Optional[str] = Form(None),
    national_id: Optional[str] = Form(None),
    address: Optional[str] = Form(None),
    city: Optional[str] = Form(None),
    base_salary: float = Form(0.0),
    housing_allowance: float = Form(0.0),
    transport_allowance: float = Form(0.0),
    meal_allowance: float = Form(0.0),
    tax_rate: float = Form(0.0),
    pension_rate: float = Form(0.0),
    bank_name: Optional[str] = Form(None),
    account_number: Optional[str] = Form(None),
    account_holder: Optional[str] = Form(None),
    emergency_name: Optional[str] = Form(None),
    emergency_phone: Optional[str] = Form(None),
    emergency_relationship: Optional[str] = Form(None),
):
    existing = await Staff.find_one({"$or": [{"email": email}, {"phone_number": phone_number}, {"employee_id": employee_id}]})
    if existing:
        raise HTTPException(status_code=400, detail="Staff with this email, phone or employee ID already exists")

    salary = SalaryStructure(
        base_salary=base_salary,
        housing_allowance=housing_allowance,
        transport_allowance=transport_allowance,
        meal_allowance=meal_allowance,
        tax_rate=tax_rate,
        pension_rate=pension_rate,
    )

    bank_info = None
    if bank_name and account_number:
        bank_info = BankInfo(bank_name=bank_name, account_number=account_number, account_holder=account_holder or f"{first_name} {last_name}")

    emergency_contact = None
    if emergency_name and emergency_phone:
        emergency_contact = EmergencyContact(name=emergency_name, phone_number=emergency_phone, relationship=emergency_relationship or "")

    staff = Staff(
        first_name=first_name,
        last_name=last_name,
        email=email,
        phone_number=phone_number,
        employee_id=employee_id,
        staff_role=staff_role,
        employment_type=employment_type,
        shift=shift,
        department_id=PydanticObjectId(department_id) if department_id else None,
        store_id=PydanticObjectId(store_id) if store_id else None,
        date_of_birth=datetime.fromisoformat(date_of_birth) if date_of_birth else None,
        gender=gender,
        national_id=national_id,
        address=address,
        city=city,
        salary=salary,
        bank_info=bank_info,
        emergency_contact=emergency_contact,
    )
    await staff.insert()
    return staff_to_dict(staff)


@router.put("/{staff_id}")
async def update_staff(
    staff_id: str,
    first_name: Optional[str] = Form(None),
    last_name: Optional[str] = Form(None),
    email: Optional[str] = Form(None),
    phone_number: Optional[str] = Form(None),
    staff_role: Optional[str] = Form(None),
    employment_type: Optional[str] = Form(None),
    shift: Optional[str] = Form(None),
    status: Optional[str] = Form(None),
    department_id: Optional[str] = Form(None),
    store_id: Optional[str] = Form(None),
    base_salary: Optional[float] = Form(None),
    housing_allowance: Optional[float] = Form(None),
    transport_allowance: Optional[float] = Form(None),
    meal_allowance: Optional[float] = Form(None),
    performance_bonus: Optional[float] = Form(None),
    tax_rate: Optional[float] = Form(None),
    pension_rate: Optional[float] = Form(None),
    other_deductions: Optional[float] = Form(None),
    bank_name: Optional[str] = Form(None),
    account_number: Optional[str] = Form(None),
    account_holder: Optional[str] = Form(None),
    notes: Optional[str] = Form(None),
):
    staff = await Staff.get(PydanticObjectId(staff_id))
    if not staff:
        raise HTTPException(status_code=404, detail="Staff not found")

    if first_name is not None:
        staff.first_name = first_name
    if last_name is not None:
        staff.last_name = last_name
    if email is not None:
        staff.email = email
    if phone_number is not None:
        staff.phone_number = phone_number
    if staff_role is not None:
        staff.staff_role = staff_role
    if employment_type is not None:
        staff.employment_type = employment_type
    if shift is not None:
        staff.shift = shift
    if status is not None:
        staff.status = status
    if department_id is not None:
        staff.department_id = PydanticObjectId(department_id) if department_id else None
    if store_id is not None:
        staff.store_id = PydanticObjectId(store_id) if store_id else None
    if notes is not None:
        staff.notes = notes

    # Update salary fields
    if base_salary is not None:
        staff.salary.base_salary = base_salary
    if housing_allowance is not None:
        staff.salary.housing_allowance = housing_allowance
    if transport_allowance is not None:
        staff.salary.transport_allowance = transport_allowance
    if meal_allowance is not None:
        staff.salary.meal_allowance = meal_allowance
    if performance_bonus is not None:
        staff.salary.performance_bonus = performance_bonus
    if tax_rate is not None:
        staff.salary.tax_rate = tax_rate
    if pension_rate is not None:
        staff.salary.pension_rate = pension_rate
    if other_deductions is not None:
        staff.salary.other_deductions = other_deductions

    # Update bank info
    if bank_name is not None and account_number is not None:
        staff.bank_info = BankInfo(
            bank_name=bank_name,
            account_number=account_number,
            account_holder=account_holder or staff.full_name,
        )

    await staff.save()
    return staff_to_dict(staff)


@router.delete("/{staff_id}")
async def delete_staff(staff_id: str):
    staff = await Staff.get(PydanticObjectId(staff_id))
    if not staff:
        raise HTTPException(status_code=404, detail="Staff not found")
    await staff.delete()
    return {"message": "Staff deleted"}


# =====================================================
# ATTENDANCE ENDPOINTS
# =====================================================

@router.get("/attendance/list")
async def get_attendance(
    staff_id: Optional[str] = None,
    store_id: Optional[str] = None,
    status: Optional[str] = None,
    date_from: Optional[str] = None,
    date_to: Optional[str] = None,
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=500),
):
    query = {}
    if staff_id:
        query["staff_id"] = PydanticObjectId(staff_id)
    if store_id:
        query["store_id"] = PydanticObjectId(store_id)
    if status:
        query["status"] = status
    if date_from:
        query["date"] = {"$gte": datetime.fromisoformat(date_from)}
    if date_to:
        if "date" in query:
            query["date"]["$lte"] = datetime.fromisoformat(date_to)
        else:
            query["date"] = {"$lte": datetime.fromisoformat(date_to)}

    records = await Attendance.find(query).skip(skip).limit(limit).sort("-date").to_list()
    results = []
    for r in records:
        d = r.dict()
        d["id"] = str(r.id)
        d["staff_id"] = str(r.staff_id)
        if r.store_id:
            d["store_id"] = str(r.store_id)
        if r.approved_by:
            d["approved_by"] = str(r.approved_by)
        # Enrich with staff name
        staff = await Staff.get(r.staff_id)
        d["staff_name"] = staff.full_name if staff else "Unknown"
        results.append(d)
    return results


@router.post("/attendance")
async def create_attendance(
    staff_id: str = Form(...),
    date: str = Form(...),
    status: str = Form("present"),
    check_in: Optional[str] = Form(None),
    check_out: Optional[str] = Form(None),
    hours_worked: float = Form(0.0),
    overtime_hours: float = Form(0.0),
    leave_type: Optional[str] = Form(None),
    store_id: Optional[str] = Form(None),
    notes: Optional[str] = Form(None),
):
    record = Attendance(
        staff_id=PydanticObjectId(staff_id),
        store_id=PydanticObjectId(store_id) if store_id else None,
        date=datetime.fromisoformat(date),
        check_in=datetime.fromisoformat(check_in) if check_in else None,
        check_out=datetime.fromisoformat(check_out) if check_out else None,
        status=status,
        hours_worked=hours_worked,
        overtime_hours=overtime_hours,
        leave_type=leave_type,
        notes=notes,
    )
    await record.insert()
    d = record.dict()
    d["id"] = str(record.id)
    d["staff_id"] = str(record.staff_id)
    return d


# =====================================================
# PAYROLL ENDPOINTS
# =====================================================

@router.get("/payroll/list")
async def get_payroll(
    staff_id: Optional[str] = None,
    store_id: Optional[str] = None,
    department_id: Optional[str] = None,
    status: Optional[str] = None,
    period_start: Optional[str] = None,
    period_end: Optional[str] = None,
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=500),
):
    query = {}
    if staff_id:
        query["staff_id"] = PydanticObjectId(staff_id)
    if store_id:
        query["store_id"] = PydanticObjectId(store_id)
    if department_id:
        query["department_id"] = PydanticObjectId(department_id)
    if status:
        query["status"] = status

    records = await Payroll.find(query).skip(skip).limit(limit).sort("-period_start").to_list()
    results = []
    for r in records:
        d = r.dict()
        d["id"] = str(r.id)
        d["staff_id"] = str(r.staff_id)
        if r.store_id:
            d["store_id"] = str(r.store_id)
        if r.department_id:
            d["department_id"] = str(r.department_id)
        if r.approved_by:
            d["approved_by"] = str(r.approved_by)
        staff = await Staff.get(r.staff_id)
        d["staff_name"] = staff.full_name if staff else "Unknown"
        d["employee_id"] = staff.employee_id if staff else ""
        results.append(d)
    return results


@router.post("/payroll/generate")
async def generate_payroll(
    period_start: str = Form(...),
    period_end: str = Form(...),
    store_id: Optional[str] = Form(None),
    department_id: Optional[str] = Form(None),
):
    """Generate payroll for all active staff for a given period."""
    query = {"status": StaffStatus.ACTIVE}
    if store_id:
        query["store_id"] = PydanticObjectId(store_id)
    if department_id:
        query["department_id"] = PydanticObjectId(department_id)

    staff_list = await Staff.find(query).to_list()
    if not staff_list:
        raise HTTPException(status_code=404, detail="No active staff found")

    p_start = datetime.fromisoformat(period_start)
    p_end = datetime.fromisoformat(period_end)
    generated = []

    for staff in staff_list:
        existing = await Payroll.find_one({
            "staff_id": staff.id,
            "period_start": p_start,
            "period_end": p_end,
        })
        if existing:
            continue

        s = staff.salary
        gross = s.base_salary + s.housing_allowance + s.transport_allowance + s.meal_allowance + s.performance_bonus
        income_tax = gross * s.tax_rate
        pension_emp = gross * s.pension_rate
        pension_employer = gross * 0.11  # 11% employer pension (Ethiopia standard)
        total_ded = income_tax + pension_emp + s.other_deductions

        payroll = Payroll(
            staff_id=staff.id,
            store_id=staff.store_id,
            department_id=staff.department_id,
            period_start=p_start,
            period_end=p_end,
            base_salary=s.base_salary,
            housing_allowance=s.housing_allowance,
            transport_allowance=s.transport_allowance,
            meal_allowance=s.meal_allowance,
            performance_bonus=s.performance_bonus,
            overtime_hours=0,
            overtime_pay=0,
            gross_pay=gross,
            income_tax=income_tax,
            pension_employee=pension_emp,
            pension_employer=pension_employer,
            other_deductions=s.other_deductions,
            total_deductions=total_ded,
            net_pay=gross - total_ded,
        )
        await payroll.insert()
        generated.append(str(payroll.id))

    return {"message": f"Generated {len(generated)} payroll records", "ids": generated}


@router.put("/payroll/{payroll_id}/status")
async def update_payroll_status(
    payroll_id: str,
    status: str = Form(...),
    notes: Optional[str] = Form(None),
):
    payroll = await Payroll.get(PydanticObjectId(payroll_id))
    if not payroll:
        raise HTTPException(status_code=404, detail="Payroll record not found")
    payroll.status = status
    if notes:
        payroll.notes = notes
    if status == "paid":
        payroll.pay_date = datetime.utcnow()
    await payroll.save()
    d = payroll.dict()
    d["id"] = str(payroll.id)
    d["staff_id"] = str(payroll.staff_id)
    return d


@router.get("/payroll/summary")
async def get_payroll_summary(
    period_start: Optional[str] = None,
    period_end: Optional[str] = None,
    store_id: Optional[str] = None,
):
    query = {}
    if store_id:
        query["store_id"] = PydanticObjectId(store_id)
    if period_start:
        query["period_start"] = {"$gte": datetime.fromisoformat(period_start)}
    if period_end:
        query["period_end"] = {"$lte": datetime.fromisoformat(period_end)}

    records = await Payroll.find(query).to_list()
    total_gross = sum(r.gross_pay for r in records)
    total_net = sum(r.net_pay for r in records)
    total_tax = sum(r.income_tax for r in records)
    total_pension = sum(r.pension_employee + r.pension_employer for r in records)
    paid_count = len([r for r in records if r.status == "paid"])
    pending_count = len([r for r in records if r.status in ["draft", "pending_approval", "approved"]])

    return {
        "total_records": len(records),
        "total_gross_pay": total_gross,
        "total_net_pay": total_net,
        "total_income_tax": total_tax,
        "total_pension": total_pension,
        "paid_count": paid_count,
        "pending_count": pending_count,
    }
