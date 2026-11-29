import React, { useState, useEffect } from 'react'
import {
  MapPin, Plus, Edit2, Trash2, Search, Building, Phone, Mail,
  Users, Wrench, DollarSign, X, Star, Activity
} from 'lucide-react'
import { storesAPI, staffAPI } from '../services/api'
import toast from 'react-hot-toast'

const STORE_STATUSES = ['active', 'inactive', 'maintenance', 'closed']
const STORE_TYPES = ['branch', 'headquarters', 'warehouse', 'pickup_point']

const formatRole = (r: string) => r.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase())
const formatCurrency = (v: number) => `${v.toLocaleString()} ETB`

const StoreManagement: React.FC = () => {
  const [loading, setLoading] = useState(true)
  const [stores, setStores] = useState<any[]>([])
  const [stats, setStats] = useState<any>(null)
  const [staffList, setStaffList] = useState<any[]>([])
  const [searchQuery, setSearchQuery] = useState('')
  const [filterStatus, setFilterStatus] = useState('')
  const [showModal, setShowModal] = useState(false)
  const [editing, setEditing] = useState<any>(null)

  const [form, setForm] = useState({
    name: '', code: '', address: '', city: '', latitude: 9.02, longitude: 38.75,
    description: '', store_type: 'branch', phone_number: '', email: '', sub_city: '',
    service_radius: 10, is_24_hours: false, max_daily_orders: 100,
    washing_machines_count: 0, dryers_count: 0, monthly_rent: 0,
    monthly_utilities: 0, monthly_target_revenue: 0, manager_staff_id: '',
  })

  const fetchData = async () => {
    setLoading(true)
    try {
      const [storeData, statsData, staffData] = await Promise.all([
        storesAPI.getAll({ status: filterStatus || undefined }).catch(() => []),
        storesAPI.getStats().catch(() => null),
        staffAPI.getAll({ status: 'active' }).catch(() => []),
      ])
      setStores(storeData)
      setStats(statsData)
      setStaffList(staffData)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchData() }, [filterStatus])

  const resetForm = () => setForm({
    name: '', code: '', address: '', city: '', latitude: 9.02, longitude: 38.75,
    description: '', store_type: 'branch', phone_number: '', email: '', sub_city: '',
    service_radius: 10, is_24_hours: false, max_daily_orders: 100,
    washing_machines_count: 0, dryers_count: 0, monthly_rent: 0,
    monthly_utilities: 0, monthly_target_revenue: 0, manager_staff_id: '',
  })

  const handleSubmit = async () => {
    try {
      const formData = new FormData()
      Object.entries(form).forEach(([k, v]) => {
        if (v !== '' && v !== null && v !== undefined) formData.append(k, String(v))
      })
      if (editing) {
        await storesAPI.update(editing.id, formData)
        toast.success('Store updated')
      } else {
        await storesAPI.create(formData)
        toast.success('Store created')
      }
      setShowModal(false)
      setEditing(null)
      resetForm()
      fetchData()
    } catch (err: any) { toast.error(err.message || 'Failed') }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this store?')) return
    try { await storesAPI.delete(id); toast.success('Store deleted'); fetchData() }
    catch (err: any) { toast.error(err.message || 'Failed') }
  }

  const openEdit = (s: any) => {
    setEditing(s)
    setForm({
      name: s.name || '', code: s.code || '', address: s.address || '', city: s.city || '',
      latitude: s.latitude || 9.02, longitude: s.longitude || 38.75,
      description: s.description || '', store_type: s.store_type || 'branch',
      phone_number: s.phone_number || '', email: s.email || '', sub_city: s.sub_city || '',
      service_radius: s.service_radius || 10, is_24_hours: s.is_24_hours || false,
      max_daily_orders: s.max_daily_orders || 100,
      washing_machines_count: s.washing_machines_count || 0, dryers_count: s.dryers_count || 0,
      monthly_rent: s.monthly_rent || 0, monthly_utilities: s.monthly_utilities || 0,
      monthly_target_revenue: s.monthly_target_revenue || 0,
      manager_staff_id: s.manager_staff_id || '',
    })
    setShowModal(true)
  }

  const filtered = stores.filter(s =>
    s.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    s.code?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    s.city?.toLowerCase().includes(searchQuery.toLowerCase())
  )

  if (loading && !stores.length) {
    return <div className="flex items-center justify-center h-64"><div className="loading-spinner"></div></div>
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-emerald-50 to-teal-50 p-6 rounded-xl border border-emerald-100">
        <h1 className="text-3xl font-bold bg-gradient-to-r from-emerald-600 to-teal-600 bg-clip-text text-transparent">Store Management</h1>
        <p className="text-gray-600 mt-1">Manage your store locations, branches & capacity</p>
      </div>

      {/* Stats */}
      {stats && (
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-4">
          {[
            { label: 'Total Stores', value: stats.total, icon: Building, color: 'blue' },
            { label: 'Active', value: stats.active, icon: Activity, color: 'green' },
            { label: 'Inactive', value: stats.inactive, icon: Building, color: 'gray' },
            { label: 'Maintenance', value: stats.maintenance, icon: Wrench, color: 'yellow' },
            { label: 'Total Revenue', value: formatCurrency(stats.total_revenue || 0), icon: DollarSign, color: 'emerald' },
            { label: 'Total Expenses', value: formatCurrency(stats.total_expenses || 0), icon: DollarSign, color: 'red' },
            { label: 'Total Capacity', value: `${stats.total_capacity || 0}/day`, icon: Users, color: 'purple' },
          ].map((s, i) => (
            <div key={i} className="bg-white rounded-xl shadow-sm border border-gray-100 p-4">
              <div className="flex items-center gap-2">
                <s.icon className={`h-5 w-5 text-${s.color}-600`} />
                <div>
                  <p className="text-xs text-gray-500">{s.label}</p>
                  <p className="text-lg font-bold text-gray-900">{s.value}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Controls */}
      <div className="flex flex-wrap gap-3 items-center justify-between">
        <div className="flex gap-3 items-center flex-wrap">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
            <input type="text" placeholder="Search stores..." value={searchQuery} onChange={e => setSearchQuery(e.target.value)}
              className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-emerald-500 focus:border-transparent" />
          </div>
          <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)}
            className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-emerald-500">
            <option value="">All Status</option>
            {STORE_STATUSES.map(s => <option key={s} value={s}>{formatRole(s)}</option>)}
          </select>
        </div>
        <button onClick={() => { resetForm(); setEditing(null); setShowModal(true) }}
          className="flex items-center gap-2 px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 text-sm font-medium">
          <Plus className="h-4 w-4" /> Add Store
        </button>
      </div>

      {/* Store Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filtered.map((store: any) => (
          <div key={store.id} className="bg-white rounded-xl border border-gray-200 shadow-sm hover:shadow-lg transition-all duration-300 overflow-hidden">
            {/* Header */}
            <div className="bg-gradient-to-r from-emerald-500 to-teal-500 px-5 py-4 text-white">
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="text-lg font-bold">{store.name}</h3>
                  <p className="text-emerald-100 text-sm font-mono">{store.code}</p>
                </div>
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${store.status === 'active' ? 'bg-white/20 text-white' : 'bg-white/30 text-white'}`}>
                  {formatRole(store.status)}
                </span>
              </div>
            </div>

            {/* Body */}
            <div className="p-5 space-y-3">
              <div className="flex items-start gap-2 text-sm text-gray-600">
                <MapPin className="h-4 w-4 mt-0.5 text-gray-400 flex-shrink-0" />
                <span>{store.address}, {store.city}{store.sub_city ? `, ${store.sub_city}` : ''}</span>
              </div>
              {store.phone_number && (
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <Phone className="h-4 w-4 text-gray-400" /><span>{store.phone_number}</span>
                </div>
              )}
              {store.email && (
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <Mail className="h-4 w-4 text-gray-400" /><span>{store.email}</span>
                </div>
              )}

              {/* Stats Grid */}
              <div className="grid grid-cols-3 gap-2 pt-2">
                <div className="bg-gray-50 rounded-lg p-2 text-center">
                  <p className="text-xs text-gray-500">Staff</p>
                  <p className="text-lg font-bold text-gray-900">{store.active_staff_count || 0}</p>
                </div>
                <div className="bg-gray-50 rounded-lg p-2 text-center">
                  <p className="text-xs text-gray-500">Capacity</p>
                  <p className="text-lg font-bold text-gray-900">{store.max_daily_orders}</p>
                </div>
                <div className="bg-gray-50 rounded-lg p-2 text-center">
                  <p className="text-xs text-gray-500">Rating</p>
                  <p className="text-lg font-bold text-gray-900 flex items-center justify-center gap-1">{store.rating || 0}<Star className="h-3 w-3 text-yellow-500" /></p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div className="bg-emerald-50 rounded-lg p-2 text-center">
                  <p className="text-xs text-gray-500">Machines</p>
                  <p className="text-sm font-bold">{store.washing_machines_count} wash / {store.dryers_count} dry</p>
                </div>
                <div className="bg-blue-50 rounded-lg p-2 text-center">
                  <p className="text-xs text-gray-500">Hours</p>
                  <p className="text-sm font-bold">{store.is_24_hours ? '24/7' : 'Standard'}</p>
                </div>
              </div>

              {/* Financial */}
              <div className="bg-gradient-to-r from-gray-50 to-gray-100 rounded-lg p-3">
                <div className="grid grid-cols-3 gap-2 text-center">
                  <div>
                    <p className="text-xs text-gray-500">Rent</p>
                    <p className="text-xs font-bold text-gray-700">{formatCurrency(store.monthly_rent || 0)}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">Revenue</p>
                    <p className="text-xs font-bold text-green-700">{formatCurrency(store.total_revenue || 0)}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500">Target</p>
                    <p className="text-xs font-bold text-blue-700">{formatCurrency(store.monthly_target_revenue || 0)}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="border-t border-gray-100 px-5 py-3 flex justify-end gap-2">
              <button onClick={() => openEdit(store)} className="flex items-center gap-1 px-3 py-1.5 text-sm font-medium text-indigo-600 hover:bg-indigo-50 rounded-lg">
                <Edit2 className="h-3.5 w-3.5" /> Edit
              </button>
              <button onClick={() => handleDelete(store.id)} className="flex items-center gap-1 px-3 py-1.5 text-sm font-medium text-red-600 hover:bg-red-50 rounded-lg">
                <Trash2 className="h-3.5 w-3.5" /> Delete
              </button>
            </div>
          </div>
        ))}
        {filtered.length === 0 && (
          <div className="col-span-full text-center py-12 text-gray-500">No stores found. Create one to get started.</div>
        )}
      </div>

      {/* ============ STORE MODAL ============ */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white border-b px-6 py-4 flex justify-between items-center z-10">
              <h3 className="text-xl font-bold text-gray-900">{editing ? 'Edit Store' : 'Add New Store'}</h3>
              <button onClick={() => { setShowModal(false); setEditing(null) }} className="p-2 hover:bg-gray-100 rounded-lg"><X className="h-5 w-5" /></button>
            </div>
            <div className="p-6 space-y-6">
              {/* Basic Info */}
              <div>
                <h4 className="text-sm font-semibold text-gray-700 mb-3 flex items-center gap-2"><Building className="h-4 w-4" /> Basic Information</h4>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-gray-600 mb-1">Store Name *</label>
                    <input type="text" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-emerald-500" />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-600 mb-1">Store Code *</label>
                    <input type="text" value={form.code} onChange={e => setForm({ ...form, code: e.target.value })} placeholder="e.g., WL-001"
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-emerald-500" />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-600 mb-1">Type</label>
                    <select value={form.store_type} onChange={e => setForm({ ...form, store_type: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-emerald-500">
                      {STORE_TYPES.map(t => <option key={t} value={t}>{formatRole(t)}</option>)}
                    </select>
                  </div>
                  <div className="md:col-span-3">
                    <label className="block text-xs font-medium text-gray-600 mb-1">Description</label>
                    <textarea value={form.description} onChange={e => setForm({ ...form, description: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-emerald-500" rows={2} />
                  </div>
                </div>
              </div>

              {/* Contact */}
              <div>
                <h4 className="text-sm font-semibold text-gray-700 mb-3 flex items-center gap-2"><Phone className="h-4 w-4" /> Contact</h4>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-gray-600 mb-1">Phone</label>
                    <input type="text" value={form.phone_number} onChange={e => setForm({ ...form, phone_number: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-emerald-500" />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-600 mb-1">Email</label>
                    <input type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-emerald-500" />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-600 mb-1">Manager</label>
                    <select value={form.manager_staff_id} onChange={e => setForm({ ...form, manager_staff_id: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-emerald-500">
                      <option value="">Select Manager</option>
                      {staffList.filter(s => ['general_manager', 'branch_manager', 'operations_manager'].includes(s.staff_role)).map((s: any) => (
                        <option key={s.id} value={s.id}>{s.full_name || `${s.first_name} ${s.last_name}`}</option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              {/* Location */}
              <div>
                <h4 className="text-sm font-semibold text-gray-700 mb-3 flex items-center gap-2"><MapPin className="h-4 w-4" /> Location</h4>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="md:col-span-2">
                    <label className="block text-xs font-medium text-gray-600 mb-1">Address *</label>
                    <input type="text" value={form.address} onChange={e => setForm({ ...form, address: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-emerald-500" />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-600 mb-1">City *</label>
                    <input type="text" value={form.city} onChange={e => setForm({ ...form, city: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-emerald-500" />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-600 mb-1">Sub City</label>
                    <input type="text" value={form.sub_city} onChange={e => setForm({ ...form, sub_city: e.target.value })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-emerald-500" />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-600 mb-1">Latitude</label>
                    <input type="number" step="0.0001" value={form.latitude} onChange={e => setForm({ ...form, latitude: parseFloat(e.target.value) || 0 })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-emerald-500" />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-600 mb-1">Longitude</label>
                    <input type="number" step="0.0001" value={form.longitude} onChange={e => setForm({ ...form, longitude: parseFloat(e.target.value) || 0 })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-emerald-500" />
                  </div>
                </div>
              </div>

              {/* Capacity & Equipment */}
              <div>
                <h4 className="text-sm font-semibold text-gray-700 mb-3 flex items-center gap-2"><Wrench className="h-4 w-4" /> Capacity & Equipment</h4>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-gray-600 mb-1">Max Orders/Day</label>
                    <input type="number" value={form.max_daily_orders} onChange={e => setForm({ ...form, max_daily_orders: parseInt(e.target.value) || 0 })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-emerald-500" />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-600 mb-1">Washing Machines</label>
                    <input type="number" value={form.washing_machines_count} onChange={e => setForm({ ...form, washing_machines_count: parseInt(e.target.value) || 0 })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-emerald-500" />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-600 mb-1">Dryers</label>
                    <input type="number" value={form.dryers_count} onChange={e => setForm({ ...form, dryers_count: parseInt(e.target.value) || 0 })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-emerald-500" />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-600 mb-1">Service Radius (km)</label>
                    <input type="number" value={form.service_radius} onChange={e => setForm({ ...form, service_radius: parseFloat(e.target.value) || 0 })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-emerald-500" />
                  </div>
                </div>
                <div className="mt-3 flex items-center gap-2">
                  <input type="checkbox" id="is24h" checked={form.is_24_hours} onChange={e => setForm({ ...form, is_24_hours: e.target.checked })}
                    className="rounded border-gray-300 text-emerald-600 focus:ring-emerald-500" />
                  <label htmlFor="is24h" className="text-sm text-gray-700">Open 24 Hours</label>
                </div>
              </div>

              {/* Financial */}
              <div>
                <h4 className="text-sm font-semibold text-gray-700 mb-3 flex items-center gap-2"><DollarSign className="h-4 w-4" /> Monthly Financials (ETB)</h4>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-gray-600 mb-1">Rent</label>
                    <input type="number" value={form.monthly_rent} onChange={e => setForm({ ...form, monthly_rent: parseFloat(e.target.value) || 0 })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-emerald-500" />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-600 mb-1">Utilities</label>
                    <input type="number" value={form.monthly_utilities} onChange={e => setForm({ ...form, monthly_utilities: parseFloat(e.target.value) || 0 })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-emerald-500" />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-600 mb-1">Target Revenue</label>
                    <input type="number" value={form.monthly_target_revenue} onChange={e => setForm({ ...form, monthly_target_revenue: parseFloat(e.target.value) || 0 })}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-emerald-500" />
                  </div>
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t">
                <button onClick={() => { setShowModal(false); setEditing(null) }}
                  className="px-4 py-2 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50">Cancel</button>
                <button onClick={handleSubmit}
                  className="px-6 py-2 bg-emerald-600 text-white rounded-lg text-sm font-medium hover:bg-emerald-700">{editing ? 'Update' : 'Create'} Store</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default StoreManagement
