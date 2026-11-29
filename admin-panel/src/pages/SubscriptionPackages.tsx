import React, { useState, useEffect } from 'react'
import { Plus, Edit, Trash2, Package, RefreshCw, Star } from 'lucide-react'
import toast from 'react-hot-toast'
import { subscriptionPackagesAPI } from '../services/api'

interface SubscriptionPackage {
    id: string
    name: string
    description: string
    price: number
    currency: string
    duration_days: number
    max_daily_orders: number
    max_employees?: number
    service_radius_km?: number
    priority_level?: number
    commission_rate: number
    provider_share?: number
    has_analytics?: boolean
    has_priority_support?: boolean
    has_featured_listing?: boolean
    has_express_service?: boolean
    has_bulk_orders?: boolean
    has_api_access?: boolean
    is_active: boolean
    is_popular?: boolean
    created_at?: string
    updated_at?: string
}

const SubscriptionPackages = () => {
    const [packages, setPackages] = useState<SubscriptionPackage[]>([])
    const [loading, setLoading] = useState(true)
    const [showModal, setShowModal] = useState(false)
    const [editingPackage, setEditingPackage] = useState<SubscriptionPackage | null>(null)

    // Form state
    const [formData, setFormData] = useState({
        name: '',
        description: '',
        price: '',
        currency: 'ETB',
        duration_days: '30',
        max_daily_posts: '50',
        commission_rate: '0',
        is_active: true,
        is_popular: false
    })

    const getFeaturesList = (pkg: SubscriptionPackage): string[] => {
        const features: string[] = []
        if (pkg.has_analytics) features.push('Advanced Analytics')
        if (pkg.has_priority_support) features.push('Priority Support')
        if (pkg.has_featured_listing) features.push('Featured Listing')
        if (pkg.has_express_service) features.push('Express Service')
        if (pkg.has_bulk_orders) features.push('Bulk Orders')
        if (pkg.has_api_access) features.push('API Access')
        return features
    }

    useEffect(() => {
        fetchPackages()
    }, [])

    const fetchPackages = async () => {
        try {
            setLoading(true)
            const data = await subscriptionPackagesAPI.getAll()
            setPackages(data)
        } catch (error) {
            toast.error('Failed to fetch packages')
            console.error('Error fetching packages:', error)
        } finally {
            setLoading(false)
        }
    }

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()

        try {
            const payload = {
                name: formData.name,
                description: formData.description,
                price: parseFloat(formData.price),
                currency: formData.currency,
                duration_days: parseInt(formData.duration_days),
                max_daily_posts: parseInt(formData.max_daily_posts),
                commission_rate: parseFloat(formData.commission_rate),
                is_active: formData.is_active,
                is_popular: formData.is_popular
            }

            if (editingPackage) {
                await subscriptionPackagesAPI.update(editingPackage.id, payload)
                toast.success('Package updated successfully')
            } else {
                await subscriptionPackagesAPI.create(payload)
                toast.success('Package created successfully')
            }

            setShowModal(false)
            setEditingPackage(null)
            resetForm()
            fetchPackages()
        } catch (error) {
            toast.error(editingPackage ? 'Failed to update package' : 'Failed to create package')
            console.error('Error saving package:', error)
        }
    }

    const handleEdit = (pkg: SubscriptionPackage) => {
        setEditingPackage(pkg)
        setFormData({
            name: pkg.name,
            description: pkg.description || '',
            price: pkg.price.toString(),
            currency: pkg.currency,
            duration_days: pkg.duration_days.toString(),
            max_daily_posts: pkg.max_daily_orders.toString(),
            commission_rate: pkg.commission_rate.toString(),
            is_active: pkg.is_active,
            is_popular: pkg.is_popular || false
        })
        setShowModal(true)
    }

    const handleDelete = async (id: string) => {
        if (!confirm('Are you sure you want to delete this package?')) return

        try {
            await subscriptionPackagesAPI.delete(id)
            toast.success('Package deleted successfully')
            fetchPackages()
        } catch (error) {
            toast.error('Failed to delete package')
            console.error('Error deleting package:', error)
        }
    }

    const resetForm = () => {
        setFormData({
            name: '',
            description: '',
            price: '',
            currency: 'ETB',
            duration_days: '30',
            max_daily_posts: '50',
            commission_rate: '0',
            is_active: true,
            is_popular: false
        })
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Subscription Packages</h1>
                    <p className="text-gray-600">Manage subscription tiers for premium providers</p>
                </div>
                <div className="flex gap-2">
                    <button
                        onClick={fetchPackages}
                        className="flex items-center px-4 py-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                    >
                        <RefreshCw size={16} className="mr-2" />
                        Refresh
                    </button>
                    <button
                        onClick={() => {
                            setEditingPackage(null)
                            resetForm()
                            setShowModal(true)
                        }}
                        className="bg-blue-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-blue-700 transition-colors"
                    >
                        <Plus size={20} />
                        Add Package
                    </button>
                </div>
            </div>

            {/* Info Banner */}
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <p className="text-sm text-blue-800">
                    <strong>Subscription Model:</strong> Premium providers on subscription plans pay a fixed fee and have <strong>no commission</strong> charged on their orders. 
                    These packages define the pricing tiers and limits for subscription-based providers.
                </p>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-white rounded-lg shadow-sm border p-4">
                    <div className="flex items-center justify-between">
                        <div>
                            <div className="text-sm text-gray-500">Total Packages</div>
                            <div className="text-2xl font-bold">{packages.length}</div>
                        </div>
                        <div className="p-3 bg-blue-100 rounded-lg">
                            <Package className="h-6 w-6 text-blue-600" />
                        </div>
                    </div>
                </div>
                <div className="bg-white rounded-lg shadow-sm border p-4">
                    <div className="flex items-center justify-between">
                        <div>
                            <div className="text-sm text-gray-500">Active Packages</div>
                            <div className="text-2xl font-bold text-green-600">{packages.filter(p => p.is_active).length}</div>
                        </div>
                        <div className="p-3 bg-green-100 rounded-lg">
                            <Package className="h-6 w-6 text-green-600" />
                        </div>
                    </div>
                </div>
                <div className="bg-white rounded-lg shadow-sm border p-4">
                    <div className="flex items-center justify-between">
                        <div>
                            <div className="text-sm text-gray-500">Popular Packages</div>
                            <div className="text-2xl font-bold text-yellow-600">{packages.filter(p => p.is_popular).length}</div>
                        </div>
                        <div className="p-3 bg-yellow-100 rounded-lg">
                            <Star className="h-6 w-6 text-yellow-600" />
                        </div>
                    </div>
                </div>
            </div>

            {/* Packages Grid */}
            {loading ? (
                <div className="flex justify-center items-center h-64">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {packages.map((pkg) => (
                        <div key={pkg.id} className="bg-white rounded-lg shadow-sm border p-6 relative">
                            <div className="absolute top-4 right-4 flex gap-2">
                                <button onClick={() => handleEdit(pkg)} className="p-1 hover:bg-gray-100 rounded text-gray-600 hover:text-blue-600">
                                    <Edit size={16} />
                                </button>
                                <button onClick={() => handleDelete(pkg.id)} className="p-1 hover:bg-gray-100 rounded text-gray-600 hover:text-red-600">
                                    <Trash2 size={16} />
                                </button>
                            </div>

                            <div className="flex items-center gap-3 mb-4">
                                <div className="p-3 bg-blue-50 rounded-lg text-blue-600">
                                    <Package size={24} />
                                </div>
                                <div>
                                    <h3 className="text-lg font-bold text-gray-900">{pkg.name}</h3>
                                    <span className={`text-xs px-2 py-0.5 rounded-full ${pkg.is_active ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}`}>
                                        {pkg.is_active ? 'Active' : 'Inactive'}
                                    </span>
                                </div>
                            </div>

                            <div className="mb-4">
                                <span className="text-3xl font-bold text-gray-900">{pkg.price.toLocaleString()}</span>
                                <span className="text-sm text-gray-500 ml-1">{pkg.currency}</span>
                                {pkg.is_popular && (
                                    <span className="ml-2 inline-flex items-center px-2 py-0.5 text-xs font-semibold rounded-full bg-yellow-100 text-yellow-800">
                                        <Star size={10} className="mr-1" /> Popular
                                    </span>
                                )}
                            </div>

                            <p className="text-gray-600 text-sm mb-4 min-h-[40px]">{pkg.description}</p>

                            <div className="space-y-2 text-sm text-gray-600 border-t pt-4">
                                <div className="flex justify-between">
                                    <span>Max Daily Posts</span>
                                    <span className="font-medium">{pkg.max_daily_orders}</span>
                                </div>
                                <div className="flex justify-between">
                                    <span>Duration</span>
                                    <span className="font-medium">{pkg.duration_days} days</span>
                                </div>
                            </div>

                            {getFeaturesList(pkg).length > 0 && (
                                <div className="mt-4 pt-4 border-t">
                                    <p className="text-xs font-semibold text-gray-500 mb-2 uppercase tracking-wider">Features</p>
                                    <ul className="space-y-1">
                                        {getFeaturesList(pkg).map((feature, index) => (
                                            <li key={index} className="text-sm text-gray-600 flex items-center gap-2">
                                                <span className="w-1.5 h-1.5 bg-blue-500 rounded-full"></span>
                                                {feature}
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            )}

            {/* Modal */}
            {showModal && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 overflow-y-auto">
                    <div className="bg-white rounded-lg p-6 w-full max-w-lg my-8">
                        <h2 className="text-xl font-bold mb-4">
                            {editingPackage ? 'Edit Package' : 'Add New Package'}
                        </h2>

                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
                                <input
                                    type="text"
                                    required
                                    value={formData.name}
                                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                                <textarea
                                    required
                                    value={formData.description}
                                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                    rows={2}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Price</label>
                                    <input
                                        type="number"
                                        required
                                        step="0.01"
                                        value={formData.price}
                                        onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Currency</label>
                                    <select
                                        value={formData.currency}
                                        onChange={(e) => setFormData({ ...formData, currency: e.target.value })}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                                    >
                                        <option value="ETB">ETB</option>
                                        <option value="USD">USD</option>
                                    </select>
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Duration (Days)</label>
                                    <input
                                        type="number"
                                        required
                                        value={formData.duration_days}
                                        onChange={(e) => setFormData({ ...formData, duration_days: e.target.value })}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Max Daily Posts</label>
                                    <input
                                        type="number"
                                        required
                                        value={formData.max_daily_posts}
                                        onChange={(e) => setFormData({ ...formData, max_daily_posts: e.target.value })}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                                    />
                                </div>
                            </div>

                            <div className="flex items-center gap-6">
                                <div className="flex items-center">
                                    <input
                                        type="checkbox"
                                        id="is_active"
                                        checked={formData.is_active}
                                        onChange={(e) => setFormData({ ...formData, is_active: e.target.checked })}
                                        className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                                    />
                                    <label htmlFor="is_active" className="ml-2 block text-sm text-gray-900">
                                        Active
                                    </label>
                                </div>
                                <div className="flex items-center">
                                    <input
                                        type="checkbox"
                                        id="is_popular"
                                        checked={formData.is_popular}
                                        onChange={(e) => setFormData({ ...formData, is_popular: e.target.checked })}
                                        className="h-4 w-4 text-yellow-600 focus:ring-yellow-500 border-gray-300 rounded"
                                    />
                                    <label htmlFor="is_popular" className="ml-2 block text-sm text-gray-900">
                                        Mark as Popular
                                    </label>
                                </div>
                            </div>

                            <div className="flex gap-3 pt-4">
                                <button
                                    type="submit"
                                    className="flex-1 bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 transition-colors"
                                >
                                    {editingPackage ? 'Update' : 'Create'}
                                </button>
                                <button
                                    type="button"
                                    onClick={() => {
                                        setShowModal(false)
                                        setEditingPackage(null)
                                        resetForm()
                                    }}
                                    className="flex-1 bg-gray-300 text-gray-700 py-2 px-4 rounded-lg hover:bg-gray-400 transition-colors"
                                >
                                    Cancel
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    )
}

export default SubscriptionPackages
