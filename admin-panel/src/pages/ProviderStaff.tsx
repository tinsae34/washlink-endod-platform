import React, { useEffect, useMemo, useState } from 'react'
import { Loader2, Plus, Users, Edit2, Trash2, CheckCircle, XCircle } from 'lucide-react'
import toast from 'react-hot-toast'
import { providerSelfAPI } from '../services/api'

type StaffMember = {
  staff_id: string
  full_name: string
  phone: string
  role: string
  is_active: boolean
}

const STAFF_ROLES = ['manager', 'supervisor', 'washer', 'ironer', 'driver', 'receptionist', 'other']
const BASE_STAFF_ROLES = STAFF_ROLES.filter(role => role !== 'other')

const emptyForm = {
  full_name: '',
  phone: '',
  role_choice: 'other',
  custom_role: '',
  is_active: true,
}

const ProviderStaff: React.FC = () => {
  const [staff, setStaff] = useState<StaffMember[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [form, setForm] = useState(emptyForm)

  const isEditing = useMemo(() => !!editingId, [editingId])

  const loadStaff = async () => {
    try {
      setLoading(true)
      const data = await providerSelfAPI.getMyStaffMembers()
      setStaff(Array.isArray(data) ? data : [])
    } catch (error: any) {
      toast.error(error.message || 'Failed to load staff members')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadStaff()
  }, [])

  const resetForm = () => {
    setForm(emptyForm)
    setEditingId(null)
  }

  const validateForm = () => {
    if (!form.full_name.trim()) {
      toast.error('Full name is required')
      return false
    }
    if (!form.phone.trim()) {
      toast.error('Phone number is required')
      return false
    }
    if (!STAFF_ROLES.includes(form.role_choice)) {
      toast.error('Please select a valid role type')
      return false
    }
    if (form.role_choice === 'other' && !form.custom_role.trim()) {
      toast.error('Please write the role name for Other')
      return false
    }
    return true
  }

  const handleSubmit = async () => {
    if (!validateForm()) return
    setSaving(true)
    try {
      const roleValue = form.role_choice === 'other'
        ? form.custom_role.trim()
        : form.role_choice
      const payload = {
        full_name: form.full_name.trim(),
        phone: form.phone.trim(),
        role: roleValue,
        is_active: form.is_active,
      }
      if (editingId) {
        await providerSelfAPI.updateMyStaffMember(editingId, payload)
        toast.success('Staff member updated')
      } else {
        await providerSelfAPI.addMyStaffMember(payload)
        toast.success('Staff member added')
      }
      resetForm()
      await loadStaff()
    } catch (error: any) {
      toast.error(error.message || 'Failed to save staff member')
    } finally {
      setSaving(false)
    }
  }

  const startEdit = (member: StaffMember) => {
    const normalizedRole = member.role?.toLowerCase() || 'other'
    const isKnownRole = BASE_STAFF_ROLES.includes(normalizedRole)
    setEditingId(member.staff_id)
    setForm({
      full_name: member.full_name,
      phone: member.phone,
      role_choice: isKnownRole ? normalizedRole : 'other',
      custom_role: isKnownRole ? '' : member.role,
      is_active: member.is_active,
    })
  }

  const handleDelete = async (member: StaffMember) => {
    const ok = window.confirm(`Delete staff member "${member.full_name}"?`)
    if (!ok) return
    try {
      await providerSelfAPI.deleteMyStaffMember(member.staff_id)
      toast.success('Staff member deleted')
      await loadStaff()
    } catch (error: any) {
      toast.error(error.message || 'Failed to delete staff member')
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <Loader2 className="h-10 w-10 animate-spin text-purple-600 mx-auto mb-3" />
          <p className="text-gray-500">Loading staff members...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <div className="bg-gradient-to-r from-purple-600 via-indigo-600 to-blue-600 rounded-2xl p-6 text-white shadow-xl">
        <div className="flex items-center gap-3">
          <Users className="h-8 w-8" />
          <div>
            <h1 className="text-2xl font-bold">My Staff</h1>
            <p className="text-white/80 text-sm">Manage your premium provider team members.</p>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm p-5">
        <h2 className="text-lg font-bold text-gray-900 mb-4">{isEditing ? 'Edit staff member' : 'Add staff member'}</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Full name</label>
            <input
              value={form.full_name}
              onChange={e => setForm(prev => ({ ...prev, full_name: e.target.value }))}
              className="w-full border border-gray-300 rounded-xl px-3 py-2.5 focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              placeholder="e.g. Abebe Kebede"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Phone</label>
            <input
              value={form.phone}
              onChange={e => setForm(prev => ({ ...prev, phone: e.target.value }))}
              className="w-full border border-gray-300 rounded-xl px-3 py-2.5 focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              placeholder="e.g. 0911223344"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Role</label>
            <select
              value={form.role_choice}
              onChange={e => setForm(prev => ({ ...prev, role_choice: e.target.value }))}
              className="w-full border border-gray-300 rounded-xl px-3 py-2.5 focus:ring-2 focus:ring-purple-500 focus:border-transparent bg-white"
            >
              {STAFF_ROLES.map(role => (
                <option key={role} value={role}>{role.charAt(0).toUpperCase() + role.slice(1)}</option>
              ))}
            </select>
          </div>
          {form.role_choice === 'other' && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Write role</label>
              <input
                value={form.custom_role}
                onChange={e => setForm(prev => ({ ...prev, custom_role: e.target.value }))}
                className="w-full border border-gray-300 rounded-xl px-3 py-2.5 focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                placeholder="e.g. Quality Controller"
              />
            </div>
          )}
          <div className="flex items-end">
            <label className="flex items-center gap-2 text-sm font-medium text-gray-700">
              <input
                type="checkbox"
                checked={form.is_active}
                onChange={e => setForm(prev => ({ ...prev, is_active: e.target.checked }))}
                className="h-4 w-4 text-purple-600 rounded focus:ring-purple-500"
              />
              Active
            </label>
          </div>
        </div>
        <div className="flex gap-2 mt-4">
          <button
            type="button"
            onClick={handleSubmit}
            disabled={saving}
            className="px-4 py-2.5 bg-gradient-to-r from-purple-600 to-indigo-600 text-white rounded-xl hover:from-purple-700 hover:to-indigo-700 font-medium transition-all disabled:opacity-50 inline-flex items-center gap-2"
          >
            {saving ? <Loader2 size={16} className="animate-spin" /> : <Plus size={16} />}
            {isEditing ? 'Update member' : 'Add member'}
          </button>
          {isEditing && (
            <button
              type="button"
              onClick={resetForm}
              className="px-4 py-2.5 border border-gray-300 text-gray-700 rounded-xl hover:bg-gray-50 font-medium"
            >
              Cancel edit
            </button>
          )}
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="p-5 border-b border-gray-100">
          <h2 className="text-lg font-bold text-gray-900">Staff list ({staff.length})</h2>
        </div>
        {staff.length === 0 ? (
          <div className="p-8 text-center text-gray-500">No staff members added yet.</div>
        ) : (
          <div className="divide-y divide-gray-100">
            {staff.map(member => (
              <div key={member.staff_id} className="p-4 flex items-center justify-between">
                <div>
                  <p className="font-semibold text-gray-900">{member.full_name}</p>
                  <p className="text-sm text-gray-600">{member.phone} - {member.role}</p>
                </div>
                <div className="flex items-center gap-2">
                  <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${member.is_active ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'}`}>
                    {member.is_active ? <CheckCircle size={12} /> : <XCircle size={12} />}
                    {member.is_active ? 'Active' : 'Inactive'}
                  </span>
                  <button
                    type="button"
                    onClick={() => startEdit(member)}
                    className="p-2 rounded-lg text-gray-500 hover:text-indigo-600 hover:bg-indigo-50"
                    title="Edit"
                  >
                    <Edit2 size={16} />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(member)}
                    className="p-2 rounded-lg text-gray-500 hover:text-red-600 hover:bg-red-50"
                    title="Delete"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export default ProviderStaff
