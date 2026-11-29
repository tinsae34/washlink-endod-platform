import React, { useState, useEffect } from 'react'
import { Search, MapPin, Star, Phone, Mail, CheckCircle, Store, Crown, CreditCard, Calendar, RefreshCw, Edit, Settings, Percent, Plus, X, Copy, Tag, Key, Eye, EyeOff } from 'lucide-react'
import { premiumProvidersAPI, serviceCategoriesAPI } from '../services/api'
import LocationPicker from '../components/LocationPicker'
import toast from 'react-hot-toast'

interface ServiceOffering {
    service_type: string
    name: string
    description?: string
    price: number
    currency: string
    estimated_duration_minutes?: number
    is_active: boolean
}

interface PremiumProvider {
    id: string
    company_name: string
    contact_person_name: string
    contact_person_email: string
    contact_person_phone: string
    address: string
    location?: {
        type: string
        coordinates: number[]
    }
    is_active: boolean
    is_verified: boolean
    rating: number
    total_orders_completed: number
    total_revenue: number
    subscription_status: string
    subscription_expiry?: string
    monetization_type: 'subscription' | 'commission'
    commission_rate?: number
    logo_url?: string
    services?: ServiceOffering[]
    city?: string
    latitude?: number
    longitude?: number
    service_radius?: number
    employees_count?: number
    max_daily_orders?: number
    description?: string
}

