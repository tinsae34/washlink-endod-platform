import React, { useState, useEffect } from 'react'
import {
  Store, MapPin, Phone, Mail, Globe, Clock, Settings, Save,
  CheckCircle, XCircle, Edit2, Building2, Wrench,
  CreditCard, Percent, Calendar, Shield, Loader2, AlertTriangle,
  ChevronDown, ChevronUp, FileText
} from 'lucide-react'
import { providerSelfAPI } from '../services/api'
import LocationPicker from '../components/LocationPicker'
import toast from 'react-hot-toast'
import { WASHLINK_PREMIUM_TERMS } from '../constants/washlinkTerms'

interface ProviderData {
  id: string
  company_name: string
  trade_name?: string
  tax_id?: string
  business_license_number?: string
  contact_person_name: string
  contact_person_phone: string
  contact_person_email: string
  contact_person_role: string
  company_phone?: string
  company_email?: string
  website?: string
  address: string
  city: string
  sub_city?: string
  latitude: number
  longitude: number
  service_radius: number
  status: string
  is_active: boolean
  is_available: boolean
  is_verified: boolean
  subscription_status: string
  subscription_expiry?: string
  monetization_type: string
  commission_rate?: number
  business_hours?: Record<string, { open: string; close: string }>
  washing_machines_count: number
  has_industrial_machines: boolean
  has_dryer: boolean
  has_iron: boolean
  has_dry_cleaning: boolean
  has_express_service: boolean
  max_daily_orders: number
  employees_count: number
  average_completion_time: number
  rating: number
  total_orders_completed: number
  total_revenue: number
  logo_url?: string
  banner_url?: string
  description?: string
  created_at: string
  services?: any[]
  terms_and_conditions?: {
    terms_text: string
    accepted: boolean
    manager_name: string
    manager_signature?: string | null
    signed_at?: string
  }
}

const DAYS = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday']
const DEFAULT_HOURS: Record<string, { open: string; close: string }> = {
  monday: { open: '08:00', close: '18:00' },
  tuesday: { open: '08:00', close: '18:00' },
  wednesday: { open: '08:00', close: '18:00' },
  thursday: { open: '08:00', close: '18:00' },
  friday: { open: '08:00', close: '18:00' },
  saturday: { open: '09:00', close: '16:00' },
  sunday: { open: '', close: '' },
}

