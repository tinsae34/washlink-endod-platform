import React, { useState, useEffect } from 'react'
import {
  Users, Plus, Edit2, Trash2, Search,
  Building2, Clock, DollarSign, UserCheck, AlertTriangle,
  Calendar, BadgeCheck, Briefcase, X, RefreshCw
} from 'lucide-react'
import { staffAPI, storesAPI } from '../services/api'
import toast from 'react-hot-toast'

const STAFF_ROLES = [
  'general_manager', 'branch_manager', 'operations_manager', 'finance_officer',
  'hr_manager', 'customer_service', 'quality_control', 'delivery_coordinator',
  'technician', 'cashier', 'cleaner', 'intern'
]
const STAFF_STATUSES = ['active', 'on_leave', 'suspended', 'terminated', 'probation']
const EMPLOYMENT_TYPES = ['full_time', 'part_time', 'contract', 'temporary', 'intern']
const SHIFTS = ['morning', 'afternoon', 'evening', 'night', 'flexible']
const ATTENDANCE_STATUSES = ['present', 'absent', 'late', 'half_day', 'on_leave', 'holiday']
const PAYROLL_STATUSES = ['draft', 'pending_approval', 'approved', 'processing', 'paid', 'failed', 'cancelled']

const formatRole = (r: string) => r.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase())
const formatCurrency = (v: number) => `${v.toLocaleString()} ETB`

const statusColor = (s: string) => {
  const map: Record<string, string> = {
    active: 'bg-green-100 text-green-800', on_leave: 'bg-yellow-100 text-yellow-800',
    suspended: 'bg-red-100 text-red-800', terminated: 'bg-gray-100 text-gray-800',
    probation: 'bg-blue-100 text-blue-800', present: 'bg-green-100 text-green-800',
    absent: 'bg-red-100 text-red-800', late: 'bg-orange-100 text-orange-800',
    half_day: 'bg-yellow-100 text-yellow-800', holiday: 'bg-purple-100 text-purple-800',
    draft: 'bg-gray-100 text-gray-800', pending_approval: 'bg-yellow-100 text-yellow-800',
    approved: 'bg-blue-100 text-blue-800', processing: 'bg-indigo-100 text-indigo-800',
    paid: 'bg-green-100 text-green-800', failed: 'bg-red-100 text-red-800',
    cancelled: 'bg-gray-100 text-gray-800',
  }
  return map[s] || 'bg-gray-100 text-gray-800'
}

