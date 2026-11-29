import React, { useState, useEffect } from 'react'
import {
  Monitor, Plus, Edit2, Trash2, Search, X, Package, Wrench,
  AlertTriangle, DollarSign, Archive, RefreshCw, Filter, ChevronDown
} from 'lucide-react'
import { assetsAPI, storesAPI } from '../services/api'
import toast from 'react-hot-toast'

const CATEGORIES = [
  'computer', 'laptop', 'tablet', 'phone', 'printer', 'scanner', 'monitor',
  'washing_machine', 'dryer', 'iron', 'pos_terminal', 'furniture', 'vehicle',
  'networking', 'security_camera', 'air_conditioner', 'generator', 'other'
]
const STATUSES = ['active', 'in_repair', 'decommissioned', 'disposed', 'in_storage', 'reserved']
const CONDITIONS = ['new', 'excellent', 'good', 'fair', 'poor', 'damaged']
const UNITS = ['piece', 'set', 'pair', 'box', 'unit', 'lot']

const fmt = (s: string) => s.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase())
const fmtCurrency = (v: number) => `${v.toLocaleString()} ETB`

const statusBadge = (s: string) => {
  const map: Record<string, string> = {
    active: 'bg-green-100 text-green-800',
    in_repair: 'bg-yellow-100 text-yellow-800',
    decommissioned: 'bg-gray-100 text-gray-600',
    disposed: 'bg-red-100 text-red-800',
    in_storage: 'bg-blue-100 text-blue-800',
    reserved: 'bg-purple-100 text-purple-800',
  }
  return map[s] || 'bg-gray-100 text-gray-800'
}

const condBadge = (c: string) => {
  const map: Record<string, string> = {
    new: 'bg-emerald-100 text-emerald-800',
    excellent: 'bg-green-100 text-green-800',
    good: 'bg-blue-100 text-blue-800',
    fair: 'bg-yellow-100 text-yellow-800',
    poor: 'bg-orange-100 text-orange-800',
    damaged: 'bg-red-100 text-red-800',
  }
  return map[c] || 'bg-gray-100 text-gray-800'
}

const categoryIcon = (c: string) => {
  const icons: Record<string, string> = {
    computer: '💻', laptop: '💻', tablet: '📱', phone: '📱',
    printer: '🖨️', scanner: '📠', monitor: '🖥️',
    washing_machine: '🫧', dryer: '♨️', iron: '👔',
    pos_terminal: '💳', furniture: '🪑', vehicle: '🚗',
    networking: '🌐', security_camera: '📹', air_conditioner: '❄️',
    generator: '⚡', other: '📦',
  }
  return icons[c] || '📦'
}

const emptyForm = {
  name: '', category: 'computer', description: '', brand: '', model: '',
  serial_number: '', status: 'active', condition: 'good',
  store_id: '', department: '', assigned_to_name: '', location_detail: '',
  purchase_date: '', purchase_price: 0, supplier: '', warranty_expiry: '',
  quantity: 1, unit: 'piece', next_maintenance_date: '', maintenance_notes: '', notes: '',
}