const ProviderProfile: React.FC = () => {
  const [provider, setProvider] = useState<ProviderData | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [monetizationStatus, setMonetizationStatus] = useState<any>(null)

  // Edit states per section
  const [editingSection, setEditingSection] = useState<string | null>(null)
  const [expandedSection, setExpandedSection] = useState<string>('company')

  // Form data
  const [formData, setFormData] = useState<Partial<ProviderData>>({})
  const [, setBusinessHours] = useState<Record<string, { open: string; close: string }>>(DEFAULT_HOURS)

  // Terms & Conditions state
  const [termsText, setTermsText] = useState('')
  const [managerName, setManagerName] = useState('')
  const [termsAccepted, setTermsAccepted] = useState(false)
  const [savingTerms, setSavingTerms] = useState(false)

  useEffect(() => {
    fetchProfile()
    fetchMonetizationStatus()
  }, [])

  const fetchProfile = async () => {
    try {
      setLoading(true)
      const data = await providerSelfAPI.getMyProfile()
      setProvider(data)
      setFormData(data)
      if (data.business_hours) {
        setBusinessHours({ ...DEFAULT_HOURS, ...data.business_hours })
      }
      if (data.terms_and_conditions) {
        setTermsText(data.terms_and_conditions.terms_text || WASHLINK_PREMIUM_TERMS)
        setManagerName(
          data.terms_and_conditions.manager_name?.trim()
            || data.contact_person_name
            || ''
        )
        setTermsAccepted(data.terms_and_conditions.accepted || false)
      } else {
        setTermsText(WASHLINK_PREMIUM_TERMS)
        setManagerName(data.contact_person_name || '')
        setTermsAccepted(false)
      }
    } catch (error: any) {
      toast.error(error.message || 'Failed to load profile')
    } finally {
      setLoading(false)
    }
  }

  const fetchMonetizationStatus = async () => {
    try {
      const status = await providerSelfAPI.getMonetizationStatus()
      setMonetizationStatus(status)
    } catch (error) {
      console.error('Error fetching monetization status:', error)
    }
  }

  const handleSave = async (section: string) => {
    if (!provider) return
    setSaving(true)
    try {
      const fd = new FormData()

      switch (section) {
        case 'company':
          if (formData.company_name) fd.append('company_name', formData.company_name)
          if (formData.trade_name !== undefined) fd.append('trade_name', formData.trade_name || '')
          if (formData.tax_id !== undefined) fd.append('tax_id', formData.tax_id || '')
          if (formData.business_license_number !== undefined) fd.append('business_license_number', formData.business_license_number || '')
          if (formData.description !== undefined) fd.append('description', formData.description || '')
          break
        case 'contact':
          if (formData.contact_person_name) fd.append('contact_person_name', formData.contact_person_name)
          if (formData.contact_person_phone) fd.append('contact_person_phone', formData.contact_person_phone)
          if (formData.contact_person_email) fd.append('contact_person_email', formData.contact_person_email)
          if (formData.contact_person_role) fd.append('contact_person_role', formData.contact_person_role)
          if (formData.company_phone !== undefined) fd.append('company_phone', formData.company_phone || '')
          if (formData.company_email !== undefined) fd.append('company_email', formData.company_email || '')
          if (formData.website !== undefined) fd.append('website', formData.website || '')
          break
        case 'location':
          if (formData.address) fd.append('address', formData.address)
          if (formData.city) fd.append('city', formData.city)
          if (formData.sub_city !== undefined) fd.append('sub_city', formData.sub_city || '')
          if (formData.latitude) fd.append('latitude', formData.latitude.toString())
          if (formData.longitude) fd.append('longitude', formData.longitude.toString())
          if (formData.service_radius) fd.append('service_radius', formData.service_radius.toString())
          break
        case 'equipment':
          if (formData.washing_machines_count !== undefined) fd.append('washing_machines_count', formData.washing_machines_count.toString())
          if (formData.has_industrial_machines !== undefined) fd.append('has_industrial_machines', formData.has_industrial_machines.toString())
          if (formData.has_dryer !== undefined) fd.append('has_dryer', formData.has_dryer.toString())
          if (formData.has_iron !== undefined) fd.append('has_iron', formData.has_iron.toString())
          if (formData.has_dry_cleaning !== undefined) fd.append('has_dry_cleaning', formData.has_dry_cleaning.toString())
          if (formData.has_express_service !== undefined) fd.append('has_express_service', formData.has_express_service.toString())
          break
        case 'operations':
          if (formData.max_daily_orders !== undefined) fd.append('max_daily_orders', formData.max_daily_orders.toString())
          if (formData.employees_count !== undefined) fd.append('employees_count', formData.employees_count.toString())
          break
      }

      await providerSelfAPI.updateMyProfile(fd)
      toast.success('Profile updated successfully!')
      setEditingSection(null)
      await fetchProfile()
    } catch (error: any) {
      toast.error(error.message || 'Failed to update profile')
    } finally {
      setSaving(false)
    }
  }

  const handleFieldChange = (field: string, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }))
  }

  const handleLocationChange = (lat: number, lng: number, address?: string) => {
    setFormData(prev => ({
      ...prev,
      latitude: lat,
      longitude: lng,
      address: address || prev.address
    }))
  }

  const toggleSection = (section: string) => {
    setExpandedSection(expandedSection === section ? '' : section)
  }

  const startEditing = (section: string) => {
    setEditingSection(section)
    if (provider) setFormData({ ...provider })
    if (section === 'terms' && provider) {
      setTermsAccepted(false)
      if (provider.terms_and_conditions) {
        setTermsText(provider.terms_and_conditions.terms_text || WASHLINK_PREMIUM_TERMS)
        setManagerName(
          provider.terms_and_conditions.manager_name?.trim()
            || provider.contact_person_name
            || ''
        )
      } else {
        setTermsText(WASHLINK_PREMIUM_TERMS)
        setManagerName(provider.contact_person_name || '')
      }
    }
  }

  const cancelEditing = () => {
    setEditingSection(null)
    if (provider) {
      setFormData({ ...provider })
      if (provider.terms_and_conditions) {
        setTermsText(provider.terms_and_conditions.terms_text || WASHLINK_PREMIUM_TERMS)
        setManagerName(
          provider.terms_and_conditions.manager_name?.trim()
            || provider.contact_person_name
            || ''
        )
        setTermsAccepted(provider.terms_and_conditions.accepted || false)
      } else {
        setTermsText(WASHLINK_PREMIUM_TERMS)
        setManagerName(provider.contact_person_name || '')
        setTermsAccepted(false)
      }
    }
  }

  const handleSaveTerms = async () => {
    if (!provider) return
    if (!managerName.trim()) { toast.error('Please enter the manager name'); return }
    if (!termsAccepted) { toast.error('Please accept the terms and conditions'); return }

    setSavingTerms(true)
    try {
      const fd = new FormData()
      fd.append('terms_and_conditions', JSON.stringify({
        terms_text: WASHLINK_PREMIUM_TERMS,
        accepted: true,
        manager_name: managerName,
        manager_signature: null,
        signed_at: new Date().toISOString()
      }))
      await providerSelfAPI.updateMyProfile(fd)
      toast.success('Terms & conditions saved!')
      setEditingSection(null)
      await fetchProfile()
    } catch (error: any) {
      console.error('Save terms error:', error)
      toast.error(error.message || 'Failed to save terms')
    } finally {
      setSavingTerms(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <Loader2 className="h-10 w-10 animate-spin text-purple-600 mx-auto mb-3" />
          <p className="text-gray-500">Loading your profile...</p>
        </div>
      </div>
    )
  }

  if (!provider) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <AlertTriangle className="h-12 w-12 text-red-400 mx-auto mb-3" />
          <p className="text-gray-700 font-medium">Profile not found</p>
          <p className="text-gray-500 text-sm mt-1">Please contact an administrator.</p>
        </div>
      </div>
    )
  }

  const SectionHeader = ({ title, icon: Icon, section, color = 'purple' }: { title: string; icon: any; section: string; color?: string }) => (
    <div
      className="flex items-center justify-between cursor-pointer group"
      onClick={() => toggleSection(section)}
    >
      <div className="flex items-center gap-3">
        <div className={`p-2 bg-${color}-100 rounded-lg group-hover:bg-${color}-200 transition-colors`}>
          <Icon className={`h-5 w-5 text-${color}-600`} />
        </div>
        <h2 className="text-lg font-bold text-gray-900">{title}</h2>
      </div>
      <div className="flex items-center gap-2">
        {editingSection !== section && expandedSection === section && (
          <button
            onClick={(e) => { e.stopPropagation(); startEditing(section) }}
            className="p-2 text-gray-400 hover:text-purple-600 hover:bg-purple-50 rounded-lg transition-all"
            title="Edit"
          >
            <Edit2 size={16} />
          </button>
        )}
        {expandedSection === section ? <ChevronUp size={18} className="text-gray-400" /> : <ChevronDown size={18} className="text-gray-400" />}
      </div>
    </div>
  )

  const EditButtons = ({ section }: { section: string }) => (
    <div className="flex gap-2 pt-4 border-t border-gray-100">
      <button
        onClick={cancelEditing}
        className="flex-1 px-4 py-2.5 border border-gray-300 rounded-xl text-gray-700 hover:bg-gray-50 font-medium transition-colors"
      >
        Cancel
      </button>
      <button
        onClick={() => handleSave(section)}
        disabled={saving}
        className="flex-1 px-4 py-2.5 bg-gradient-to-r from-purple-600 to-indigo-600 text-white rounded-xl hover:from-purple-700 hover:to-indigo-700 font-medium transition-all disabled:opacity-50 flex items-center justify-center gap-2"
      >
        {saving ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
        {saving ? 'Saving...' : 'Save Changes'}
      </button>
    </div>
  )

  const isEditing = (section: string) => editingSection === section
  const isExpanded = (section: string) => expandedSection === section

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Header */}
      <div className="bg-gradient-to-r from-purple-600 via-indigo-600 to-blue-600 rounded-2xl p-6 text-white shadow-xl">
        <div className="flex items-center gap-4">
          <div className="h-16 w-16 rounded-2xl bg-white/20 backdrop-blur-sm flex items-center justify-center border border-white/30">
            {provider.logo_url ? (
              <img src={provider.logo_url} alt={provider.company_name} className="h-16 w-16 rounded-2xl object-cover" />
            ) : (
              <Store size={32} className="text-white" />
            )}
          </div>
          <div className="flex-1">
            <h1 className="text-2xl font-bold flex items-center gap-2">
              {provider.company_name}
              {provider.is_verified && <CheckCircle size={20} className="text-green-300" />}
            </h1>
            <p className="text-white/80 text-sm">{provider.address}, {provider.city}</p>
          </div>
          <div className="text-right hidden sm:block">
            <div className="text-3xl font-bold">{provider.rating?.toFixed(1) || '0.0'}</div>
            <div className="text-white/70 text-sm">★ Rating</div>
          </div>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-6">
          <div className="bg-white/10 backdrop-blur-sm rounded-xl p-3 border border-white/10">
            <div className="text-2xl font-bold">{provider.total_orders_completed}</div>
            <div className="text-white/70 text-xs">Orders Completed</div>
          </div>
          <div className="bg-white/10 backdrop-blur-sm rounded-xl p-3 border border-white/10">
            <div className="text-2xl font-bold">{provider.total_revenue?.toLocaleString() || 0} <span className="text-sm font-normal">ETB</span></div>
            <div className="text-white/70 text-xs">Total Revenue</div>
          </div>
          <div className="bg-white/10 backdrop-blur-sm rounded-xl p-3 border border-white/10">
            <div className="text-2xl font-bold">{provider.employees_count}</div>
            <div className="text-white/70 text-xs">Employees</div>
          </div>
          <div className="bg-white/10 backdrop-blur-sm rounded-xl p-3 border border-white/10">
            <div className="text-2xl font-bold">{provider.services?.length || 0}</div>
            <div className="text-white/70 text-xs">Active Services</div>
          </div>
        </div>
      </div>

      {/* Monetization Status */}
      <div className={`rounded-2xl p-5 border shadow-sm ${
        provider.monetization_type === 'subscription'
          ? 'bg-blue-50 border-blue-200'
          : 'bg-orange-50 border-orange-200'
      }`}>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            {provider.monetization_type === 'subscription' ? (
              <>
                <div className="p-2.5 bg-blue-100 rounded-xl"><CreditCard size={20} className="text-blue-600" /></div>
                <div>
                  <div className="font-bold text-blue-900">Subscription Model</div>
                  <div className="text-sm text-blue-700">Fixed monthly fee — no commission per order</div>
                </div>
              </>
            ) : (
              <>
                <div className="p-2.5 bg-orange-100 rounded-xl"><Percent size={20} className="text-orange-600" /></div>
                <div>
                  <div className="font-bold text-orange-900">Commission Model</div>
                  <div className="text-sm text-orange-700">
                    {provider.commission_rate ? `${(provider.commission_rate * 100).toFixed(0)}%` : '10%'} per order — no subscription fee
                  </div>
                </div>
              </>
            )}
          </div>
          {provider.monetization_type === 'subscription' && (
            <div className="text-right">
              <span className={`inline-flex px-3 py-1 text-xs font-bold rounded-full ${
                provider.subscription_status === 'active' ? 'bg-green-100 text-green-800' :
                provider.subscription_status === 'expired' ? 'bg-red-100 text-red-800' :
                'bg-yellow-100 text-yellow-800'
              }`}>
                {provider.subscription_status?.toUpperCase()}
              </span>
              {provider.subscription_expiry && (
                <div className="text-xs text-gray-500 mt-1 flex items-center justify-end gap-1">
                  <Calendar size={12} />
                  {new Date(provider.subscription_expiry) < new Date()
                    ? 'Expired'
                    : `${Math.ceil((new Date(provider.subscription_expiry).getTime() - Date.now()) / (86400000))} days left`}
                </div>
              )}
            </div>
          )}
        </div>
        {monetizationStatus && !monetizationStatus.can_post_services && (
          <div className="mt-3 p-3 bg-red-50 border border-red-200 rounded-xl flex items-start gap-2">
            <AlertTriangle size={16} className="text-red-500 mt-0.5 shrink-0" />
            <p className="text-sm text-red-700">{monetizationStatus.posting_blocked_reason}</p>
          </div>
        )}
      </div>

      {/* Company Information Section */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="p-5">
          <SectionHeader title="Company Information" icon={Building2} section="company" />
        </div>
        {isExpanded('company') && (
          <div className="px-5 pb-5 space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-600 mb-1">Company Name</label>
                {isEditing('company') ? (
                  <input value={formData.company_name || ''} onChange={e => handleFieldChange('company_name', e.target.value)} className="w-full border border-gray-300 rounded-xl px-3 py-2.5 focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all" />
                ) : (
                  <p className="text-gray-900 font-medium py-2.5">{provider.company_name}</p>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-600 mb-1">Trade Name</label>
                {isEditing('company') ? (
                  <input value={formData.trade_name || ''} onChange={e => handleFieldChange('trade_name', e.target.value)} className="w-full border border-gray-300 rounded-xl px-3 py-2.5 focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all" placeholder="DBA / trading name" />
                ) : (
                  <p className="text-gray-900 py-2.5">{provider.trade_name || '—'}</p>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-600 mb-1">Tax ID</label>
                {isEditing('company') ? (
                  <input value={formData.tax_id || ''} onChange={e => handleFieldChange('tax_id', e.target.value)} className="w-full border border-gray-300 rounded-xl px-3 py-2.5 focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all" placeholder="TIN" />
                ) : (
                  <p className="text-gray-900 py-2.5">{provider.tax_id || '—'}</p>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-600 mb-1">Business License #</label>
                {isEditing('company') ? (
                  <input value={formData.business_license_number || ''} onChange={e => handleFieldChange('business_license_number', e.target.value)} className="w-full border border-gray-300 rounded-xl px-3 py-2.5 focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all" />
                ) : (
                  <p className="text-gray-900 py-2.5">{provider.business_license_number || '—'}</p>
                )}
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-600 mb-1">Description</label>
                {isEditing('company') ? (
                  <textarea value={formData.description || ''} onChange={e => handleFieldChange('description', e.target.value)} rows={3} className="w-full border border-gray-300 rounded-xl px-3 py-2.5 focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all" placeholder="Describe your business..." />
                ) : (
                  <p className="text-gray-900 py-2.5">{provider.description || '—'}</p>
                )}
              </div>
            </div>
            {isEditing('company') && <EditButtons section="company" />}
          </div>
        )}
      </div>

      {/* Contact Details Section */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="p-5">
          <SectionHeader title="Contact Details" icon={Phone} section="contact" color="blue" />
        </div>
        {isExpanded('contact') && (
          <div className="px-5 pb-5 space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-600 mb-1">Contact Person</label>
                {isEditing('contact') ? (
                  <input value={formData.contact_person_name || ''} onChange={e => handleFieldChange('contact_person_name', e.target.value)} className="w-full border border-gray-300 rounded-xl px-3 py-2.5 focus:ring-2 focus:ring-blue-500 focus:border-transparent" />
                ) : (
                  <p className="text-gray-900 font-medium py-2.5">{provider.contact_person_name}</p>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-600 mb-1">Role</label>
                {isEditing('contact') ? (
                  <input value={formData.contact_person_role || ''} onChange={e => handleFieldChange('contact_person_role', e.target.value)} className="w-full border border-gray-300 rounded-xl px-3 py-2.5 focus:ring-2 focus:ring-blue-500 focus:border-transparent" />
                ) : (
                  <p className="text-gray-900 py-2.5">{provider.contact_person_role}</p>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-600 mb-1 flex items-center gap-1.5"><Phone size={14} /> Phone</label>
                {isEditing('contact') ? (
                  <input value={formData.contact_person_phone || ''} onChange={e => handleFieldChange('contact_person_phone', e.target.value)} className="w-full border border-gray-300 rounded-xl px-3 py-2.5 focus:ring-2 focus:ring-blue-500 focus:border-transparent" />
                ) : (
                  <p className="text-gray-900 py-2.5">{provider.contact_person_phone}</p>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-600 mb-1 flex items-center gap-1.5"><Mail size={14} /> Email</label>
                {isEditing('contact') ? (
                  <input type="email" value={formData.contact_person_email || ''} onChange={e => handleFieldChange('contact_person_email', e.target.value)} className="w-full border border-gray-300 rounded-xl px-3 py-2.5 focus:ring-2 focus:ring-blue-500 focus:border-transparent" />
                ) : (
                  <p className="text-gray-900 py-2.5">{provider.contact_person_email}</p>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-600 mb-1">Company Phone</label>
                {isEditing('contact') ? (
                  <input value={formData.company_phone || ''} onChange={e => handleFieldChange('company_phone', e.target.value)} className="w-full border border-gray-300 rounded-xl px-3 py-2.5 focus:ring-2 focus:ring-blue-500 focus:border-transparent" placeholder="Optional" />
                ) : (
                  <p className="text-gray-900 py-2.5">{provider.company_phone || '—'}</p>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-600 mb-1">Company Email</label>
                {isEditing('contact') ? (
                  <input type="email" value={formData.company_email || ''} onChange={e => handleFieldChange('company_email', e.target.value)} className="w-full border border-gray-300 rounded-xl px-3 py-2.5 focus:ring-2 focus:ring-blue-500 focus:border-transparent" placeholder="Optional" />
                ) : (
                  <p className="text-gray-900 py-2.5">{provider.company_email || '—'}</p>
                )}
              </div>
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-600 mb-1 flex items-center gap-1.5"><Globe size={14} /> Website</label>
                {isEditing('contact') ? (
                  <input value={formData.website || ''} onChange={e => handleFieldChange('website', e.target.value)} className="w-full border border-gray-300 rounded-xl px-3 py-2.5 focus:ring-2 focus:ring-blue-500 focus:border-transparent" placeholder="https://www.example.com" />
                ) : (
                  <p className="text-gray-900 py-2.5">
                    {provider.website ? <a href={provider.website} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">{provider.website}</a> : '—'}
                  </p>
                )}
              </div>
            </div>
            {isEditing('contact') && <EditButtons section="contact" />}
          </div>
        )}
      </div>

      {/* Location Section */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="p-5">
          <SectionHeader title="Location & Service Area" icon={MapPin} section="location" color="green" />
        </div>
        {isExpanded('location') && (
          <div className="px-5 pb-5 space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-600 mb-1">Address</label>
                {isEditing('location') ? (
                  <input value={formData.address || ''} onChange={e => handleFieldChange('address', e.target.value)} className="w-full border border-gray-300 rounded-xl px-3 py-2.5 focus:ring-2 focus:ring-green-500 focus:border-transparent" />
                ) : (
                  <p className="text-gray-900 py-2.5">{provider.address}</p>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-600 mb-1">City</label>
                {isEditing('location') ? (
                  <input value={formData.city || ''} onChange={e => handleFieldChange('city', e.target.value)} className="w-full border border-gray-300 rounded-xl px-3 py-2.5 focus:ring-2 focus:ring-green-500 focus:border-transparent" />
                ) : (
                  <p className="text-gray-900 py-2.5">{provider.city}</p>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-600 mb-1">Sub-City</label>
                {isEditing('location') ? (
                  <input value={formData.sub_city || ''} onChange={e => handleFieldChange('sub_city', e.target.value)} className="w-full border border-gray-300 rounded-xl px-3 py-2.5 focus:ring-2 focus:ring-green-500 focus:border-transparent" placeholder="Optional" />
                ) : (
                  <p className="text-gray-900 py-2.5">{provider.sub_city || '—'}</p>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-600 mb-1">Service Radius (km)</label>
                {isEditing('location') ? (
                  <input type="number" value={formData.service_radius || ''} onChange={e => handleFieldChange('service_radius', parseFloat(e.target.value))} className="w-full border border-gray-300 rounded-xl px-3 py-2.5 focus:ring-2 focus:ring-green-500 focus:border-transparent" />
                ) : (
                  <p className="text-gray-900 py-2.5">{provider.service_radius} km</p>
                )}
              </div>
            </div>
            {isEditing('location') && (
              <div>
                <label className="block text-sm font-medium text-gray-600 mb-2">Pin Location on Map</label>
                <LocationPicker
                  latitude={formData.latitude || provider.latitude}
                  longitude={formData.longitude || provider.longitude}
                  onLocationChange={handleLocationChange}
                  height="300px"
                />
              </div>
            )}
            {!isEditing('location') && (
              <div className="bg-gray-50 rounded-xl p-4 flex items-center gap-3">
                <MapPin className="text-green-600" size={20} />
                <div>
                  <span className="text-sm text-gray-600">Coordinates: </span>
                  <span className="text-sm font-mono text-gray-900">{provider.latitude.toFixed(6)}, {provider.longitude.toFixed(6)}</span>
                </div>
              </div>
            )}
            {isEditing('location') && <EditButtons section="location" />}
          </div>
        )}
      </div>

      {/* Equipment & Capacity Section */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="p-5">
          <SectionHeader title="Equipment & Capabilities" icon={Wrench} section="equipment" color="orange" />
        </div>
        {isExpanded('equipment') && (
          <div className="px-5 pb-5 space-y-4">
            {isEditing('equipment') ? (
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-1">Washing Machines Count</label>
                  <input type="number" min={0} value={formData.washing_machines_count || 0} onChange={e => handleFieldChange('washing_machines_count', parseInt(e.target.value))} className="w-full max-w-xs border border-gray-300 rounded-xl px-3 py-2.5 focus:ring-2 focus:ring-orange-500 focus:border-transparent" />
                </div>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                  {[
                    { key: 'has_industrial_machines', label: 'Industrial Machines' },
                    { key: 'has_dryer', label: 'Dryer' },
                    { key: 'has_iron', label: 'Iron' },
                    { key: 'has_dry_cleaning', label: 'Dry Cleaning' },
                    { key: 'has_express_service', label: 'Express Service' },
                  ].map(({ key, label }) => (
                    <label key={key} className={`flex items-center p-3 border-2 rounded-xl cursor-pointer transition-all ${(formData as any)[key] ? 'border-orange-400 bg-orange-50' : 'border-gray-200'}`}>
                      <input type="checkbox" checked={(formData as any)[key] || false} onChange={e => handleFieldChange(key, e.target.checked)} className="mr-2.5 h-4 w-4 text-orange-600 rounded focus:ring-orange-500" />
                      <span className="text-sm font-medium text-gray-800">{label}</span>
                    </label>
                  ))}
                </div>
                <EditButtons section="equipment" />
              </div>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                <div className="bg-gray-50 rounded-xl p-3 flex items-center gap-2">
                  <span className="text-2xl font-bold text-orange-600">{provider.washing_machines_count}</span>
                  <span className="text-sm text-gray-600">Machines</span>
                </div>
                {[
                  { key: 'has_industrial_machines', label: 'Industrial' },
                  { key: 'has_dryer', label: 'Dryer' },
                  { key: 'has_iron', label: 'Iron' },
                  { key: 'has_dry_cleaning', label: 'Dry Clean' },
                  { key: 'has_express_service', label: 'Express' },
                ].map(({ key, label }) => (
                  <div key={key} className={`rounded-xl p-3 flex items-center gap-2 ${(provider as any)[key] ? 'bg-green-50' : 'bg-gray-50'}`}>
                    {(provider as any)[key] ? <CheckCircle size={18} className="text-green-500" /> : <XCircle size={18} className="text-gray-400" />}
                    <span className="text-sm font-medium text-gray-700">{label}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Operations Section */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="p-5">
          <SectionHeader title="Operational Settings" icon={Settings} section="operations" color="indigo" />
        </div>
        {isExpanded('operations') && (
          <div className="px-5 pb-5 space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-600 mb-1">Max Daily Orders</label>
                {isEditing('operations') ? (
                  <input type="number" min={1} value={formData.max_daily_orders || ''} onChange={e => handleFieldChange('max_daily_orders', parseInt(e.target.value))} className="w-full border border-gray-300 rounded-xl px-3 py-2.5 focus:ring-2 focus:ring-indigo-500 focus:border-transparent" />
                ) : (
                  <p className="text-2xl font-bold text-indigo-600 py-2.5">{provider.max_daily_orders}</p>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-600 mb-1">Employees</label>
                {isEditing('operations') ? (
                  <input type="number" min={1} value={formData.employees_count || ''} onChange={e => handleFieldChange('employees_count', parseInt(e.target.value))} className="w-full border border-gray-300 rounded-xl px-3 py-2.5 focus:ring-2 focus:ring-indigo-500 focus:border-transparent" />
                ) : (
                  <p className="text-2xl font-bold text-indigo-600 py-2.5">{provider.employees_count}</p>
                )}
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-600 mb-1">Avg. Completion Time</label>
                <p className="text-2xl font-bold text-indigo-600 py-2.5">{provider.average_completion_time}h</p>
              </div>
            </div>

            {/* Business Hours Display */}
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-2 flex items-center gap-1.5">
                <Clock size={14} /> Business Hours
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {DAYS.map(day => {
                  const hours = provider.business_hours?.[day]
                  return (
                    <div key={day} className={`flex items-center justify-between p-3 rounded-xl ${hours?.open ? 'bg-green-50' : 'bg-gray-50'}`}>
                      <span className="text-sm font-medium text-gray-700 capitalize">{day}</span>
                      {hours?.open ? (
                        <span className="text-sm text-green-700 font-mono">{hours.open} — {hours.close}</span>
                      ) : (
                        <span className="text-sm text-gray-400">Closed</span>
                      )}
                    </div>
                  )
                })}
              </div>
            </div>

            {isEditing('operations') && <EditButtons section="operations" />}
          </div>
        )}
      </div>

      {/* Terms & Conditions */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="p-5">
          <SectionHeader title="Terms & Conditions" icon={FileText} section="terms" color="rose" />
        </div>
        {isExpanded('terms') && (
          <div className="px-5 pb-5 space-y-5">
            {provider.terms_and_conditions?.signed_at && !isEditing('terms') ? (
              <>
                <div className="bg-green-50 border border-green-200 rounded-xl p-4 flex items-start gap-3">
                  <CheckCircle size={20} className="text-green-600 mt-0.5 shrink-0" />
                  <div>
                    <p className="font-semibold text-green-900">Terms accepted</p>
                    <p className="text-sm text-green-700 mt-0.5">
                      Recorded for <strong>{provider.terms_and_conditions.manager_name}</strong> on{' '}
                      {new Date(provider.terms_and_conditions.signed_at).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                    </p>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-600 mb-1">Terms text</label>
                  <div className="bg-gray-50 rounded-xl p-4 text-sm text-gray-700 whitespace-pre-wrap max-h-48 overflow-y-auto border border-gray-100">
                    {provider.terms_and_conditions.terms_text}
                  </div>
                </div>
              </>
            ) : (
              <>
                {!isEditing('terms') && !provider.terms_and_conditions?.signed_at && (
                  <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-4 flex items-start gap-3">
                    <AlertTriangle size={20} className="text-yellow-600 mt-0.5 shrink-0" />
                    <div>
                      <p className="font-semibold text-yellow-900">Terms not yet accepted</p>
                      <p className="text-sm text-yellow-700 mt-0.5">
                        Review the terms, enter the authorized contact name, and confirm with the checkbox.
                      </p>
                      <button
                        type="button"
                        onClick={() => startEditing('terms')}
                        className="mt-3 px-4 py-2 bg-yellow-600 text-white rounded-lg hover:bg-yellow-700 text-sm font-medium transition-colors"
                      >
                        Accept terms & conditions
                      </button>
                    </div>
                  </div>
                )}

                {isEditing('terms') && (
                  <div className="space-y-5">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1.5">WashLink terms & conditions</label>
                      <div className="w-full border border-gray-200 bg-gray-50 rounded-xl px-4 py-3 text-sm text-gray-700 whitespace-pre-wrap leading-relaxed max-h-80 overflow-y-auto">
                        {termsText || WASHLINK_PREMIUM_TERMS}
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1.5">Manager / authorized representative name</label>
                      <input
                        value={managerName}
                        onChange={e => setManagerName(e.target.value)}
                        className="w-full border border-gray-300 rounded-xl px-4 py-2.5 focus:ring-2 focus:ring-rose-500 focus:border-transparent transition-all"
                        placeholder="Full name"
                      />
                    </div>

                    <label className="flex items-start gap-3 p-4 bg-gray-50 rounded-xl border border-gray-200 cursor-pointer hover:bg-gray-100 transition-colors">
                      <input
                        type="checkbox"
                        checked={termsAccepted}
                        onChange={e => setTermsAccepted(e.target.checked)}
                        className="mt-0.5 h-5 w-5 text-rose-600 rounded focus:ring-rose-500"
                      />
                      <div>
                        <p className="text-sm font-medium text-gray-900">I accept the terms & conditions</p>
                        <p className="text-xs text-gray-500 mt-0.5">
                          By checking this box, you confirm you are authorized to agree on behalf of the business and that you have read and accept the terms above.
                        </p>
                      </div>
                    </label>

                    <div className="flex gap-2 pt-2 border-t border-gray-100">
                      <button
                        type="button"
                        onClick={() => {
                          cancelEditing()
                          if (provider?.terms_and_conditions) {
                            setTermsText(provider.terms_and_conditions.terms_text || WASHLINK_PREMIUM_TERMS)
                            setManagerName(
                              provider.terms_and_conditions.manager_name?.trim()
                                || provider.contact_person_name
                                || ''
                            )
                            setTermsAccepted(provider.terms_and_conditions.accepted || false)
                          } else if (provider) {
                            setTermsText(WASHLINK_PREMIUM_TERMS)
                            setManagerName(provider.contact_person_name || '')
                            setTermsAccepted(false)
                          }
                        }}
                        className="flex-1 px-4 py-2.5 border border-gray-300 rounded-xl text-gray-700 hover:bg-gray-50 font-medium transition-colors"
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        onClick={handleSaveTerms}
                        disabled={savingTerms}
                        className="flex-1 px-4 py-2.5 bg-gradient-to-r from-rose-600 to-pink-600 text-white rounded-xl hover:from-rose-700 hover:to-pink-700 font-medium transition-all disabled:opacity-50 flex items-center justify-center gap-2"
                      >
                        {savingTerms ? <Loader2 size={16} className="animate-spin" /> : <CheckCircle size={16} />}
                        {savingTerms ? 'Saving...' : 'Save acceptance'}
                      </button>
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        )}
      </div>

      {/* Account Details (Read-only) */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="p-5">
          <SectionHeader title="Account Details" icon={Shield} section="account" color="gray" />
        </div>
        {isExpanded('account') && (
          <div className="px-5 pb-5">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-gray-50 rounded-xl p-4">
                <div className="text-xs text-gray-500 uppercase tracking-wide mb-1">Status</div>
                <span className={`inline-flex px-3 py-1 text-sm font-bold rounded-full ${provider.is_active ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                  {provider.is_active ? 'Active' : 'Inactive'}
                </span>
              </div>
              <div className="bg-gray-50 rounded-xl p-4">
                <div className="text-xs text-gray-500 uppercase tracking-wide mb-1">Verification</div>
                <span className={`inline-flex px-3 py-1 text-sm font-bold rounded-full ${provider.is_verified ? 'bg-blue-100 text-blue-800' : 'bg-yellow-100 text-yellow-800'}`}>
                  {provider.is_verified ? 'Verified' : 'Pending Verification'}
                </span>
              </div>
              <div className="bg-gray-50 rounded-xl p-4">
                <div className="text-xs text-gray-500 uppercase tracking-wide mb-1">Member Since</div>
                <div className="text-sm font-medium text-gray-900">{new Date(provider.created_at).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</div>
              </div>
              <div className="bg-gray-50 rounded-xl p-4">
                <div className="text-xs text-gray-500 uppercase tracking-wide mb-1">Provider ID</div>
                <div className="text-sm font-mono text-gray-600">{provider.id}</div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default ProviderProfile