const StaffManagement: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'staff' | 'departments' | 'attendance' | 'payroll'>('staff')
  const [loading, setLoading] = useState(true)
  const [staffList, setStaffList] = useState<any[]>([])
  const [departments, setDepartments] = useState<any[]>([])
  const [stores, setStores] = useState<any[]>([])
  const [attendance, setAttendance] = useState<any[]>([])
  const [payroll, setPayroll] = useState<any[]>([])
  const [stats, setStats] = useState<any>(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [filterStatus, setFilterStatus] = useState('')
  const [filterDept, setFilterDept] = useState('')

  // Modals
  const [showStaffModal, setShowStaffModal] = useState(false)
  const [showDeptModal, setShowDeptModal] = useState(false)
  const [showAttendanceModal, setShowAttendanceModal] = useState(false)
  const [showPayrollGenModal, setShowPayrollGenModal] = useState(false)
  const [editingStaff, setEditingStaff] = useState<any>(null)
  const [editingDept, setEditingDept] = useState<any>(null)

  // Staff form
  const [staffForm, setStaffForm] = useState({
    first_name: '', last_name: '', email: '', phone_number: '', employee_id: '',
    staff_role: 'cleaner', employment_type: 'full_time', shift: 'morning',
    department_id: '', store_id: '', date_of_birth: '', gender: '', national_id: '',
    address: '', city: '', base_salary: 0, housing_allowance: 0, transport_allowance: 0,
    meal_allowance: 0, tax_rate: 0, pension_rate: 0, bank_name: '', account_number: '',
    account_holder: '', emergency_name: '', emergency_phone: '', emergency_relationship: '',
  })

  // Dept form
  const [deptForm, setDeptForm] = useState({ name: '', description: '', store_id: '', budget_monthly: 0 })

  // Attendance form
  const [attForm, setAttForm] = useState({ staff_id: '', date: '', status: 'present', hours_worked: 8, overtime_hours: 0, notes: '', store_id: '' })

  // Payroll gen form
  const [payrollGenForm, setPayrollGenForm] = useState({ period_start: '', period_end: '', store_id: '', department_id: '' })

  const fetchData = async () => {
    setLoading(true)
    try {
      const [staffData, deptData, storeData, statsData] = await Promise.all([
        staffAPI.getAll({ status: filterStatus || undefined, department_id: filterDept || undefined }).catch(() => []),
        staffAPI.getDepartments().catch(() => []),
        storesAPI.getAll().catch(() => []),
        staffAPI.getStats().catch(() => null),
      ])
      setStaffList(staffData)
      setDepartments(deptData)
      setStores(storeData)
      setStats(statsData)

      if (activeTab === 'attendance') {
        const attData = await staffAPI.getAttendance().catch(() => [])
        setAttendance(attData)
      }
      if (activeTab === 'payroll') {
        const payData = await staffAPI.getPayroll().catch(() => [])
        setPayroll(payData)
      }
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchData() }, [activeTab, filterStatus, filterDept])

  const resetStaffForm = () => setStaffForm({
    first_name: '', last_name: '', email: '', phone_number: '', employee_id: '',
    staff_role: 'cleaner', employment_type: 'full_time', shift: 'morning',
    department_id: '', store_id: '', date_of_birth: '', gender: '', national_id: '',
    address: '', city: '', base_salary: 0, housing_allowance: 0, transport_allowance: 0,
    meal_allowance: 0, tax_rate: 0, pension_rate: 0, bank_name: '', account_number: '',
    account_holder: '', emergency_name: '', emergency_phone: '', emergency_relationship: '',
  })

  const handleCreateStaff = async () => {
    try {
      const formData = new FormData()
      Object.entries(staffForm).forEach(([k, v]) => { if (v !== '' && v !== 0 || k === 'base_salary') formData.append(k, String(v)) })
      if (editingStaff) {
        await staffAPI.update(editingStaff.id, formData)
        toast.success('Staff updated')
      } else {
        await staffAPI.create(formData)
        toast.success('Staff created')
      }
      setShowStaffModal(false)
      setEditingStaff(null)
      resetStaffForm()
      fetchData()
    } catch (err: any) { toast.error(err.message || 'Failed') }
  }

  const handleDeleteStaff = async (id: string) => {
    if (!confirm('Delete this staff member?')) return
    try { await staffAPI.delete(id); toast.success('Staff deleted'); fetchData() }
    catch (err: any) { toast.error(err.message || 'Failed') }
  }

  const openEditStaff = (s: any) => {
    setEditingStaff(s)
    setStaffForm({
      first_name: s.first_name || '', last_name: s.last_name || '', email: s.email || '',
      phone_number: s.phone_number || '', employee_id: s.employee_id || '',
      staff_role: s.staff_role || 'cleaner', employment_type: s.employment_type || 'full_time',
      shift: s.shift || 'morning', department_id: s.department_id || '', store_id: s.store_id || '',
      date_of_birth: '', gender: s.gender || '', national_id: s.national_id || '',
      address: s.address || '', city: s.city || '',
      base_salary: s.salary?.base_salary || 0, housing_allowance: s.salary?.housing_allowance || 0,
      transport_allowance: s.salary?.transport_allowance || 0, meal_allowance: s.salary?.meal_allowance || 0,
      tax_rate: s.salary?.tax_rate || 0, pension_rate: s.salary?.pension_rate || 0,
      bank_name: s.bank_info?.bank_name || '', account_number: s.bank_info?.account_number || '',
      account_holder: s.bank_info?.account_holder || '',
      emergency_name: s.emergency_contact?.name || '', emergency_phone: s.emergency_contact?.phone_number || '',
      emergency_relationship: s.emergency_contact?.relationship || '',
    })
    setShowStaffModal(true)
  }

  const handleCreateDept = async () => {
    try {
      const formData = new FormData()
      formData.append('name', deptForm.name)
      if (deptForm.description) formData.append('description', deptForm.description)
      if (deptForm.store_id) formData.append('store_id', deptForm.store_id)
      formData.append('budget_monthly', String(deptForm.budget_monthly))
      if (editingDept) {
        await staffAPI.updateDepartment(editingDept.id, formData)
        toast.success('Department updated')
      } else {
        await staffAPI.createDepartment(formData)
        toast.success('Department created')
      }
      setShowDeptModal(false)
      setEditingDept(null)
      setDeptForm({ name: '', description: '', store_id: '', budget_monthly: 0 })
      fetchData()
    } catch (err: any) { toast.error(err.message || 'Failed') }
  }

  const handleDeleteDept = async (id: string) => {
    if (!confirm('Delete this department?')) return
    try { await staffAPI.deleteDepartment(id); toast.success('Deleted'); fetchData() }
    catch (err: any) { toast.error(err.message || 'Failed') }
  }

  const handleCreateAttendance = async () => {
    try {
      const formData = new FormData()
      Object.entries(attForm).forEach(([k, v]) => { if (v) formData.append(k, String(v)) })
      await staffAPI.createAttendance(formData)
      toast.success('Attendance recorded')
      setShowAttendanceModal(false)
      setAttForm({ staff_id: '', date: '', status: 'present', hours_worked: 8, overtime_hours: 0, notes: '', store_id: '' })
      fetchData()
    } catch (err: any) { toast.error(err.message || 'Failed') }
  }

  const handleGeneratePayroll = async () => {
    try {
      const formData = new FormData()
      formData.append('period_start', payrollGenForm.period_start)
      formData.append('period_end', payrollGenForm.period_end)
      if (payrollGenForm.store_id) formData.append('store_id', payrollGenForm.store_id)
      if (payrollGenForm.department_id) formData.append('department_id', payrollGenForm.department_id)
      const result = await staffAPI.generatePayroll(formData)
      toast.success(result.message || 'Payroll generated')
      setShowPayrollGenModal(false)
      fetchData()
    } catch (err: any) { toast.error(err.message || 'Failed') }
  }

  const handlePayrollStatusChange = async (id: string, newStatus: string) => {
    try {
      const formData = new FormData()
      formData.append('status', newStatus)
      await staffAPI.updatePayrollStatus(id, formData)
      toast.success('Status updated')
      fetchData()
    } catch (err: any) { toast.error(err.message || 'Failed') }
  }

  const filteredStaff = staffList.filter(s =>
    (s.full_name || `${s.first_name} ${s.last_name}`).toLowerCase().includes(searchQuery.toLowerCase()) ||
    s.employee_id?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    s.email?.toLowerCase().includes(searchQuery.toLowerCase())
  )

  const tabs = [
    { key: 'staff', label: 'Staff Members', icon: Users },
    { key: 'departments', label: 'Departments', icon: Building2 },
    { key: 'attendance', label: 'Attendance', icon: Clock },
    { key: 'payroll', label: 'Payroll', icon: DollarSign },
  ]

  if (loading && !staffList.length) {
    return <div className="flex items-center justify-center h-64"><div className="loading-spinner"></div></div>
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-indigo-50 to-purple-50 p-6 rounded-xl border border-indigo-100">
        <h1 className="text-3xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">Staff Management</h1>
        <p className="text-gray-600 mt-1">Manage employees, departments, attendance & payroll</p>
      </div>

      {/* Stats */}
      {stats && (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {[
            { label: 'Total Staff', value: stats.total, icon: Users, color: 'blue' },
            { label: 'Active', value: stats.active, icon: UserCheck, color: 'green' },
            { label: 'On Leave', value: stats.on_leave, icon: Calendar, color: 'yellow' },
            { label: 'Suspended', value: stats.suspended, icon: AlertTriangle, color: 'red' },
            { label: 'Probation', value: stats.probation, icon: BadgeCheck, color: 'indigo' },
            { label: 'Monthly Payroll', value: formatCurrency(stats.total_monthly_payroll || 0), icon: DollarSign, color: 'purple' },
          ].map((s, i) => (
            <div key={i} className="bg-white rounded-xl shadow-sm border border-gray-100 p-4">
              <div className="flex items-center gap-3">
                <div className={`p-2 rounded-lg bg-${s.color}-100`}><s.icon className={`h-5 w-5 text-${s.color}-600`} /></div>
                <div>
                  <p className="text-xs text-gray-500">{s.label}</p>
                  <p className="text-lg font-bold text-gray-900">{s.value}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Tabs */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100">
        <div className="border-b border-gray-200 px-4">
          <nav className="flex space-x-6 overflow-x-auto">
            {tabs.map(t => (
              <button key={t.key} onClick={() => setActiveTab(t.key as any)}
                className={`flex items-center gap-2 py-4 px-2 border-b-2 text-sm font-medium whitespace-nowrap transition-colors ${activeTab === t.key ? 'border-indigo-500 text-indigo-600' : 'border-transparent text-gray-500 hover:text-gray-700'}`}>
                <t.icon className="h-4 w-4" />{t.label}
              </button>
            ))}
          </nav>
        </div>

        <div className="p-6">
          {/* ============ STAFF TAB ============ */}
          {activeTab === 'staff' && (
            <div className="space-y-4">
              <div className="flex flex-wrap gap-3 items-center justify-between">
                <div className="flex gap-3 items-center flex-wrap">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                    <input type="text" placeholder="Search staff..." value={searchQuery} onChange={e => setSearchQuery(e.target.value)}
                      className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-transparent" />
                  </div>
                  <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)}
                    className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500">
                    <option value="">All Status</option>
                    {STAFF_STATUSES.map(s => <option key={s} value={s}>{formatRole(s)}</option>)}
                  </select>
                  <select value={filterDept} onChange={e => setFilterDept(e.target.value)}
                    className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-indigo-500">
                    <option value="">All Departments</option>
                    {departments.map((d: any) => <option key={d.id} value={d.id}>{d.name}</option>)}
                  </select>
                </div>
                <button onClick={() => { resetStaffForm(); setEditingStaff(null); setShowStaffModal(true) }}
                  className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 text-sm font-medium">
                  <Plus className="h-4 w-4" /> Add Staff
                </button>
              </div>

              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      {['Employee ID', 'Name', 'Role', 'Department', 'Type', 'Shift', 'Status', 'Gross Salary', 'Actions'].map(h => (
                        <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {filteredStaff.map((s: any) => (
                      <tr key={s.id} className="hover:bg-gray-50 transition-colors">
                        <td className="px-4 py-3 text-sm font-mono text-gray-700">{s.employee_id}</td>
                        <td className="px-4 py-3">
                          <div className="text-sm font-medium text-gray-900">{s.full_name || `${s.first_name} ${s.last_name}`}</div>
                          <div className="text-xs text-gray-500">{s.email}</div>
                        </td>
                        <td className="px-4 py-3 text-sm text-gray-700">{formatRole(s.staff_role)}</td>
                        <td className="px-4 py-3 text-sm text-gray-700">{departments.find((d: any) => d.id === s.department_id)?.name || '-'}</td>
                        <td className="px-4 py-3 text-sm text-gray-700">{formatRole(s.employment_type)}</td>
                        <td className="px-4 py-3 text-sm text-gray-700">{formatRole(s.shift)}</td>
                        <td className="px-4 py-3"><span className={`px-2 py-1 rounded-full text-xs font-medium ${statusColor(s.status)}`}>{formatRole(s.status)}</span></td>
                        <td className="px-4 py-3 text-sm font-medium text-gray-900">{formatCurrency(s.gross_salary || 0)}</td>
                        <td className="px-4 py-3">
                          <div className="flex gap-2">
                            <button onClick={() => openEditStaff(s)} className="p-1.5 text-indigo-600 hover:bg-indigo-50 rounded-lg"><Edit2 className="h-4 w-4" /></button>
                            <button onClick={() => handleDeleteStaff(s.id)} className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg"><Trash2 className="h-4 w-4" /></button>
                          </div>
                        </td>
                      </tr>
                    ))}
                    {filteredStaff.length === 0 && (
                      <tr><td colSpan={9} className="px-4 py-8 text-center text-gray-500">No staff found</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ============ DEPARTMENTS TAB ============ */}
          {activeTab === 'departments' && (
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <h3 className="text-lg font-semibold text-gray-900">Departments</h3>
                <button onClick={() => { setEditingDept(null); setDeptForm({ name: '', description: '', store_id: '', budget_monthly: 0 }); setShowDeptModal(true) }}
                  className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 text-sm font-medium">
                  <Plus className="h-4 w-4" /> Add Department
                </button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {departments.map((d: any) => {
                  const deptStaff = stats?.departments?.find((ds: any) => ds.id === d.id)
                  return (
                    <div key={d.id} className="bg-white rounded-xl border border-gray-200 p-5 hover:shadow-md transition-shadow">
                      <div className="flex justify-between items-start">
                        <div>
                          <h4 className="text-lg font-semibold text-gray-900">{d.name}</h4>
                          <p className="text-sm text-gray-500 mt-1">{d.description || 'No description'}</p>
                        </div>
                        <div className="flex gap-1">
                          <button onClick={() => { setEditingDept(d); setDeptForm({ name: d.name, description: d.description || '', store_id: d.store_id || '', budget_monthly: d.budget_monthly || 0 }); setShowDeptModal(true) }}
                            className="p-1.5 text-indigo-600 hover:bg-indigo-50 rounded-lg"><Edit2 className="h-4 w-4" /></button>
                          <button onClick={() => handleDeleteDept(d.id)} className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg"><Trash2 className="h-4 w-4" /></button>
                        </div>
                      </div>
                      <div className="mt-4 grid grid-cols-2 gap-3">
                        <div className="bg-gray-50 rounded-lg p-3 text-center">
                          <p className="text-xs text-gray-500">Staff Count</p>
                          <p className="text-xl font-bold text-gray-900">{deptStaff?.staff_count || 0}</p>
                        </div>
                        <div className="bg-gray-50 rounded-lg p-3 text-center">
                          <p className="text-xs text-gray-500">Budget</p>
                          <p className="text-xl font-bold text-gray-900">{formatCurrency(d.budget_monthly || 0)}</p>
                        </div>
                      </div>
                    </div>
                  )
                })}
                {departments.length === 0 && (
                  <div className="col-span-full text-center py-8 text-gray-500">No departments created yet</div>
                )}
              </div>
            </div>
          )}

          {/* ============ ATTENDANCE TAB ============ */}
          {activeTab === 'attendance' && (
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <h3 className="text-lg font-semibold text-gray-900">Attendance Records</h3>
                <button onClick={() => setShowAttendanceModal(true)}
                  className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 text-sm font-medium">
                  <Plus className="h-4 w-4" /> Record Attendance
                </button>
              </div>
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      {['Staff', 'Date', 'Check In', 'Check Out', 'Hours', 'Overtime', 'Status', 'Notes'].map(h => (
                        <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {attendance.map((a: any) => (
                      <tr key={a.id} className="hover:bg-gray-50">
                        <td className="px-4 py-3 text-sm font-medium">{a.staff_name}</td>
                        <td className="px-4 py-3 text-sm">{a.date ? new Date(a.date).toLocaleDateString() : '-'}</td>
                        <td className="px-4 py-3 text-sm">{a.check_in ? new Date(a.check_in).toLocaleTimeString() : '-'}</td>
                        <td className="px-4 py-3 text-sm">{a.check_out ? new Date(a.check_out).toLocaleTimeString() : '-'}</td>
                        <td className="px-4 py-3 text-sm">{a.hours_worked}h</td>
                        <td className="px-4 py-3 text-sm">{a.overtime_hours}h</td>
                        <td className="px-4 py-3"><span className={`px-2 py-1 rounded-full text-xs font-medium ${statusColor(a.status)}`}>{formatRole(a.status)}</span></td>
                        <td className="px-4 py-3 text-sm text-gray-500">{a.notes || '-'}</td>
                      </tr>
                    ))}
                    {attendance.length === 0 && (
                      <tr><td colSpan={8} className="px-4 py-8 text-center text-gray-500">No attendance records</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ============ PAYROLL TAB ============ */}
          {activeTab === 'payroll' && (
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <h3 className="text-lg font-semibold text-gray-900">Payroll Records</h3>
                <button onClick={() => setShowPayrollGenModal(true)}
                  className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 text-sm font-medium">
                  <RefreshCw className="h-4 w-4" /> Generate Payroll
                </button>
              </div>
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      {['Employee', 'Period', 'Gross', 'Tax', 'Pension', 'Deductions', 'Net Pay', 'Status', 'Actions'].map(h => (
                        <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {payroll.map((p: any) => (
                      <tr key={p.id} className="hover:bg-gray-50">
                        <td className="px-4 py-3">
                          <div className="text-sm font-medium">{p.staff_name}</div>
                          <div className="text-xs text-gray-500">{p.employee_id}</div>
                        </td>
                        <td className="px-4 py-3 text-sm">{new Date(p.period_start).toLocaleDateString()} - {new Date(p.period_end).toLocaleDateString()}</td>
                        <td className="px-4 py-3 text-sm font-medium">{formatCurrency(p.gross_pay)}</td>
                        <td className="px-4 py-3 text-sm text-red-600">{formatCurrency(p.income_tax)}</td>
                        <td className="px-4 py-3 text-sm text-red-600">{formatCurrency(p.pension_employee)}</td>
                        <td className="px-4 py-3 text-sm text-red-600">{formatCurrency(p.total_deductions)}</td>
                        <td className="px-4 py-3 text-sm font-bold text-green-700">{formatCurrency(p.net_pay)}</td>
                        <td className="px-4 py-3"><span className={`px-2 py-1 rounded-full text-xs font-medium ${statusColor(p.status)}`}>{formatRole(p.status)}</span></td>
                        <td className="px-4 py-3">
                          <select value={p.status} onChange={e => handlePayrollStatusChange(p.id, e.target.value)}
                            className="text-xs border border-gray-300 rounded-lg px-2 py-1 focus:ring-2 focus:ring-indigo-500">
                            {PAYROLL_STATUSES.map(s => <option key={s} value={s}>{formatRole(s)}</option>)}
                          </select>
                        </td>
                      </tr>
                    ))}
                    {payroll.length === 0 && (
                      <tr><td colSpan={9} className="px-4 py-8 text-center text-gray-500">No payroll records. Generate payroll to get started.</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ============ STAFF MODAL ============ */}
      {showStaffModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white border-b px-6 py-4 flex justify-between items-center z-10">
              <h3 className="text-xl font-bold text-gray-900">{editingStaff ? 'Edit Staff' : 'Add New Staff'}</h3>
              <button onClick={() => { setShowStaffModal(false); setEditingStaff(null) }} className="p-2 hover:bg-gray-100 rounded-lg"><X className="h-5 w-5" /></button>
            </div>
            <div className="p-6 space-y-6">
              {/* Personal Info */}
              <div>
                <h4 className="text-sm font-semibold text-gray-700 mb-3 flex items-center gap-2"><Users className="h-4 w-4" />Personal Information</h4>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {[
                    { label: 'First Name', key: 'first_name', required: true },
                    { label: 'Last Name', key: 'last_name', required: true },
                    { label: 'Email', key: 'email', type: 'email', required: true },
                    { label: 'Phone', key: 'phone_number', required: true },
                    { label: 'Employee ID', key: 'employee_id', required: true },
                    { label: 'National ID', key: 'national_id' },
                    { label: 'Date of Birth', key: 'date_of_birth', type: 'date' },
                    { label: 'Address', key: 'address' },
                    { label: 'City', key: 'city' },
                  ].map(f => (
                    <div key={f.key}>
                      <label className="block text-xs font-medium text-gray-600 mb-1">{f.label}{f.required && ' *'}</label>
                      <input type={f.type || 'text'} value={(staffForm as any)[f.key]} onChange={e => setStaffForm({ ...staffForm, [f.key]: e.target.value })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-transparent" />
                    </div>
                  ))}
                  <div>
                    <label className="block text-xs font-medium text-gray-600 mb-1">Gender</label>
                    <select value={staffForm.gender} onChange={e => setStaffForm({ ...staffForm, gender: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500">
                      <option value="">Select</option><option value="male">Male</option><option value="female">Female</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Employment Details */}
              <div>
                <h4 className="text-sm font-semibold text-gray-700 mb-3 flex items-center gap-2"><Briefcase className="h-4 w-4" />Employment Details</h4>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-gray-600 mb-1">Role *</label>
                    <select value={staffForm.staff_role} onChange={e => setStaffForm({ ...staffForm, staff_role: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500">
                      {STAFF_ROLES.map(r => <option key={r} value={r}>{formatRole(r)}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-600 mb-1">Employment Type</label>
                    <select value={staffForm.employment_type} onChange={e => setStaffForm({ ...staffForm, employment_type: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500">
                      {EMPLOYMENT_TYPES.map(t => <option key={t} value={t}>{formatRole(t)}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-600 mb-1">Shift</label>
                    <select value={staffForm.shift} onChange={e => setStaffForm({ ...staffForm, shift: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500">
                      {SHIFTS.map(s => <option key={s} value={s}>{formatRole(s)}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-600 mb-1">Department</label>
                    <select value={staffForm.department_id} onChange={e => setStaffForm({ ...staffForm, department_id: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500">
                      <option value="">Select Department</option>
                      {departments.map((d: any) => <option key={d.id} value={d.id}>{d.name}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-600 mb-1">Store/Branch</label>
                    <select value={staffForm.store_id} onChange={e => setStaffForm({ ...staffForm, store_id: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500">
                      <option value="">Select Store</option>
                      {stores.map((s: any) => <option key={s.id} value={s.id}>{s.name}</option>)}
                    </select>
                  </div>
                </div>
              </div>

              {/* Salary */}
              <div>
                <h4 className="text-sm font-semibold text-gray-700 mb-3 flex items-center gap-2"><DollarSign className="h-4 w-4" />Salary & Compensation (ETB)</h4>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                  {[
                    { label: 'Base Salary', key: 'base_salary' },
                    { label: 'Housing Allowance', key: 'housing_allowance' },
                    { label: 'Transport Allowance', key: 'transport_allowance' },
                    { label: 'Meal Allowance', key: 'meal_allowance' },
                    { label: 'Tax Rate (%)', key: 'tax_rate' },
                    { label: 'Pension Rate (%)', key: 'pension_rate' },
                  ].map(f => (
                    <div key={f.key}>
                      <label className="block text-xs font-medium text-gray-600 mb-1">{f.label}</label>
                      <input type="number" step="0.01" value={(staffForm as any)[f.key]} onChange={e => setStaffForm({ ...staffForm, [f.key]: parseFloat(e.target.value) || 0 })}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500" />
                    </div>
                  ))}
                </div>
              </div>

              {/* Bank & Emergency */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h4 className="text-sm font-semibold text-gray-700 mb-3">Bank Details</h4>
                  <div className="space-y-3">
                    <input type="text" placeholder="Bank Name" value={staffForm.bank_name} onChange={e => setStaffForm({ ...staffForm, bank_name: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500" />
                    <input type="text" placeholder="Account Number" value={staffForm.account_number} onChange={e => setStaffForm({ ...staffForm, account_number: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500" />
                    <input type="text" placeholder="Account Holder" value={staffForm.account_holder} onChange={e => setStaffForm({ ...staffForm, account_holder: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500" />
                  </div>
                </div>
                <div>
                  <h4 className="text-sm font-semibold text-gray-700 mb-3">Emergency Contact</h4>
                  <div className="space-y-3">
                    <input type="text" placeholder="Contact Name" value={staffForm.emergency_name} onChange={e => setStaffForm({ ...staffForm, emergency_name: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500" />
                    <input type="text" placeholder="Phone Number" value={staffForm.emergency_phone} onChange={e => setStaffForm({ ...staffForm, emergency_phone: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500" />
                    <input type="text" placeholder="Relationship" value={staffForm.emergency_relationship} onChange={e => setStaffForm({ ...staffForm, emergency_relationship: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500" />
                  </div>
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t">
                <button onClick={() => { setShowStaffModal(false); setEditingStaff(null) }}
                  className="px-4 py-2 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50">Cancel</button>
                <button onClick={handleCreateStaff}
                  className="px-6 py-2 bg-indigo-600 text-white rounded-lg text-sm font-medium hover:bg-indigo-700">{editingStaff ? 'Update' : 'Create'} Staff</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ============ DEPARTMENT MODAL ============ */}
      {showDeptModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg">
            <div className="border-b px-6 py-4 flex justify-between items-center">
              <h3 className="text-xl font-bold text-gray-900">{editingDept ? 'Edit' : 'Add'} Department</h3>
              <button onClick={() => setShowDeptModal(false)} className="p-2 hover:bg-gray-100 rounded-lg"><X className="h-5 w-5" /></button>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Name *</label>
                <input type="text" value={deptForm.name} onChange={e => setDeptForm({ ...deptForm, name: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                <textarea value={deptForm.description} onChange={e => setDeptForm({ ...deptForm, description: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500" rows={3} />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Store/Branch</label>
                <select value={deptForm.store_id} onChange={e => setDeptForm({ ...deptForm, store_id: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500">
                  <option value="">Select Store (Optional)</option>
                  {stores.map((s: any) => <option key={s.id} value={s.id}>{s.name}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Monthly Budget (ETB)</label>
                <input type="number" value={deptForm.budget_monthly} onChange={e => setDeptForm({ ...deptForm, budget_monthly: parseFloat(e.target.value) || 0 })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500" />
              </div>
              <div className="flex justify-end gap-3 pt-4">
                <button onClick={() => setShowDeptModal(false)} className="px-4 py-2 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50">Cancel</button>
                <button onClick={handleCreateDept} className="px-6 py-2 bg-indigo-600 text-white rounded-lg text-sm font-medium hover:bg-indigo-700">{editingDept ? 'Update' : 'Create'}</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ============ ATTENDANCE MODAL ============ */}
      {showAttendanceModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg">
            <div className="border-b px-6 py-4 flex justify-between items-center">
              <h3 className="text-xl font-bold text-gray-900">Record Attendance</h3>
              <button onClick={() => setShowAttendanceModal(false)} className="p-2 hover:bg-gray-100 rounded-lg"><X className="h-5 w-5" /></button>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Staff Member *</label>
                <select value={attForm.staff_id} onChange={e => setAttForm({ ...attForm, staff_id: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500">
                  <option value="">Select Staff</option>
                  {staffList.filter(s => s.status === 'active').map((s: any) => (
                    <option key={s.id} value={s.id}>{s.full_name || `${s.first_name} ${s.last_name}`} ({s.employee_id})</option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Date *</label>
                  <input type="date" value={attForm.date} onChange={e => setAttForm({ ...attForm, date: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
                  <select value={attForm.status} onChange={e => setAttForm({ ...attForm, status: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500">
                    {ATTENDANCE_STATUSES.map(s => <option key={s} value={s}>{formatRole(s)}</option>)}
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Hours Worked</label>
                  <input type="number" step="0.5" value={attForm.hours_worked} onChange={e => setAttForm({ ...attForm, hours_worked: parseFloat(e.target.value) || 0 })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Overtime Hours</label>
                  <input type="number" step="0.5" value={attForm.overtime_hours} onChange={e => setAttForm({ ...attForm, overtime_hours: parseFloat(e.target.value) || 0 })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500" />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Notes</label>
                <textarea value={attForm.notes} onChange={e => setAttForm({ ...attForm, notes: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500" rows={2} />
              </div>
              <div className="flex justify-end gap-3 pt-4">
                <button onClick={() => setShowAttendanceModal(false)} className="px-4 py-2 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50">Cancel</button>
                <button onClick={handleCreateAttendance} className="px-6 py-2 bg-indigo-600 text-white rounded-lg text-sm font-medium hover:bg-indigo-700">Record</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ============ PAYROLL GENERATE MODAL ============ */}
      {showPayrollGenModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg">
            <div className="border-b px-6 py-4 flex justify-between items-center">
              <h3 className="text-xl font-bold text-gray-900">Generate Payroll</h3>
              <button onClick={() => setShowPayrollGenModal(false)} className="p-2 hover:bg-gray-100 rounded-lg"><X className="h-5 w-5" /></button>
            </div>
            <div className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Period Start *</label>
                  <input type="date" value={payrollGenForm.period_start} onChange={e => setPayrollGenForm({ ...payrollGenForm, period_start: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Period End *</label>
                  <input type="date" value={payrollGenForm.period_end} onChange={e => setPayrollGenForm({ ...payrollGenForm, period_end: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500" />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Store (Optional)</label>
                <select value={payrollGenForm.store_id} onChange={e => setPayrollGenForm({ ...payrollGenForm, store_id: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500">
                  <option value="">All Stores</option>
                  {stores.map((s: any) => <option key={s.id} value={s.id}>{s.name}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Department (Optional)</label>
                <select value={payrollGenForm.department_id} onChange={e => setPayrollGenForm({ ...payrollGenForm, department_id: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500">
                  <option value="">All Departments</option>
                  {departments.map((d: any) => <option key={d.id} value={d.id}>{d.name}</option>)}
                </select>
              </div>
              <div className="flex justify-end gap-3 pt-4">
                <button onClick={() => setShowPayrollGenModal(false)} className="px-4 py-2 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50">Cancel</button>
                <button onClick={handleGeneratePayroll} className="px-6 py-2 bg-indigo-600 text-white rounded-lg text-sm font-medium hover:bg-indigo-700">Generate</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default StaffManagement