const PremiumProviders: React.FC = () => {
    const [providers, setProviders] = useState<PremiumProvider[]>([])
    const [loading, setLoading] = useState(true)
    const [searchTerm, setSearchTerm] = useState('')
    const [monetizationFilter, setMonetizationFilter] = useState<string>('all')

    const [showMonetizationModal, setShowMonetizationModal] = useState(false)
    const [selectedProvider, setSelectedProvider] = useState<PremiumProvider | null>(null)
    const [selectedMonetizationType, setSelectedMonetizationType] = useState<'subscription' | 'commission'>('commission')
    const [commissionRate, setCommissionRate] = useState('10')
    const [isSubmitting, setIsSubmitting] = useState(false)
    const [showAddForm, setShowAddForm] = useState(false)
    const [addFormData, setAddFormData] = useState({
        company_name: '',
        contact_person_name: '',
        contact_person_phone: '',
        contact_person_email: '',
        contact_person_role: 'Manager',
        address: '',
        city: '',
        latitude: '9.02',
        longitude: '38.74',
        service_radius: '20',
        employees_count: '1',
        max_daily_orders: '100',
        description: '',
        monetization_type: 'subscription',
        password: '',
    })
    const [addLoading, setAddLoading] = useState(false)
    const [addLocationSelected, setAddLocationSelected] = useState(false)
    
    // Categories state
    const [categories, setCategories] = useState<any[]>([])
    const [selectedCategories, setSelectedCategories] = useState<string[]>([])
    const [loadingCategories, setLoadingCategories] = useState(false)

    // Edit state
    const [showEditForm, setShowEditForm] = useState(false)
    const [editFormData, setEditFormData] = useState({
        id: '',
        company_name: '', contact_person_name: '', contact_person_phone: '',
        contact_person_email: '', contact_person_role: 'Manager',
        address: '', city: '', latitude: '9.02', longitude: '38.74',
        service_radius: '20', employees_count: '1', max_daily_orders: '100',
        description: '', monetization_type: 'subscription',
        password: '',
    })
    const [editLoading, setEditLoading] = useState(false)
    const [editSelectedCategories, setEditSelectedCategories] = useState<string[]>([])

    // Password Generation State
    const [showAddPassword, setShowAddPassword] = useState(false)
    const [showEditPassword, setShowEditPassword] = useState(false)

    // Password Result Dialog (shown after create or reset)
    const [passwordDialog, setPasswordDialog] = useState<{ show: boolean; companyName: string; password: string; isReset?: boolean }>({
        show: false, companyName: '', password: ''
    })
    const [showDialogPassword, setShowDialogPassword] = useState(false)
    const [resettingPasswordFor, setResettingPasswordFor] = useState<string | null>(null)

    const generatePassword = (forEdit = false) => {
        const chars = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$"
        let pass = ""
        for (let i = 0; i < 8; i++) pass += chars.charAt(Math.floor(Math.random() * chars.length))
        
        if (forEdit) {
            setEditFormData(prev => ({ ...prev, password: pass }))
            setShowEditPassword(true)
        } else {
            setAddFormData(prev => ({ ...prev, password: pass }))
            setShowAddPassword(true)
        }
    }

    const resetProviderPassword = async (provider: PremiumProvider) => {
        if (!confirm(`Reset password for ${provider.company_name}? The old password will be permanently replaced.`)) return
        
        setResettingPasswordFor(provider.id)
        try {
            // Generate a new password
            const chars = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789"
            let newPass = ""
            for (let i = 0; i < 10; i++) newPass += chars.charAt(Math.floor(Math.random() * chars.length))
            
            // Send to backend
            const fd = new FormData()
            fd.append('password', newPass)
            await premiumProvidersAPI.update(provider.id, fd)
            
            // Show the new password to admin
            setPasswordDialog({
                show: true,
                companyName: provider.company_name,
                password: newPass,
                isReset: true
            })
            setShowDialogPassword(true)
        } catch (err: any) {
            toast.error(err.message || 'Failed to reset password')
        } finally {
            setResettingPasswordFor(null)
        }
    }

    useEffect(() => {
        fetchProviders()
        fetchCategories()
    }, [])
    
    const fetchCategories = async () => {
        try {
            setLoadingCategories(true)
            const data = await serviceCategoriesAPI.getPublic()
            setCategories(data)
        } catch (error) {
            console.error('Failed to fetch categories:', error)
        } finally {
            setLoadingCategories(false)
        }
    }

    const fetchProviders = async () => {
        try {
            setLoading(true)
            const data = await premiumProvidersAPI.getAll()
            setProviders(data)
        } catch (error) {
            toast.error('Failed to fetch premium providers')
            console.error('Error fetching premium providers:', error)
        } finally {
            setLoading(false)
        }
    }

    const openMonetizationModal = (provider: PremiumProvider) => {
        setSelectedProvider(provider)
        setSelectedMonetizationType(provider.monetization_type)
        setCommissionRate(provider.commission_rate ? (provider.commission_rate * 100).toString() : '10')
        setShowMonetizationModal(true)
    }

    const handleMonetizationSubmit = async () => {
        if (!selectedProvider) return

        try {
            setIsSubmitting(true)
            const rate = selectedMonetizationType === 'commission' ? parseFloat(commissionRate) : undefined
            await premiumProvidersAPI.setMonetizationType(selectedProvider.id, selectedMonetizationType, rate)

            if (selectedMonetizationType === 'subscription') {
                toast.success('Provider set to Subscription model. No commission will be charged.')
            } else {
                toast.success(`Provider set to Commission model (${commissionRate}% per order)`)
            }

            await fetchProviders()
            setShowMonetizationModal(false)
            setSelectedProvider(null)
        } catch (error: any) {
            toast.error(error.message || 'Failed to update monetization settings')
        } finally {
            setIsSubmitting(false)
        }
    }

    const handleAddFormChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target
        setAddFormData(prev => ({ ...prev, [name]: value }))
    }

    const handleAddLocationChange = (lat: number, lng: number, address?: string) => {
        setAddFormData(prev => ({
            ...prev,
            latitude: lat.toString(),
            longitude: lng.toString(),
            address: address || prev.address
        }))
        setAddLocationSelected(true)
    }

    const handleAddSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        
        // Validate category selection
        if (selectedCategories.length === 0) {
            toast.error('Please select at least one service category')
            return
        }
        
        setAddLoading(true)
        try {
            const fd = new FormData()
            Object.entries(addFormData).forEach(([k, v]) => fd.append(k, v))
            // Add required boolean fields
            fd.append('has_industrial_machines', 'true')
            fd.append('has_dryer', 'true')
            fd.append('has_iron', 'true')
            fd.append('has_dry_cleaning', 'false')
            fd.append('has_express_service', 'true')
            fd.append('washing_machines_count', '1')
            // Add selected categories as JSON
            fd.append('category_ids', JSON.stringify(selectedCategories))
            const result = await premiumProvidersAPI.create(fd)
            
            // Show the generated password to admin
            const generatedPassword = result?.generated_password || addFormData.password
            if (generatedPassword) {
                setPasswordDialog({
                    show: true,
                    companyName: addFormData.company_name,
                    password: generatedPassword,
                    isReset: false
                })
                setShowDialogPassword(true)
            } else {
                toast.success('Premium provider registered successfully!')
            }
            
            setShowAddForm(false)
            setAddFormData({
                company_name: '', contact_person_name: '', contact_person_phone: '',
                contact_person_email: '', contact_person_role: 'Manager',
                address: '', city: '', latitude: '9.02', longitude: '38.74',
                service_radius: '20', employees_count: '1', max_daily_orders: '100',
                description: '', monetization_type: 'commission', password: '',
            })
            setSelectedCategories([])
            fetchProviders()
        } catch (err: any) {
            toast.error(err.message || 'Failed to register premium provider')
        } finally {
            setAddLoading(false)
        }
    }

    const openEditForm = (provider: PremiumProvider) => {
        setEditFormData({
            id: provider.id,
            company_name: provider.company_name || '',
            contact_person_name: provider.contact_person_name || '',
            contact_person_phone: provider.contact_person_phone || '',
            contact_person_email: provider.contact_person_email || '',
            contact_person_role: 'Manager',
            address: provider.address || '',
            city: provider.city || '',
            latitude: provider.latitude?.toString() || '9.02',
            longitude: provider.longitude?.toString() || '38.74',
            service_radius: provider.service_radius?.toString() || '20',
            employees_count: provider.employees_count?.toString() || '1',
            max_daily_orders: provider.max_daily_orders?.toString() || '100',
            description: provider.description || '',
            monetization_type: provider.monetization_type || 'subscription',
            password: '',
        })
        
        // Extract categories from provider's services
        const providerCategoryIds = new Set<string>()
        if (provider.services && provider.services.length > 0) {
            provider.services.forEach((service: any) => {
                // Find which category this service belongs to by checking subcategory_id
                categories.forEach(cat => {
                    if (cat.subcategories?.some((sub: any) => {
                        // Check if service has subcategory_id that matches this subcategory
                        return service.subcategory_id && service.subcategory_id === sub.id
                    })) {
                        providerCategoryIds.add(cat.id)
                    }
                })
            })
        }
        setEditSelectedCategories(Array.from(providerCategoryIds))
        console.log('Loaded provider categories:', Array.from(providerCategoryIds))
        setShowEditForm(true)
    }

    const handleEditFormChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target
        setEditFormData(prev => ({ ...prev, [name]: value }))
    }

    const handleEditLocationChange = (lat: number, lng: number, address?: string) => {
        setEditFormData(prev => ({
            ...prev,
            latitude: lat.toString(),
            longitude: lng.toString(),
            address: address || prev.address
        }))
    }

    const handleEditSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        
        // Validate category selection
        if (editSelectedCategories.length === 0) {
            toast.error('Please select at least one service category')
            return
        }
        
        console.log('Submitting edit with categories:', editSelectedCategories)
        
        setEditLoading(true)
        try {
            const fd = new FormData()
            Object.entries(editFormData).forEach(([k, v]) => {
                if (k !== 'id') fd.append(k, v)
            })
            // Add selected categories as JSON
            const categoryIdsJson = JSON.stringify(editSelectedCategories)
            console.log('Sending category_ids:', categoryIdsJson)
            fd.append('category_ids', categoryIdsJson)
            
            await premiumProvidersAPI.update(editFormData.id, fd)
            toast.success('Premium provider updated successfully!')
            setShowEditForm(false)
            setEditSelectedCategories([])
            fetchProviders()
        } catch (err: any) {
            console.error('Update error:', err)
            toast.error(err.message || 'Failed to update provider')
        } finally {
            setEditLoading(false)
        }
    }

    const filteredProviders = providers.filter(provider => {
        const searchString = `${provider.company_name} ${provider.contact_person_name} ${provider.contact_person_email}`.toLowerCase()
        const matchesSearch = searchString.includes(searchTerm.toLowerCase())

        let matchesMonetization = true
        if (monetizationFilter !== 'all') {
            matchesMonetization = provider.monetization_type === monetizationFilter
        }

        return matchesSearch && matchesMonetization
    })

    const formatExpiryDate = (dateString?: string) => {
        if (!dateString) return null
        const date = new Date(dateString)
        const now = new Date()
        const isExpired = date < now
        const daysUntil = Math.ceil((date.getTime() - now.getTime()) / (1000 * 60 * 60 * 24))

        return (
            <div className={`flex items-center text-xs ${isExpired ? 'text-red-600' : daysUntil <= 7 ? 'text-yellow-600' : 'text-gray-500'}`}>
                <Calendar size={12} className="mr-1" />
                {isExpired ? 'Expired' : `${daysUntil} days left`}
            </div>
        )
    }

    if (loading) {
        return (
            <div className="flex items-center justify-center h-64">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            </div>
        )
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Premium Providers</h1>
                    <p className="text-gray-600">Manage company profiles and billing models</p>
                </div>
                <div className="flex gap-2">
                    <button
                        onClick={fetchProviders}
                        className="flex items-center px-4 py-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                    >
                        <RefreshCw size={16} className="mr-2" />
                        Refresh
                    </button>
                    <button
                        onClick={() => setShowAddForm(true)}
                        className="flex items-center px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors font-medium"
                    >
                        <Plus size={16} className="mr-2" />
                        Add Premium Provider
                    </button>
                </div>
            </div>

            {/* Stats Summary */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="bg-white rounded-lg shadow-sm border p-4">
                    <div className="flex items-center justify-between">
                        <div>
                            <div className="text-sm text-gray-500">Total Providers</div>
                            <div className="text-2xl font-bold">{providers.length}</div>
                        </div>
                        <div className="p-3 bg-purple-100 rounded-lg">
                            <Store className="h-6 w-6 text-purple-600" />
                        </div>
                    </div>
                </div>
                <div className="bg-white rounded-lg shadow-sm border p-4">
                    <div className="flex items-center justify-between">
                        <div>
                            <div className="text-sm text-gray-500">Subscription Model</div>
                            <div className="text-2xl font-bold text-blue-600">
                                {providers.filter(p => p.monetization_type === 'subscription').length}
                            </div>
                            <div className="text-xs text-gray-400">Fixed monthly fee</div>
                        </div>
                        <div className="p-3 bg-blue-100 rounded-lg">
                            <CreditCard className="h-6 w-6 text-blue-600" />
                        </div>
                    </div>
                </div>
                <div className="bg-white rounded-lg shadow-sm border p-4">
                    <div className="flex items-center justify-between">
                        <div>
                            <div className="text-sm text-gray-500">Commission Model</div>
                            <div className="text-2xl font-bold text-orange-600">
                                {providers.filter(p => p.monetization_type === 'commission').length}
                            </div>
                            <div className="text-xs text-gray-400">% per order</div>
                        </div>
                        <div className="p-3 bg-orange-100 rounded-lg">
                            <Percent className="h-6 w-6 text-orange-600" />
                        </div>
                    </div>
                </div>
                <div className="bg-white rounded-lg shadow-sm border p-4">
                    <div className="flex items-center justify-between">
                        <div>
                            <div className="text-sm text-gray-500">Active Subscriptions</div>
                            <div className="text-2xl font-bold text-green-600">
                                {providers.filter(p => p.monetization_type === 'subscription' && p.subscription_status === 'active').length}
                            </div>
                        </div>
                        <div className="p-3 bg-green-100 rounded-lg">
                            <CheckCircle className="h-6 w-6 text-green-600" />
                        </div>
                    </div>
                </div>
            </div>

            {/* Filters */}
            <div className="bg-white rounded-lg shadow-sm border p-4">
                <div className="flex flex-col sm:flex-row gap-4">
                    <div className="relative flex-1">
                        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                        <input
                            type="text"
                            placeholder="Search companies..."
                            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                    <select
                        className="w-full sm:w-auto px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        value={monetizationFilter}
                        onChange={(e) => setMonetizationFilter(e.target.value)}
                    >
                        <option value="all">All Billing Models</option>
                        <option value="subscription">Subscription Only</option>
                        <option value="commission">Commission Only</option>
                    </select>
                </div>
            </div>

            {/* Providers Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredProviders.map((provider) => (
                    <div key={provider.id} className="bg-white rounded-lg shadow-sm border hover:shadow-lg transition-shadow">
                        {/* Card Header with Billing Type Banner */}
                        <div className={`px-4 py-2 rounded-t-lg ${provider.monetization_type === 'subscription'
                            ? 'bg-blue-50 border-b border-blue-100'
                            : 'bg-orange-50 border-b border-orange-100'
                            }`}>
                            <div className="flex items-center justify-between">
                                <div className="flex items-center">
                                    {provider.monetization_type === 'subscription' ? (
                                        <>
                                            <CreditCard size={14} className="text-blue-600 mr-1" />
                                            <span className="text-xs font-semibold text-blue-700">SUBSCRIPTION</span>
                                        </>
                                    ) : (
                                        <>
                                            <Percent size={14} className="text-orange-600 mr-1" />
                                            <span className="text-xs font-semibold text-orange-700">
                                                COMMISSION {provider.commission_rate ? `(${(provider.commission_rate * 100).toFixed(0)}%)` : ''}
                                            </span>
                                        </>
                                    )}
                                </div>
                                <div className="flex gap-1">
                                    <button
                                        onClick={() => openEditForm(provider)}
                                        className="p-1 hover:bg-white rounded transition-colors"
                                        title="Edit provider details"
                                    >
                                        <Edit size={14} className="text-gray-500" />
                                    </button>
                                    <button
                                        onClick={() => openMonetizationModal(provider)}
                                        className="p-1 hover:bg-white rounded transition-colors"
                                        title="Change billing model"
                                    >
                                        <Settings size={14} className="text-gray-500" />
                                    </button>
                                    <button
                                        onClick={(e) => { e.stopPropagation(); resetProviderPassword(provider) }}
                                        disabled={resettingPasswordFor === provider.id}
                                        className="p-1 hover:bg-white rounded transition-colors"
                                        title="Reset & view password"
                                    >
                                        <Key size={14} className={resettingPasswordFor === provider.id ? 'text-purple-500 animate-spin' : 'text-gray-500'} />
                                    </button>
                                </div>
                            </div>
                        </div>

                        <div className="p-5">
                            {/* Provider Info */}
                            <div className="flex items-start justify-between mb-4">
                                <div className="flex items-center">
                                    <div className="h-12 w-12 rounded-lg bg-purple-100 flex items-center justify-center text-purple-600">
                                        {provider.logo_url ? (
                                            <img src={provider.logo_url} alt={provider.company_name} className="h-12 w-12 rounded-lg object-cover" />
                                        ) : (
                                            <Store size={24} />
                                        )}
                                    </div>
                                    <div className="ml-3">
                                        <h3 className="text-lg font-bold text-gray-900 flex items-center gap-1">
                                            {provider.company_name}
                                            {provider.is_verified && <CheckCircle size={14} className="text-blue-500" />}
                                        </h3>
                                        <div className="flex items-center">
                                            <Star className="h-4 w-4 text-yellow-400 fill-current" />
                                            <span className="ml-1 text-sm text-gray-600">
                                                {provider.rating?.toFixed(1) || 'N/A'}
                                            </span>
                                        </div>
                                    </div>
                                </div>
                                <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-purple-100 text-purple-800">
                                    <Crown size={12} className="mr-1" /> Premium
                                </span>
                            </div>

                            {/* Subscription Status (only for subscription model) */}
                            {provider.monetization_type === 'subscription' && (
                                <div className="mb-4 p-3 bg-gray-50 rounded-lg">
                                    <div className="flex items-center justify-between">
                                        <span className="text-xs text-gray-500">Subscription Status</span>
                                        <span className={`inline-flex px-2 py-0.5 text-xs font-semibold rounded-full ${provider.subscription_status === 'active' ? 'bg-green-100 text-green-800' :
                                            provider.subscription_status === 'expired' ? 'bg-red-100 text-red-800' :
                                                provider.subscription_status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                                                    'bg-gray-100 text-gray-800'
                                            }`}>
                                            {provider.subscription_status || 'Unknown'}
                                        </span>
                                    </div>
                                    {provider.subscription_expiry && (
                                        <div className="mt-2">
                                            {formatExpiryDate(provider.subscription_expiry)}
                                        </div>
                                    )}
                                </div>
                            )}

                            {/* Commission Info (only for commission model) */}
                            {provider.monetization_type === 'commission' && (
                                <div className="mb-4 p-3 bg-gray-50 rounded-lg">
                                    <div className="flex items-center justify-between">
                                        <span className="text-xs text-gray-500">Commission Rate</span>
                                        <span className="text-sm font-bold text-orange-600">
                                            {provider.commission_rate ? `${(provider.commission_rate * 100).toFixed(0)}%` : '10%'} per order
                                        </span>
                                    </div>
                                    <div className="mt-1 text-xs text-gray-400">
                                        No subscription fee required
                                    </div>
                                </div>
                            )}

                            {/* Contact Details */}
                            <div className="space-y-2">
                                <div className="flex items-center text-sm text-gray-600">
                                    <Mail className="h-4 w-4 mr-2 text-gray-400" />
                                    <span className="truncate">{provider.contact_person_email}</span>
                                </div>
                                <div className="flex items-center text-sm text-gray-600">
                                    <Phone className="h-4 w-4 mr-2 text-gray-400" />
                                    {provider.contact_person_phone}
                                </div>
                                <div className="flex items-start text-sm text-gray-600">
                                    <MapPin className="h-4 w-4 mr-2 mt-0.5 text-gray-400" />
                                    <span className="line-clamp-1">{provider.address}</span>
                                </div>
                            </div>

                            {/* Services & Prices */}
                            {provider.services && provider.services.length > 0 && (
                                <div className="mt-4 pt-4 border-t border-gray-100">
                                    <div className="text-xs font-semibold text-gray-500 mb-2 uppercase">Services</div>
                                    <div className="space-y-1 max-h-24 overflow-y-auto">
                                        {provider.services.slice(0, 3).map((service, idx) => (
                                            <div key={idx} className="flex items-center justify-between text-sm">
                                                <span className="text-gray-600 truncate flex-1 mr-2">{service.name}</span>
                                                <span className="font-semibold text-green-600 whitespace-nowrap">
                                                    {service.price.toLocaleString()} {service.currency}
                                                </span>
                                            </div>
                                        ))}
                                        {provider.services.length > 3 && (
                                            <div className="text-xs text-gray-400">+{provider.services.length - 3} more services</div>
                                        )}
                                    </div>
                                </div>
                            )}

                            {/* Stats */}
                            <div className="mt-4 pt-4 border-t border-gray-100 space-y-2">
                                <div className="flex items-center justify-between text-sm">
                                    <span className="text-gray-500">Orders Completed</span>
                                    <span className="font-semibold">{provider.total_orders_completed || 0}</span>
                                </div>
                                <div className="flex items-center justify-between text-sm">
                                    <span className="text-gray-500">Total Revenue</span>
                                    <span className="font-semibold text-green-600">
                                        {provider.total_revenue ? `${provider.total_revenue.toLocaleString()} ETB` : '0 ETB'}
                                    </span>
                                </div>
                            </div>

                            {/* Actions */}
                            <div className="mt-4 flex gap-2">
                                <button className="flex-1 bg-gray-100 text-gray-700 py-2 rounded-lg hover:bg-gray-200 text-sm font-medium transition-colors">
                                    View Profile
                                </button>
                                <button
                                    onClick={() => openMonetizationModal(provider)}
                                    className="flex-1 bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 text-sm font-medium transition-colors flex items-center justify-center"
                                >
                                    <Edit size={14} className="mr-1" />
                                    Billing
                                </button>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {!loading && filteredProviders.length === 0 && (
                <div className="text-center py-12">
                    <Store className="h-12 w-12 text-gray-300 mx-auto mb-4" />
                    <div className="text-gray-500">
                        {searchTerm || monetizationFilter !== 'all'
                            ? 'No premium providers found matching your filters.'
                            : 'No premium providers found.'}
                    </div>
                </div>
            )}

            {/* Monetization Settings Modal */}
            {showMonetizationModal && selectedProvider && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
                    <div className="bg-white rounded-lg w-full max-w-md">
                        {/* Modal Header */}
                        <div className="px-6 py-4 border-b">
                            <h3 className="text-lg font-bold text-gray-900">Billing Model Settings</h3>
                            <p className="text-sm text-gray-500 mt-1">{selectedProvider.company_name}</p>
                        </div>

                        {/* Modal Body */}
                        <div className="p-6 space-y-6">
                            {/* Info Box */}
                            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                                <p className="text-sm text-blue-800">
                                    <strong>Note:</strong> Each provider can only have ONE billing model.
                                    Subscription providers pay a fixed fee and have no commission.
                                    Commission providers pay a percentage per order with no subscription fee.
                                </p>
                            </div>

                            {/* Billing Model Selection */}
                            <div className="space-y-3">
                                <label className="block text-sm font-medium text-gray-700">Select Billing Model</label>

                                {/* Subscription Option */}
                                <div
                                    onClick={() => setSelectedMonetizationType('subscription')}
                                    className={`p-4 border-2 rounded-lg cursor-pointer transition-all ${selectedMonetizationType === 'subscription'
                                        ? 'border-blue-500 bg-blue-50'
                                        : 'border-gray-200 hover:border-gray-300'
                                        }`}
                                >
                                    <div className="flex items-start">
                                        <div className={`w-5 h-5 rounded-full border-2 mr-3 mt-0.5 flex items-center justify-center ${selectedMonetizationType === 'subscription' ? 'border-blue-500' : 'border-gray-300'
                                            }`}>
                                            {selectedMonetizationType === 'subscription' && (
                                                <div className="w-3 h-3 rounded-full bg-blue-500"></div>
                                            )}
                                        </div>
                                        <div className="flex-1">
                                            <div className="flex items-center">
                                                <CreditCard size={18} className="text-blue-600 mr-2" />
                                                <span className="font-semibold text-gray-900">Subscription</span>
                                            </div>
                                            <p className="text-sm text-gray-500 mt-1">
                                                Provider pays a fixed monthly/yearly subscription fee.
                                                <span className="text-blue-600 font-medium"> No commission charged on orders.</span>
                                            </p>
                                            <div className="mt-2 text-xs text-gray-400">
                                                • Must have active subscription to post services<br />
                                                • Subscription managed via Subscription Packages
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* Commission Option */}
                                <div
                                    onClick={() => setSelectedMonetizationType('commission')}
                                    className={`p-4 border-2 rounded-lg cursor-pointer transition-all ${selectedMonetizationType === 'commission'
                                        ? 'border-orange-500 bg-orange-50'
                                        : 'border-gray-200 hover:border-gray-300'
                                        }`}
                                >
                                    <div className="flex items-start">
                                        <div className={`w-5 h-5 rounded-full border-2 mr-3 mt-0.5 flex items-center justify-center ${selectedMonetizationType === 'commission' ? 'border-orange-500' : 'border-gray-300'
                                            }`}>
                                            {selectedMonetizationType === 'commission' && (
                                                <div className="w-3 h-3 rounded-full bg-orange-500"></div>
                                            )}
                                        </div>
                                        <div className="flex-1">
                                            <div className="flex items-center">
                                                <Percent size={18} className="text-orange-600 mr-2" />
                                                <span className="font-semibold text-gray-900">Commission</span>
                                            </div>
                                            <p className="text-sm text-gray-500 mt-1">
                                                Platform takes a percentage from each completed order.
                                                <span className="text-orange-600 font-medium"> No subscription fee required.</span>
                                            </p>
                                            <div className="mt-2 text-xs text-gray-400">
                                                • Can post services immediately<br />
                                                • Commission deducted per order
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Commission Rate Input (only shown for commission) */}
                            {selectedMonetizationType === 'commission' && (
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Commission Rate (%)
                                    </label>
                                    <div className="relative">
                                        <input
                                            type="number"
                                            min="1"
                                            max="50"
                                            value={commissionRate}
                                            onChange={(e) => setCommissionRate(e.target.value)}
                                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
                                            placeholder="10"
                                        />
                                        <span className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-400">%</span>
                                    </div>
                                    <p className="text-xs text-gray-500 mt-1">
                                        Platform will take {commissionRate || 0}% from each order
                                    </p>
                                </div>
                            )}
                        </div>

                        {/* Modal Footer */}
                        <div className="px-6 py-4 border-t bg-gray-50 rounded-b-lg flex gap-3">
                            <button
                                onClick={() => {
                                    setShowMonetizationModal(false)
                                    setSelectedProvider(null)
                                }}
                                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-100 transition-colors font-medium"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleMonetizationSubmit}
                                disabled={isSubmitting}
                                className={`flex-1 px-4 py-2 rounded-lg text-white font-medium transition-colors ${selectedMonetizationType === 'subscription'
                                    ? 'bg-blue-600 hover:bg-blue-700'
                                    : 'bg-orange-600 hover:bg-orange-700'
                                    } disabled:opacity-50`}
                            >
                                {isSubmitting ? 'Saving...' : 'Save Changes'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
            {/* Add Premium Provider Modal */}
            {showAddForm && (
                <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
                        <div className="flex items-center justify-between px-6 py-4 border-b sticky top-0 bg-white">
                            <h2 className="text-xl font-bold text-gray-900">Register Premium Provider</h2>
                            <button onClick={() => setShowAddForm(false)} className="p-2 hover:bg-gray-100 rounded-lg">
                                <X size={20} />
                            </button>
                        </div>
                        <form onSubmit={handleAddSubmit} className="p-6 space-y-5">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="md:col-span-2">
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Company Name *</label>
                                    <input name="company_name" required value={addFormData.company_name} onChange={handleAddFormChange} className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-purple-500 focus:border-transparent" placeholder="e.g. Bole Laundry Services PLC" />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Contact Person Name *</label>
                                    <input name="contact_person_name" required value={addFormData.contact_person_name} onChange={handleAddFormChange} className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-purple-500 focus:border-transparent" placeholder="Full name" />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Contact Role</label>
                                    <input name="contact_person_role" value={addFormData.contact_person_role} onChange={handleAddFormChange} className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-purple-500 focus:border-transparent" placeholder="Manager" />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Contact Phone *</label>
                                    <input name="contact_person_phone" required value={addFormData.contact_person_phone} onChange={handleAddFormChange} className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-purple-500 focus:border-transparent" placeholder="+251912345678" />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Contact Email *</label>
                                    <input name="contact_person_email" type="email" required value={addFormData.contact_person_email} onChange={handleAddFormChange} className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-purple-500 focus:border-transparent" placeholder="manager@company.com" />
                                </div>
                                
                                {/* Service Categories Selection */}
                                <div className="md:col-span-2">
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        <Tag size={16} className="inline mr-1" />
                                        Service Categories *
                                    </label>
                                    <div className="text-xs text-gray-500 mb-3">
                                        Select the types of services this provider offers (e.g., Car Wash, Home Cleaning, Office Cleaning)
                                    </div>
                                    {loadingCategories ? (
                                        <div className="text-sm text-gray-500">Loading categories...</div>
                                    ) : (
                                        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                                            {categories.map((category) => (
                                                <label
                                                    key={category.id}
                                                    className={`flex items-center p-3 border-2 rounded-lg cursor-pointer transition-all ${
                                                        selectedCategories.includes(category.id)
                                                            ? 'border-purple-500 bg-purple-50'
                                                            : 'border-gray-200 hover:border-gray-300'
                                                    }`}
                                                >
                                                    <input
                                                        type="checkbox"
                                                        checked={selectedCategories.includes(category.id)}
                                                        onChange={(e) => {
                                                            if (e.target.checked) {
                                                                setSelectedCategories([...selectedCategories, category.id])
                                                            } else {
                                                                setSelectedCategories(selectedCategories.filter(id => id !== category.id))
                                                            }
                                                        }}
                                                        className="mr-2 h-4 w-4 text-purple-600 rounded focus:ring-purple-500"
                                                    />
                                                    <div className="flex-1">
                                                        <div className="font-medium text-sm text-gray-900">{category.name}</div>
                                                        {category.description && (
                                                            <div className="text-xs text-gray-500 mt-0.5">{category.description}</div>
                                                        )}
                                                    </div>
                                                </label>
                                            ))}
                                        </div>
                                    )}
                                    {selectedCategories.length === 0 && (
                                        <p className="text-xs text-red-500 mt-2">Please select at least one service category</p>
                                    )}
                                </div>
                                
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Provider Password</label>
                                    <div className="flex gap-2">
                                        <button 
                                            type="button" 
                                            onClick={() => generatePassword(false)}
                                            className="px-3 py-2 bg-gray-100 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-200 transition-colors"
                                        >
                                            Generate
                                        </button>
                                        <div className={`flex-1 flex gap-2 items-center px-3 py-2 bg-gray-50 border border-gray-300 rounded-lg text-sm ${addFormData.password ? 'text-gray-800' : 'text-gray-400'}`}>
                                            <div 
                                                onClick={() => { if(addFormData.password) setShowAddPassword(!showAddPassword) }}
                                                className={`flex-1 ${addFormData.password ? 'cursor-pointer' : ''}`}
                                                title={addFormData.password ? "Click to toggle visibility" : ""}
                                            >
                                                {addFormData.password 
                                                    ? (showAddPassword ? addFormData.password : '••••••••••••') 
                                                    : 'Auto-generated on save'}
                                            </div>
                                            {addFormData.password && (
                                                <button
                                                    type="button"
                                                    onClick={(e) => {
                                                        e.preventDefault();
                                                        navigator.clipboard.writeText(addFormData.password);
                                                        toast.success("Password copied!");
                                                    }}
                                                    className="p-1 hover:bg-gray-200 rounded text-gray-500 hover:text-gray-700 shrink-0"
                                                    title="Copy password"
                                                >
                                                    <Copy size={16} />
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                </div>
                                <div className="md:col-span-2">
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Address *</label>
                                    <input name="address" required value={addFormData.address} onChange={handleAddFormChange} className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-purple-500 focus:border-transparent" placeholder="Full address" />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">City *</label>
                                    <input name="city" required value={addFormData.city} onChange={handleAddFormChange} className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-purple-500 focus:border-transparent" placeholder="Addis Ababa" />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Service Radius (km)</label>
                                    <input name="service_radius" type="number" value={addFormData.service_radius} onChange={handleAddFormChange} className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-purple-500 focus:border-transparent" />
                                </div>
                                <div className="md:col-span-2">
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Location *</label>
                                    <LocationPicker
                                        latitude={addFormData.latitude ? parseFloat(addFormData.latitude) : undefined}
                                        longitude={addFormData.longitude ? parseFloat(addFormData.longitude) : undefined}
                                        onLocationChange={handleAddLocationChange}
                                        height="300px"
                                    />
                                    {!addLocationSelected && (
                                        <div className="mt-2 flex items-start gap-2 bg-yellow-50 border border-yellow-200 rounded-lg p-3">
                                            <svg className="w-4 h-4 text-yellow-500 mt-0.5 shrink-0" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" /></svg>
                                            <p className="text-sm text-yellow-700">Click on the map to pin the company location</p>
                                        </div>
                                    )}
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Employees</label>
                                    <input name="employees_count" type="number" value={addFormData.employees_count} onChange={handleAddFormChange} className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-purple-500 focus:border-transparent" />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Max Daily Orders</label>
                                    <input name="max_daily_orders" type="number" value={addFormData.max_daily_orders} onChange={handleAddFormChange} className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-purple-500 focus:border-transparent" />
                                </div>
                                {/* Billing Model choice removed to enforce subscription default */}
                                <div className="md:col-span-2">
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                                    <textarea name="description" rows={3} value={addFormData.description} onChange={handleAddFormChange} className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-purple-500 focus:border-transparent" placeholder="Brief description of the company..." />
                                </div>
                            </div>
                            <div className="flex gap-3 pt-2 border-t">
                                <button type="button" onClick={() => setShowAddForm(false)} className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 font-medium">Cancel</button>
                                <button type="submit" disabled={addLoading || !addLocationSelected} className="flex-1 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 font-medium disabled:opacity-50 disabled:cursor-not-allowed">
                                    {addLoading ? 'Registering...' : 'Register Provider'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Edit Premium Provider Modal */}
            {showEditForm && (
                <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
                        <div className="flex items-center justify-between px-6 py-4 border-b sticky top-0 bg-white">
                            <h2 className="text-xl font-bold text-gray-900">Edit Provider</h2>
                            <button onClick={() => setShowEditForm(false)} className="p-2 hover:bg-gray-100 rounded-lg">
                                <X size={20} />
                            </button>
                        </div>
                        <form onSubmit={handleEditSubmit} className="p-6 space-y-5">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="md:col-span-2">
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Company Name *</label>
                                    <input name="company_name" required value={editFormData.company_name} onChange={handleEditFormChange} className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-purple-500" />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Contact Name *</label>
                                    <input name="contact_person_name" required value={editFormData.contact_person_name} onChange={handleEditFormChange} className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-purple-500" />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Contact Phone *</label>
                                    <input name="contact_person_phone" required value={editFormData.contact_person_phone} onChange={handleEditFormChange} className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-purple-500" />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">New Password</label>
                                    <div className="flex gap-2">
                                        <button 
                                            type="button" 
                                            onClick={() => generatePassword(true)}
                                            className="px-3 py-2 bg-gray-100 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-200 transition-colors"
                                        >
                                            Generate
                                        </button>
                                        <div className={`flex-1 flex gap-2 items-center px-3 py-2 bg-gray-50 border border-gray-300 rounded-lg text-sm ${editFormData.password ? 'text-gray-800' : 'text-gray-400'}`}>
                                            <div 
                                                onClick={() => { if(editFormData.password) setShowEditPassword(!showEditPassword) }}
                                                className={`flex-1 ${editFormData.password ? 'cursor-pointer' : ''}`}
                                                title={editFormData.password ? "Click to toggle visibility" : ""}
                                            >
                                                {editFormData.password 
                                                    ? (showEditPassword ? editFormData.password : '••••••••••••') 
                                                    : 'Unchanged'}
                                            </div>
                                            {editFormData.password && (
                                                <button
                                                    type="button"
                                                    onClick={(e) => {
                                                        e.preventDefault();
                                                        navigator.clipboard.writeText(editFormData.password);
                                                        toast.success("Password copied!");
                                                    }}
                                                    className="p-1 hover:bg-gray-200 rounded text-gray-500 hover:text-gray-700 shrink-0"
                                                    title="Copy password"
                                                >
                                                    <Copy size={16} />
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                </div>
                                {/* Service Categories Selection */}
                                <div className="md:col-span-2">
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        <Tag size={16} className="inline mr-1" />
                                        Service Categories *
                                    </label>
                                    <div className="text-xs text-gray-500 mb-3">
                                        Select the types of services this provider offers
                                    </div>
                                    {loadingCategories ? (
                                        <div className="text-sm text-gray-500">Loading categories...</div>
                                    ) : (
                                        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                                            {categories.map((category) => (
                                                <label
                                                    key={category.id}
                                                    className={`flex items-center p-3 border-2 rounded-lg cursor-pointer transition-all ${
                                                        editSelectedCategories.includes(category.id)
                                                            ? 'border-purple-500 bg-purple-50'
                                                            : 'border-gray-200 hover:border-gray-300'
                                                    }`}
                                                >
                                                    <input
                                                        type="checkbox"
                                                        checked={editSelectedCategories.includes(category.id)}
                                                        onChange={(e) => {
                                                            if (e.target.checked) {
                                                                setEditSelectedCategories([...editSelectedCategories, category.id])
                                                            } else {
                                                                setEditSelectedCategories(editSelectedCategories.filter(id => id !== category.id))
                                                            }
                                                        }}
                                                        className="mr-2 h-4 w-4 text-purple-600 rounded focus:ring-purple-500"
                                                    />
                                                    <div className="flex-1">
                                                        <div className="font-medium text-sm text-gray-900">{category.name}</div>
                                                        {category.description && (
                                                            <div className="text-xs text-gray-500 mt-0.5">{category.description}</div>
                                                        )}
                                                    </div>
                                                </label>
                                            ))}
                                        </div>
                                    )}
                                    {editSelectedCategories.length === 0 && (
                                        <p className="text-xs text-red-500 mt-2">Please select at least one service category</p>
                                    )}
                                </div>
                                
                                <div className="md:col-span-2">
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Address *</label>
                                    <input name="address" required value={editFormData.address} onChange={handleEditFormChange} className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-purple-500" />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">City *</label>
                                    <input name="city" required value={editFormData.city} onChange={handleEditFormChange} className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-purple-500" />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Service Radius (km)</label>
                                    <input name="service_radius" type="number" value={editFormData.service_radius} onChange={handleEditFormChange} className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-purple-500" />
                                </div>
                                <div className="md:col-span-2">
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Location *</label>
                                    <LocationPicker
                                        latitude={editFormData.latitude ? parseFloat(editFormData.latitude) : 9.02}
                                        longitude={editFormData.longitude ? parseFloat(editFormData.longitude) : 38.74}
                                        onLocationChange={handleEditLocationChange}
                                        height="300px"
                                    />
                                </div>
                                <div className="md:col-span-2">
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                                    <textarea name="description" rows={3} value={editFormData.description} onChange={handleEditFormChange} className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-purple-500" />
                                </div>
                            </div>
                            <div className="flex gap-3 pt-2 border-t">
                                <button type="button" onClick={() => setShowEditForm(false)} className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 font-medium">Cancel</button>
                                <button type="submit" disabled={editLoading} className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium disabled:opacity-50">
                                    {editLoading ? 'Saving...' : 'Save Changes'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
            {/* Password Result Dialog */}
            {passwordDialog.show && (
                <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden">
                        {/* Header */}
                        <div className="bg-gradient-to-r from-purple-600 to-indigo-600 px-6 py-4 text-white">
                            <div className="flex items-center gap-3">
                                <div className="p-2 bg-white/20 rounded-xl">
                                    <Key size={24} />
                                </div>
                                <div>
                                    <h3 className="text-lg font-bold">
                                        {passwordDialog.isReset ? 'Password Reset Successful' : 'Provider Created Successfully'}
                                    </h3>
                                    <p className="text-white/80 text-sm">{passwordDialog.companyName}</p>
                                </div>
                            </div>
                        </div>
                        
                        {/* Body */}
                        <div className="p-6 space-y-4">
                            <div className="bg-amber-50 border border-amber-200 rounded-xl p-3">
                                <p className="text-sm text-amber-800 font-medium">
                                    ⚠️ Save this password now! It cannot be retrieved later.
                                </p>
                            </div>
                            
                            <div>
                                <label className="block text-sm font-medium text-gray-600 mb-2">Provider Password</label>
                                <div className="flex items-center gap-2 bg-gray-50 border-2 border-gray-200 rounded-xl p-3">
                                    <code className="flex-1 text-lg font-mono font-bold text-gray-900 tracking-wider">
                                        {showDialogPassword ? passwordDialog.password : '••••••••••••'}
                                    </code>
                                    <button
                                        onClick={() => setShowDialogPassword(!showDialogPassword)}
                                        className="p-2 text-gray-500 hover:text-purple-600 hover:bg-purple-50 rounded-lg transition-colors"
                                        title={showDialogPassword ? 'Hide password' : 'Show password'}
                                    >
                                        {showDialogPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                                    </button>
                                    <button
                                        onClick={() => {
                                            navigator.clipboard.writeText(passwordDialog.password)
                                            toast.success('Password copied to clipboard!')
                                        }}
                                        className="p-2 text-gray-500 hover:text-green-600 hover:bg-green-50 rounded-lg transition-colors"
                                        title="Copy to clipboard"
                                    >
                                        <Copy size={18} />
                                    </button>
                                </div>
                            </div>

                            <button
                                onClick={() => {
                                    setPasswordDialog({ show: false, companyName: '', password: '' })
                                    setShowDialogPassword(false)
                                }}
                                className="w-full px-4 py-3 bg-gradient-to-r from-purple-600 to-indigo-600 text-white rounded-xl hover:from-purple-700 hover:to-indigo-700 font-medium transition-all"
                            >
                                I've Saved the Password — Close
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}

export default PremiumProviders
