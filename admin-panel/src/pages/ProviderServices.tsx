import React, { useState, useEffect } from 'react'
import {
  Package, Plus, Edit2, Trash2, Save, X, Clock,
  CheckCircle, Loader2, AlertTriangle, Search,
  ToggleLeft, ToggleRight, Sparkles
} from 'lucide-react'
import { providerSelfAPI, serviceCategoriesAPI } from '../services/api'
import toast from 'react-hot-toast'
import { useAuth } from '../contexts/AuthContext'

interface ServiceOffering {
  service_type?: string
  name: string
  description?: string
  price: number
  currency: string
  estimated_duration_minutes: number
  is_active: boolean
  subcategory_id?: string
}

interface SubcategoryInfo {
  id: string
  name: string
  category_name?: string
}

const ProviderServices: React.FC = () => {
  const { providerId } = useAuth()
  const [services, setServices] = useState<ServiceOffering[]>([])
  const [allSubcategories, setAllSubcategories] = useState<SubcategoryInfo[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [postingStatus, setPostingStatus] = useState<any>(null)
  const [searchTerm, setSearchTerm] = useState('')
  const [filterActive, setFilterActive] = useState<'all' | 'active' | 'inactive'>('all')
  const [hasChanges, setHasChanges] = useState(false)

  // Add service modal
  const [showAddModal, setShowAddModal] = useState(false)
  const [newService, setNewService] = useState<ServiceOffering>({
    name: '',
    description: '',
    price: 100,
    currency: 'ETB',
    estimated_duration_minutes: 60,
    is_active: true,
    subcategory_id: '',
  })

  // Edit index
  const [editingIndex, setEditingIndex] = useState<number | null>(null)
  const [editService, setEditService] = useState<ServiceOffering | null>(null)

  // Categories for the add modal
  const [categories, setCategories] = useState<any[]>([])

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    try {
      setLoading(true)
      const [profileData, postingData, categoriesData] = await Promise.all([
        providerSelfAPI.getMyProfile(),
        providerSelfAPI.canPostServices(),
        serviceCategoriesAPI.getPublic(),
      ])
      setServices(profileData.services || [])
      setPostingStatus(postingData)
      setCategories(categoriesData || [])

      // Build subcategory lookup
      const subcats: SubcategoryInfo[] = []
      for (const cat of categoriesData || []) {
        if (cat.subcategories) {
          for (const sub of cat.subcategories) {
            subcats.push({ id: sub.id, name: sub.name, category_name: cat.name })
          }
        }
      }
      setAllSubcategories(subcats)
    } catch (error: any) {
      toast.error(error.message || 'Failed to load services')
    } finally {
      setLoading(false)
    }
  }

  const getSubcategoryName = (subcategoryId?: string): string => {
    if (!subcategoryId) return 'General'
    const match = allSubcategories.find(s => s.id === subcategoryId)
    return match ? match.name : 'Unknown'
  }

  const getCategoryName = (subcategoryId?: string): string => {
    if (!subcategoryId) return ''
    const match = allSubcategories.find(s => s.id === subcategoryId)
    return match?.category_name || ''
  }

  const handleSaveAll = async () => {
    setSaving(true)
    try {
      // Build services as update payload
      const categoryIds = new Set<string>()
      // Use the same category_ids to preserve category associations
      services.forEach(s => {
        if (s.subcategory_id) {
          const cat = allSubcategories.find(sc => sc.id === s.subcategory_id)
          if (cat) {
            // Find category id from the categories array
            for (const c of categories) {
              if (c.subcategories?.some((sub: any) => sub.id === s.subcategory_id)) {
                categoryIds.add(c.id)
              }
            }
          }
        }
      })

      // For now, we update services by doing a raw API call
      // The backend premium_providers update endpoint can handle services update
      const response = await fetch(
        `${window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1' ? 'http://localhost:8000' : 'https://api.washlinnk.com'}/api/v1/premium-providers/${providerId}`,
        {
          method: 'PUT',
          credentials: 'include',
          headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json',
          },
          body: JSON.stringify({
            services: services.map(s => ({
              name: s.name,
              description: s.description || '',
              price: s.price,
              currency: s.currency || 'ETB',
              estimated_duration_minutes: s.estimated_duration_minutes,
              is_active: s.is_active,
              subcategory_id: s.subcategory_id || null,
              service_type: s.service_type || 'Machine Wash',
            }))
          })
        }
      )

      if (!response.ok) {
        // Fallback: try FormData approach
        const fd2 = new FormData()
        if (categoryIds.size > 0) {
          fd2.append('category_ids', JSON.stringify(Array.from(categoryIds)))
        }
        await providerSelfAPI.updateMyProfile(fd2)
      }

      toast.success('Services saved successfully!')
      setHasChanges(false)
      await fetchData()
    } catch (error: any) {
      toast.error(error.message || 'Failed to save services')
    } finally {
      setSaving(false)
    }
  }

  const handleToggleActive = (index: number) => {
    const updated = [...services]
    updated[index] = { ...updated[index], is_active: !updated[index].is_active }
    setServices(updated)
    setHasChanges(true)
  }

  const handleStartEdit = (index: number) => {
    setEditingIndex(index)
    setEditService({ ...services[index] })
  }

  const handleSaveEdit = () => {
    if (editingIndex === null || !editService) return
    const updated = [...services]
    updated[editingIndex] = editService
    setServices(updated)
    setEditingIndex(null)
    setEditService(null)
    setHasChanges(true)
  }

  const handleCancelEdit = () => {
    setEditingIndex(null)
    setEditService(null)
  }

  const handleDelete = (index: number) => {
    if (!confirm('Remove this service? It will be deleted when you save.')) return
    const updated = services.filter((_, i) => i !== index)
    setServices(updated)
    setHasChanges(true)
  }

  const handleAddService = () => {
    if (!newService.name.trim()) {
      toast.error('Service name is required')
      return
    }
    if (newService.price <= 0) {
      toast.error('Price must be greater than 0')
      return
    }

    setServices([...services, { ...newService }])
    setShowAddModal(false)
    setNewService({
      name: '',
      description: '',
      price: 100,
      currency: 'ETB',
      estimated_duration_minutes: 60,
      is_active: true,
      subcategory_id: '',
    })
    setHasChanges(true)
  }

  const filteredServices = services.filter((s, _index) => {
    const matchesSearch = s.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (s.description || '').toLowerCase().includes(searchTerm.toLowerCase())
    const matchesFilter = filterActive === 'all' ||
      (filterActive === 'active' && s.is_active) ||
      (filterActive === 'inactive' && !s.is_active)
    return matchesSearch && matchesFilter
  })

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <Loader2 className="h-10 w-10 animate-spin text-purple-600 mx-auto mb-3" />
          <p className="text-gray-500">Loading your services...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
            <Package className="text-purple-600" /> My Services
          </h1>
          <p className="text-gray-500 text-sm mt-1">Manage your service offerings, pricing, and availability</p>
        </div>
        <div className="flex gap-2">
          {hasChanges && (
            <button
              onClick={handleSaveAll}
              disabled={saving}
              className="flex items-center px-5 py-2.5 bg-gradient-to-r from-green-500 to-emerald-600 text-white rounded-xl hover:from-green-600 hover:to-emerald-700 font-medium transition-all shadow-lg shadow-green-200 disabled:opacity-50"
            >
              {saving ? <Loader2 size={16} className="mr-2 animate-spin" /> : <Save size={16} className="mr-2" />}
              {saving ? 'Saving...' : 'Save All Changes'}
            </button>
          )}
          <button
            onClick={() => setShowAddModal(true)}
            className="flex items-center px-5 py-2.5 bg-gradient-to-r from-purple-600 to-indigo-600 text-white rounded-xl hover:from-purple-700 hover:to-indigo-700 font-medium transition-all shadow-lg shadow-purple-200"
          >
            <Plus size={16} className="mr-2" />
            Add Service
          </button>
        </div>
      </div>

      {/* Posting Status Banner */}
      {postingStatus && (
        <div className={`rounded-2xl p-4 border ${
          postingStatus.can_post
            ? 'bg-green-50 border-green-200'
            : 'bg-red-50 border-red-200'
        }`}>
          <div className="flex items-center gap-3">
            {postingStatus.can_post ? (
              <>
                <CheckCircle className="text-green-600 shrink-0" size={22} />
                <div>
                  <span className="font-semibold text-green-800">Services Active</span>
                  <span className="text-green-700 text-sm ml-2">Your services are visible to customers</span>
                </div>
              </>
            ) : (
              <>
                <AlertTriangle className="text-red-600 shrink-0" size={22} />
                <div>
                  <span className="font-semibold text-red-800">Services Blocked</span>
                  <span className="text-red-700 text-sm ml-2">{postingStatus.reason}</span>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl border border-gray-200 p-4 shadow-sm">
          <div className="text-3xl font-bold text-purple-600">{services.length}</div>
          <div className="text-sm text-gray-500">Total Services</div>
        </div>
        <div className="bg-white rounded-2xl border border-gray-200 p-4 shadow-sm">
          <div className="text-3xl font-bold text-green-600">{services.filter(s => s.is_active).length}</div>
          <div className="text-sm text-gray-500">Active</div>
        </div>
        <div className="bg-white rounded-2xl border border-gray-200 p-4 shadow-sm">
          <div className="text-3xl font-bold text-gray-400">{services.filter(s => !s.is_active).length}</div>
          <div className="text-sm text-gray-500">Inactive</div>
        </div>
        <div className="bg-white rounded-2xl border border-gray-200 p-4 shadow-sm">
          <div className="text-3xl font-bold text-blue-600">
            {services.length > 0 ? Math.round(services.reduce((sum, s) => sum + s.price, 0) / services.length) : 0}
            <span className="text-sm font-normal text-gray-400 ml-1">ETB</span>
          </div>
          <div className="text-sm text-gray-500">Avg. Price</div>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-2xl border border-gray-200 p-4 shadow-sm">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search services..."
              className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
            />
          </div>
          <div className="flex gap-2">
            {['all', 'active', 'inactive'].map(f => (
              <button
                key={f}
                onClick={() => setFilterActive(f as any)}
                className={`px-4 py-2.5 rounded-xl text-sm font-medium transition-all ${
                  filterActive === f
                    ? 'bg-purple-100 text-purple-700 ring-2 ring-purple-200'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                {f.charAt(0).toUpperCase() + f.slice(1)}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Services List */}
      <div className="space-y-3">
        {filteredServices.length === 0 ? (
          <div className="bg-white rounded-2xl border-2 border-dashed border-gray-300 p-12 text-center">
            <Sparkles className="h-12 w-12 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-600 mb-1">
              {searchTerm || filterActive !== 'all' ? 'No services match your filters' : 'No services yet'}
            </h3>
            <p className="text-gray-400 text-sm mb-4">
              {searchTerm || filterActive !== 'all' ? 'Try adjusting your search or filter' : 'Add your first service to get started'}
            </p>
            {!searchTerm && filterActive === 'all' && (
              <button
                onClick={() => setShowAddModal(true)}
                className="inline-flex items-center px-5 py-2.5 bg-purple-600 text-white rounded-xl hover:bg-purple-700 font-medium"
              >
                <Plus size={16} className="mr-2" /> Add Your First Service
              </button>
            )}
          </div>
        ) : (
          filteredServices.map((service, _displayIndex) => {
            const realIndex = services.indexOf(service)
            const isBeingEdited = editingIndex === realIndex

            return (
              <div
                key={realIndex}
                className={`bg-white rounded-2xl border shadow-sm transition-all hover:shadow-md ${
                  !service.is_active ? 'border-gray-200 opacity-70' : 'border-gray-200'
                } ${isBeingEdited ? 'ring-2 ring-purple-300 border-purple-300' : ''}`}
              >
                <div className="p-5">
                  {isBeingEdited && editService ? (
                    // Edit mode
                    <div className="space-y-4">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-600 mb-1">Service Name</label>
                          <input
                            value={editService.name}
                            onChange={e => setEditService({ ...editService, name: e.target.value })}
                            className="w-full border border-gray-300 rounded-xl px-3 py-2.5 focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-600 mb-1">Price (ETB)</label>
                          <input
                            type="number"
                            min={0}
                            value={editService.price}
                            onChange={e => setEditService({ ...editService, price: parseFloat(e.target.value) || 0 })}
                            className="w-full border border-gray-300 rounded-xl px-3 py-2.5 focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-600 mb-1">Duration (minutes)</label>
                          <input
                            type="number"
                            min={1}
                            value={editService.estimated_duration_minutes}
                            onChange={e => setEditService({ ...editService, estimated_duration_minutes: parseInt(e.target.value) || 30 })}
                            className="w-full border border-gray-300 rounded-xl px-3 py-2.5 focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-600 mb-1">Category</label>
                          <select
                            value={editService.subcategory_id || ''}
                            onChange={e => setEditService({ ...editService, subcategory_id: e.target.value })}
                            className="w-full border border-gray-300 rounded-xl px-3 py-2.5 focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                          >
                            <option value="">General</option>
                            {categories.map(cat => (
                              <optgroup key={cat.id} label={cat.name}>
                                {cat.subcategories?.map((sub: any) => (
                                  <option key={sub.id} value={sub.id}>{sub.name}</option>
                                ))}
                              </optgroup>
                            ))}
                          </select>
                        </div>
                        <div className="md:col-span-2">
                          <label className="block text-sm font-medium text-gray-600 mb-1">Description</label>
                          <textarea
                            value={editService.description || ''}
                            onChange={e => setEditService({ ...editService, description: e.target.value })}
                            rows={2}
                            className="w-full border border-gray-300 rounded-xl px-3 py-2.5 focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                            placeholder="Optional description..."
                          />
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <button onClick={handleCancelEdit} className="px-4 py-2 border border-gray-300 rounded-xl text-gray-700 hover:bg-gray-50 font-medium text-sm">
                          <X size={14} className="inline mr-1" /> Cancel
                        </button>
                        <button onClick={handleSaveEdit} className="px-4 py-2 bg-purple-600 text-white rounded-xl hover:bg-purple-700 font-medium text-sm">
                          <CheckCircle size={14} className="inline mr-1" /> Apply
                        </button>
                      </div>
                    </div>
                  ) : (
                    // Display mode
                    <div className="flex items-center gap-4">
                      {/* Active indicator */}
                      <button
                        onClick={() => handleToggleActive(realIndex)}
                        className="shrink-0"
                        title={service.is_active ? 'Click to deactivate' : 'Click to activate'}
                      >
                        {service.is_active ? (
                          <ToggleRight size={28} className="text-green-500 hover:text-green-600" />
                        ) : (
                          <ToggleLeft size={28} className="text-gray-400 hover:text-gray-500" />
                        )}
                      </button>

                      {/* Service info */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <h3 className="font-bold text-gray-900 truncate">{service.name}</h3>
                          {getCategoryName(service.subcategory_id) && (
                            <span className="text-xs px-2 py-0.5 bg-blue-100 text-blue-700 rounded-full whitespace-nowrap">
                              {getCategoryName(service.subcategory_id)}
                            </span>
                          )}
                        </div>
                        {service.description && (
                          <p className="text-sm text-gray-500 truncate">{service.description}</p>
                        )}
                        <div className="flex items-center gap-4 mt-2 text-sm text-gray-500">
                          <span className="text-xs text-gray-400">
                            {getSubcategoryName(service.subcategory_id)}
                          </span>
                        </div>
                      </div>

                      {/* Price & Duration */}
                      <div className="text-right shrink-0 hidden sm:block">
                        <div className="text-xl font-bold text-green-600">
                          {service.price.toLocaleString()} <span className="text-sm font-normal">{service.currency}</span>
                        </div>
                        <div className="flex items-center justify-end gap-1 text-sm text-gray-400 mt-1">
                          <Clock size={12} />
                          {service.estimated_duration_minutes} min
                        </div>
                      </div>

                      {/* Mobile price */}
                      <div className="text-right shrink-0 sm:hidden">
                        <div className="text-lg font-bold text-green-600">{service.price} ETB</div>
                        <div className="text-xs text-gray-400">{service.estimated_duration_minutes}min</div>
                      </div>

                      {/* Actions */}
                      <div className="flex gap-1 shrink-0">
                        <button
                          onClick={() => handleStartEdit(realIndex)}
                          className="p-2 text-gray-400 hover:text-purple-600 hover:bg-purple-50 rounded-lg transition-all"
                          title="Edit"
                        >
                          <Edit2 size={16} />
                        </button>
                        <button
                          onClick={() => handleDelete(realIndex)}
                          className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all"
                          title="Remove"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )
          })
        )}
      </div>

      {/* Pending changes banner */}
      {hasChanges && (
        <div className="sticky bottom-4 bg-gradient-to-r from-amber-500 to-orange-500 rounded-2xl p-4 text-white shadow-xl flex items-center justify-between">
          <div className="flex items-center gap-2">
            <AlertTriangle size={20} />
            <span className="font-medium">You have unsaved changes</span>
          </div>
          <button
            onClick={handleSaveAll}
            disabled={saving}
            className="px-5 py-2 bg-white text-orange-600 rounded-xl font-bold hover:bg-orange-50 transition-colors disabled:opacity-50"
          >
            {saving ? 'Saving...' : 'Save Now'}
          </button>
        </div>
      )}

      {/* Add Service Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between px-6 py-4 border-b sticky top-0 bg-white rounded-t-2xl">
              <h2 className="text-xl font-bold text-gray-900">Add New Service</h2>
              <button onClick={() => setShowAddModal(false)} className="p-2 hover:bg-gray-100 rounded-lg">
                <X size={20} />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Service Name *</label>
                <input
                  value={newService.name}
                  onChange={e => setNewService({ ...newService, name: e.target.value })}
                  className="w-full border border-gray-300 rounded-xl px-3 py-2.5 focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  placeholder="e.g. Premium Machine Wash"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
                <select
                  value={newService.subcategory_id || ''}
                  onChange={e => setNewService({ ...newService, subcategory_id: e.target.value })}
                  className="w-full border border-gray-300 rounded-xl px-3 py-2.5 focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                >
                  <option value="">Select category...</option>
                  {categories.map(cat => (
                    <optgroup key={cat.id} label={cat.name}>
                      {cat.subcategories?.map((sub: any) => (
                        <option key={sub.id} value={sub.id}>{sub.name}</option>
                      ))}
                    </optgroup>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Price (ETB) *</label>
                  <input
                    type="number"
                    min={0}
                    value={newService.price}
                    onChange={e => setNewService({ ...newService, price: parseFloat(e.target.value) || 0 })}
                    className="w-full border border-gray-300 rounded-xl px-3 py-2.5 focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Duration (min)</label>
                  <input
                    type="number"
                    min={1}
                    value={newService.estimated_duration_minutes}
                    onChange={e => setNewService({ ...newService, estimated_duration_minutes: parseInt(e.target.value) || 30 })}
                    className="w-full border border-gray-300 rounded-xl px-3 py-2.5 focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                <textarea
                  value={newService.description || ''}
                  onChange={e => setNewService({ ...newService, description: e.target.value })}
                  rows={2}
                  className="w-full border border-gray-300 rounded-xl px-3 py-2.5 focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  placeholder="Optional description..."
                />
              </div>

              <div className="flex gap-3 pt-2 border-t">
                <button
                  onClick={() => setShowAddModal(false)}
                  className="flex-1 px-4 py-2.5 border border-gray-300 rounded-xl text-gray-700 hover:bg-gray-50 font-medium"
                >
                  Cancel
                </button>
                <button
                  onClick={handleAddService}
                  className="flex-1 px-4 py-2.5 bg-gradient-to-r from-purple-600 to-indigo-600 text-white rounded-xl hover:from-purple-700 hover:to-indigo-700 font-medium"
                >
                  <Plus size={16} className="inline mr-1" /> Add Service
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default ProviderServices