const AssetManagement: React.FC = () => {
  const [loading, setLoading] = useState(true)
  const [assets, setAssets] = useState<any[]>([])
  const [stats, setStats] = useState<any>(null)
  const [stores, setStores] = useState<any[]>([])
  const [searchQuery, setSearchQuery] = useState('')
  const [filterCategory, setFilterCategory] = useState('')
  const [filterStatus, setFilterStatus] = useState('')
  const [showModal, setShowModal] = useState(false)
  const [editing, setEditing] = useState<any>(null)
  const [form, setForm] = useState({ ...emptyForm })
  const [showFilters, setShowFilters] = useState(false)

  const fetchData = async () => {
    try {
      setLoading(true)
      const [assetsData, statsData, storesData] = await Promise.all([
        assetsAPI.getAll({ search: searchQuery, category: filterCategory, status: filterStatus }),
        assetsAPI.getStats(),
        storesAPI.getAll().catch(() => []),
      ])
      setAssets(assetsData)
      setStats(statsData)
      setStores(storesData)
    } catch (err: any) {
      toast.error(err.message || 'Failed to load assets')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchData() }, [searchQuery, filterCategory, filterStatus])

  const openCreate = () => {
    setEditing(null)
    setForm({ ...emptyForm })
    setShowModal(true)
  }

  const openEdit = (asset: any) => {
    setEditing(asset)
    setForm({
      name: asset.name || '',
      category: asset.category || 'computer',
      description: asset.description || '',
      brand: asset.brand || '',
      model: asset.model || '',
      serial_number: asset.serial_number || '',
      status: asset.status || 'active',
      condition: asset.condition || 'good',
      store_id: asset.store_id || '',
      department: asset.department || '',
      assigned_to_name: asset.assigned_to_name || '',
      location_detail: asset.location_detail || '',
      purchase_date: asset.purchase_date ? asset.purchase_date.split('T')[0] : '',
      purchase_price: asset.purchase_price || 0,
      supplier: asset.supplier || '',
      warranty_expiry: asset.warranty_expiry ? asset.warranty_expiry.split('T')[0] : '',
      quantity: asset.quantity || 1,
      unit: asset.unit || 'piece',
      next_maintenance_date: asset.next_maintenance_date ? asset.next_maintenance_date.split('T')[0] : '',
      maintenance_notes: asset.maintenance_notes || '',
      notes: asset.notes || '',
    })
    setShowModal(true)
  }

  const handleSubmit = async () => {
    if (!form.name || !form.category) {
      toast.error('Name and category are required')
      return
    }
    try {
      const payload: any = { ...form }
      if (!payload.store_id) delete payload.store_id
      if (payload.purchase_date) payload.purchase_date = new Date(payload.purchase_date).toISOString()
      else delete payload.purchase_date
      if (payload.warranty_expiry) payload.warranty_expiry = new Date(payload.warranty_expiry).toISOString()
      else delete payload.warranty_expiry
      if (payload.next_maintenance_date) payload.next_maintenance_date = new Date(payload.next_maintenance_date).toISOString()
      else delete payload.next_maintenance_date

      // Attach store name
      if (payload.store_id) {
        const store = stores.find((s: any) => (s._id || s.id) === payload.store_id)
        if (store) payload.store_name = store.name
      }

      if (editing) {
        await assetsAPI.update(editing._id || editing.id, payload)
        toast.success('Asset updated')
      } else {
        await assetsAPI.create(payload)
        toast.success('Asset created')
      }
      setShowModal(false)
      fetchData()
    } catch (err: any) {
      toast.error(err.message || 'Failed to save asset')
    }
  }

  const handleDelete = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this asset?')) return
    try {
      await assetsAPI.delete(id)
      toast.success('Asset deleted')
      fetchData()
    } catch (err: any) {
      toast.error(err.message || 'Failed to delete')
    }
  }

  const StatCard = ({ label, value, sub, icon: Icon, color }: any) => (
    <div className="bg-white rounded-xl border border-gray-200 p-5 hover:shadow-md transition-shadow">
      <div className="flex items-center justify-between mb-3">
        <div className={`p-2.5 rounded-lg ${color}`}>
          <Icon className="h-5 w-5" />
        </div>
      </div>
      <p className="text-2xl font-bold text-gray-900">{value}</p>
      <p className="text-sm text-gray-500 mt-0.5">{label}</p>
      {sub && <p className="text-xs text-gray-400 mt-1">{sub}</p>}
    </div>
  )

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Asset Management</h1>
          <p className="text-sm text-gray-500 mt-1">Track and manage all company assets, equipment and inventory</p>
        </div>
        <button onClick={openCreate} className="inline-flex items-center gap-2 px-4 py-2.5 bg-gray-900 text-white rounded-lg hover:bg-gray-800 text-sm font-medium transition-colors">
          <Plus className="h-4 w-4" /> Add Asset
        </button>
      </div>

      {/* Stats */}
      {stats && (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          <StatCard label="Total Assets" value={stats.total_assets} sub={`${stats.total_quantity} items total`} icon={Package} color="bg-blue-50 text-blue-600" />
          <StatCard label="Total Value" value={fmtCurrency(stats.total_value)} icon={DollarSign} color="bg-green-50 text-green-600" />
          <StatCard label="Active" value={stats.by_status?.find((s: any) => s.name === 'active')?.count || 0} icon={Monitor} color="bg-emerald-50 text-emerald-600" />
          <StatCard label="In Repair" value={stats.in_repair} icon={Wrench} color="bg-yellow-50 text-yellow-600" />
          <StatCard label="Needs Maintenance" value={stats.needs_maintenance} icon={AlertTriangle} color="bg-orange-50 text-orange-600" />
          <StatCard label="In Storage" value={stats.by_status?.find((s: any) => s.name === 'in_storage')?.count || 0} icon={Archive} color="bg-slate-50 text-slate-600" />
        </div>
      )}

      {/* Category breakdown */}
      {stats?.by_category && stats.by_category.length > 0 && (
        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <h3 className="text-sm font-semibold text-gray-700 mb-3">Assets by Category</h3>
          <div className="flex flex-wrap gap-2">
            {stats.by_category.map((c: any) => (
              <button
                key={c.name}
                onClick={() => setFilterCategory(filterCategory === c.name ? '' : c.name)}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                  filterCategory === c.name
                    ? 'bg-gray-900 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                <span>{categoryIcon(c.name)}</span>
                {fmt(c.name)}
                <span className="ml-1 px-1.5 py-0.5 rounded-full bg-white/20 text-[10px]">{c.count}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Search & Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search by name, tag, brand, serial number..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400"
          />
        </div>
        <button
          onClick={() => setShowFilters(!showFilters)}
          className={`inline-flex items-center gap-2 px-4 py-2.5 border rounded-lg text-sm font-medium transition-colors ${
            showFilters ? 'bg-gray-900 text-white border-gray-900' : 'bg-white text-gray-700 border-gray-200 hover:bg-gray-50'
          }`}
        >
          <Filter className="h-4 w-4" /> Filters
          <ChevronDown className={`h-3.5 w-3.5 transition-transform ${showFilters ? 'rotate-180' : ''}`} />
        </button>
        <button onClick={fetchData} className="inline-flex items-center gap-2 px-4 py-2.5 border border-gray-200 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors">
          <RefreshCw className="h-4 w-4" /> Refresh
        </button>
      </div>

      {showFilters && (
        <div className="flex flex-wrap gap-3 p-4 bg-gray-50 rounded-lg border border-gray-200">
          <select
            value={filterCategory}
            onChange={e => setFilterCategory(e.target.value)}
            className="px-3 py-2 border border-gray-200 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20"
          >
            <option value="">All Categories</option>
            {CATEGORIES.map(c => <option key={c} value={c}>{fmt(c)}</option>)}
          </select>
          <select
            value={filterStatus}
            onChange={e => setFilterStatus(e.target.value)}
            className="px-3 py-2 border border-gray-200 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20"
          >
            <option value="">All Statuses</option>
            {STATUSES.map(s => <option key={s} value={s}>{fmt(s)}</option>)}
          </select>
          {(filterCategory || filterStatus) && (
            <button onClick={() => { setFilterCategory(''); setFilterStatus('') }} className="text-sm text-red-600 hover:text-red-700 font-medium px-3 py-2">
              Clear filters
            </button>
          )}
        </div>
      )}

      {/* Asset Table */}
      {loading ? (
        <div className="flex justify-center py-20">
          <RefreshCw className="h-8 w-8 animate-spin text-gray-400" />
        </div>
      ) : assets.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-xl border border-gray-200">
          <Package className="h-12 w-12 text-gray-300 mx-auto mb-3" />
          <p className="text-gray-500 font-medium">No assets found</p>
          <p className="text-sm text-gray-400 mt-1">Add your first asset to get started</p>
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-gray-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-200">
                  <th className="text-left px-4 py-3 font-semibold text-gray-600">Asset</th>
                  <th className="text-left px-4 py-3 font-semibold text-gray-600">Tag</th>
                  <th className="text-left px-4 py-3 font-semibold text-gray-600">Category</th>
                  <th className="text-left px-4 py-3 font-semibold text-gray-600">Qty</th>
                  <th className="text-left px-4 py-3 font-semibold text-gray-600">Status</th>
                  <th className="text-left px-4 py-3 font-semibold text-gray-600">Condition</th>
                  <th className="text-left px-4 py-3 font-semibold text-gray-600">Location</th>
                  <th className="text-left px-4 py-3 font-semibold text-gray-600">Value</th>
                  <th className="text-right px-4 py-3 font-semibold text-gray-600">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {assets.map((asset: any) => (
                  <tr key={asset._id || asset.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <span className="text-xl">{categoryIcon(asset.category)}</span>
                        <div>
                          <p className="font-medium text-gray-900">{asset.name}</p>
                          {asset.brand && <p className="text-xs text-gray-400">{asset.brand} {asset.model || ''}</p>}
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <code className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded font-mono">{asset.asset_tag}</code>
                    </td>
                    <td className="px-4 py-3 text-gray-600">{fmt(asset.category)}</td>
                    <td className="px-4 py-3 text-gray-900 font-medium">{asset.quantity} <span className="text-gray-400 font-normal">{asset.unit}</span></td>
                    <td className="px-4 py-3">
                      <span className={`inline-block px-2 py-0.5 rounded-full text-xs font-medium ${statusBadge(asset.status)}`}>
                        {fmt(asset.status)}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`inline-block px-2 py-0.5 rounded-full text-xs font-medium ${condBadge(asset.condition)}`}>
                        {fmt(asset.condition)}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <p className="text-gray-700 text-xs">{asset.store_name || '—'}</p>
                      {asset.location_detail && <p className="text-gray-400 text-xs">{asset.location_detail}</p>}
                    </td>
                    <td className="px-4 py-3 text-gray-900 font-medium">{fmtCurrency(asset.purchase_price || 0)}</td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <button onClick={() => openEdit(asset)} className="p-1.5 hover:bg-blue-50 rounded-lg text-gray-400 hover:text-blue-600 transition-colors">
                          <Edit2 className="h-4 w-4" />
                        </button>
                        <button onClick={() => handleDelete(asset._id || asset.id)} className="p-1.5 hover:bg-red-50 rounded-lg text-gray-400 hover:text-red-600 transition-colors">
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="px-4 py-3 bg-gray-50 border-t border-gray-200 text-xs text-gray-500">
            Showing {assets.length} asset{assets.length !== 1 ? 's' : ''}
          </div>
        </div>
      )}

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-start justify-center pt-10 px-4" onClick={() => setShowModal(false)}>
          <div className="fixed inset-0 bg-black/40" />
          <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[85vh] overflow-hidden" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
              <h2 className="text-lg font-semibold text-gray-900">{editing ? 'Edit Asset' : 'Add New Asset'}</h2>
              <button onClick={() => setShowModal(false)} className="p-1 hover:bg-gray-100 rounded-lg"><X className="h-5 w-5 text-gray-500" /></button>
            </div>
            <div className="overflow-y-auto max-h-[calc(85vh-130px)] p-6 space-y-5">
              {/* Basic Info */}
              <div>
                <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">Basic Information</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div className="col-span-2 sm:col-span-1">
                    <label className="block text-xs font-medium text-gray-600 mb-1">Name *</label>
                    <input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400" placeholder="e.g. Dell Latitude 5520" />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-600 mb-1">Category *</label>
                    <select value={form.category} onChange={e => setForm({ ...form, category: e.target.value })} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20">
                      {CATEGORIES.map(c => <option key={c} value={c}>{fmt(c)}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-600 mb-1">Brand</label>
                    <input value={form.brand} onChange={e => setForm({ ...form, brand: e.target.value })} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400" placeholder="e.g. Dell" />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-600 mb-1">Model</label>
                    <input value={form.model} onChange={e => setForm({ ...form, model: e.target.value })} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400" placeholder="e.g. Latitude 5520" />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-600 mb-1">Serial Number</label>
                    <input value={form.serial_number} onChange={e => setForm({ ...form, serial_number: e.target.value })} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400" />
                  </div>
                  <div className="col-span-2">
                    <label className="block text-xs font-medium text-gray-600 mb-1">Description</label>
                    <textarea value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} rows={2} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400 resize-none" />
                  </div>
                </div>
              </div>

              {/* Status & Quantity */}
              <div>
                <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">Status & Quantity</h3>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-gray-600 mb-1">Status</label>
                    <select value={form.status} onChange={e => setForm({ ...form, status: e.target.value })} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20">
                      {STATUSES.map(s => <option key={s} value={s}>{fmt(s)}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-600 mb-1">Condition</label>
                    <select value={form.condition} onChange={e => setForm({ ...form, condition: e.target.value })} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20">
                      {CONDITIONS.map(c => <option key={c} value={c}>{fmt(c)}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-600 mb-1">Quantity</label>
                    <input type="number" min={1} value={form.quantity} onChange={e => setForm({ ...form, quantity: parseInt(e.target.value) || 1 })} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400" />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-600 mb-1">Unit</label>
                    <select value={form.unit} onChange={e => setForm({ ...form, unit: e.target.value })} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20">
                      {UNITS.map(u => <option key={u} value={u}>{fmt(u)}</option>)}
                    </select>
                  </div>
                </div>
              </div>

              {/* Location */}
              <div>
                <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">Location & Assignment</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-gray-600 mb-1">Store / Branch</label>
                    <select value={form.store_id} onChange={e => setForm({ ...form, store_id: e.target.value })} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20">
                      <option value="">Unassigned</option>
                      {stores.map((s: any) => <option key={s._id || s.id} value={s._id || s.id}>{s.name}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-600 mb-1">Department</label>
                    <input value={form.department} onChange={e => setForm({ ...form, department: e.target.value })} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400" />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-600 mb-1">Assigned To</label>
                    <input value={form.assigned_to_name} onChange={e => setForm({ ...form, assigned_to_name: e.target.value })} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400" placeholder="Staff name" />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-600 mb-1">Location Detail</label>
                    <input value={form.location_detail} onChange={e => setForm({ ...form, location_detail: e.target.value })} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400" placeholder="e.g. Room 3, 2nd Floor" />
                  </div>
                </div>
              </div>

              {/* Purchase & Warranty */}
              <div>
                <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">Purchase & Warranty</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-gray-600 mb-1">Purchase Date</label>
                    <input type="date" value={form.purchase_date} onChange={e => setForm({ ...form, purchase_date: e.target.value })} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400" />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-600 mb-1">Purchase Price (ETB)</label>
                    <input type="number" min={0} value={form.purchase_price} onChange={e => setForm({ ...form, purchase_price: parseFloat(e.target.value) || 0 })} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400" />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-600 mb-1">Supplier</label>
                    <input value={form.supplier} onChange={e => setForm({ ...form, supplier: e.target.value })} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400" />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-600 mb-1">Warranty Expiry</label>
                    <input type="date" value={form.warranty_expiry} onChange={e => setForm({ ...form, warranty_expiry: e.target.value })} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400" />
                  </div>
                </div>
              </div>

              {/* Maintenance */}
              <div>
                <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">Maintenance</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-gray-600 mb-1">Next Maintenance Date</label>
                    <input type="date" value={form.next_maintenance_date} onChange={e => setForm({ ...form, next_maintenance_date: e.target.value })} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400" />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-600 mb-1">Notes</label>
                    <input value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })} className="w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-400" />
                  </div>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-gray-200 bg-gray-50">
              <button onClick={() => setShowModal(false)} className="px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100 rounded-lg transition-colors">Cancel</button>
              <button onClick={handleSubmit} className="px-5 py-2 text-sm font-medium text-white bg-gray-900 hover:bg-gray-800 rounded-lg transition-colors">
                {editing ? 'Update Asset' : 'Create Asset'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default AssetManagement
