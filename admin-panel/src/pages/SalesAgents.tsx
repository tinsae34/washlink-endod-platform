import React, { useState, useEffect } from 'react'
import { Search, Plus, Trash2, Shield, User, Star, Truck, Store } from 'lucide-react'
import { usersAPI } from '../services/api'
import toast from 'react-hot-toast'

interface SalesUser {
    id: string
    full_name: string
    email?: string
    phone: string
    role: string
    is_active: boolean
    stats?: {
        providers_registered: number
        premium_providers_registered: number
        drivers_registered: number
    }
}

const SalesAgents: React.FC = () => {
    const [agents, setAgents] = useState<SalesUser[]>([])
    const [loading, setLoading] = useState(true)
    const [searchTerm, setSearchTerm] = useState('')
    const [showAddModal, setShowAddModal] = useState(false)

    // New user form state
    const [formData, setFormData] = useState({
        full_name: '',
        phone_number: '',
        email: '',
        password: '',
        role: 'sales'
    })

    useEffect(() => {
        fetchSalesAgents()
    }, [])

    const fetchSalesAgents = async () => {
        try {
            setLoading(true)
            // Get all users
            const allUsers = await usersAPI.getAll({ limit: 1000 })

            // Filter only sales agents
            const salesUsers = allUsers.filter((u: any) => u.role === 'sales')

            // Fetch stats for each sales agent
            const agentsWithStats = await Promise.all(
                salesUsers.map(async (agent: any) => {
                    try {
                        const stats = await usersAPI.getSalesStats(agent.id)
                        return { ...agent, stats }
                    } catch (e) {
                        console.error(`Failed to fetch stats for ${agent.id}`, e)
                        return { ...agent, stats: { providers_registered: 0, premium_providers_registered: 0, drivers_registered: 0 } }
                    }
                })
            )

            setAgents(agentsWithStats)
        } catch (error: any) {
            toast.error(error.message || 'Failed to fetch sales agents')
            console.error('Error fetching sales agents:', error)
        } finally {
            setLoading(false)
        }
    }

    const handleDeleteAgent = async (userId: string) => {
        if (!confirm('Are you sure you want to delete this sales agent?')) return

        try {
            await usersAPI.delete(userId)
            toast.success('Sales agent deleted successfully')
            fetchSalesAgents()
        } catch (error: any) {
            toast.error(error.message || 'Failed to delete sales agent')
        }
    }

    const handleCreateAgent = async (e: React.FormEvent) => {
        e.preventDefault()

        // Basic validation
        if (!formData.full_name || !formData.phone_number || !formData.password) {
            toast.error('Please fill in all required fields')
            return
        }

        // Phone format validation
        if (!formData.phone_number.startsWith('+2519') || formData.phone_number.length !== 13) {
            toast.error('Phone number must be in format +2519XXXXXXXX')
            return
        }

        try {
            await usersAPI.create(formData)
            toast.success('Sales agent created successfully')
            setShowAddModal(false)
            setFormData({
                full_name: '',
                phone_number: '',
                email: '',
                password: '',
                role: 'sales'
            })
            fetchSalesAgents()
        } catch (error: any) {
            toast.error(error.message || 'Failed to create sales agent')
        }
    }

    const filteredAgents = agents.filter(agent => {
        return agent.full_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            agent.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            agent.phone.includes(searchTerm)
    })

    if (loading) {
        return (
            <div className="flex items-center justify-center h-64">
                <div className="loading-spinner"></div>
            </div>
        )
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900">Sales Agents</h1>
                    <p className="text-gray-600">Manage sales team and track their registrations</p>
                </div>
                <button className="btn btn-primary" onClick={() => setShowAddModal(true)}>
                    <Plus className="h-4 w-4 mr-2" />
                    Add Sales Agent
                </button>
            </div>

            {/* Filters */}
            <div className="card">
                <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                    <input
                        type="text"
                        placeholder="Search agents by name, email, or phone..."
                        className="input pl-10"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
            </div>

            {/* Agents Grid */}
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {filteredAgents.map(agent => (
                    <div key={agent.id} className="bg-white overflow-hidden shadow rounded-lg border border-gray-200">
                        <div className="p-5">
                            <div className="flex items-center">
                                <div className="flex-shrink-0">
                                    <div className="h-12 w-12 rounded-full bg-primary-100 flex items-center justify-center">
                                        <User className="h-6 w-6 text-primary-600" />
                                    </div>
                                </div>
                                <div className="ml-4 w-0 flex-1">
                                    <h3 className="text-lg font-medium text-gray-900 truncate">{agent.full_name}</h3>
                                    <div className="flex items-center mt-1">
                                        <Shield className="flex-shrink-0 mr-1.5 h-4 w-4 text-gray-400" />
                                        <p className="text-sm text-gray-500 capitalize">{agent.role}</p>
                                    </div>
                                </div>
                            </div>

                            <div className="mt-4 border-t border-gray-100 pt-4">
                                <dl className="grid grid-cols-1 gap-x-4 gap-y-4 sm:grid-cols-2">
                                    <div className="sm:col-span-1">
                                        <dt className="text-sm font-medium text-gray-500">Phone</dt>
                                        <dd className="mt-1 text-sm text-gray-900">{agent.phone}</dd>
                                    </div>
                                    <div className="sm:col-span-1">
                                        <dt className="text-sm font-medium text-gray-500">Email</dt>
                                        <dd className="mt-1 text-sm text-gray-900 truncate">{agent.email || 'N/A'}</dd>
                                    </div>
                                </dl>
                            </div>

                            {/* Stats Section */}
                            <div className="mt-4 border-t border-gray-100 pt-4 bg-gray-50 -mx-5 px-5 pb-5">
                                <h4 className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">Registration Stats</h4>
                                <div className="grid grid-cols-3 gap-2 text-center">
                                    <div className="bg-white p-2 rounded-md shadow-sm border border-gray-100">
                                        <Store className="h-4 w-4 text-blue-500 mx-auto mb-1" />
                                        <p className="text-xs text-gray-500">Providers</p>
                                        <p className="text-lg font-bold text-gray-900">{agent.stats?.providers_registered || 0}</p>
                                    </div>
                                    <div className="bg-white p-2 rounded-md shadow-sm border border-gray-100">
                                        <Star className="h-4 w-4 text-yellow-500 mx-auto mb-1" />
                                        <p className="text-xs text-gray-500">Premium</p>
                                        <p className="text-lg font-bold text-gray-900">{agent.stats?.premium_providers_registered || 0}</p>
                                    </div>
                                    <div className="bg-white p-2 rounded-md shadow-sm border border-gray-100">
                                        <Truck className="h-4 w-4 text-green-500 mx-auto mb-1" />
                                        <p className="text-xs text-gray-500">Drivers</p>
                                        <p className="text-lg font-bold text-gray-900">{agent.stats?.drivers_registered || 0}</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div className="bg-gray-50 px-5 py-3 border-t border-gray-200">
                            <div className="flex items-center justify-between">
                                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${agent.is_active ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                                    }`}>
                                    {agent.is_active ? 'Active' : 'Inactive'}
                                </span>
                                <button
                                    onClick={() => handleDeleteAgent(agent.id)}
                                    className="text-red-600 hover:text-red-900 flex items-center text-sm font-medium transition-colors"
                                >
                                    <Trash2 className="h-4 w-4 mr-1" />
                                    Remove
                                </button>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {filteredAgents.length === 0 && (
                <div className="text-center py-12 card">
                    <User className="mx-auto h-12 w-12 text-gray-400" />
                    <h3 className="mt-2 text-sm font-medium text-gray-900">No sales agents found</h3>
                    <p className="mt-1 text-sm text-gray-500">
                        Get started by creating a new sales agent.
                    </p>
                </div>
            )}

            {/* Add Agent Modal */}
            {showAddModal && (
                <div className="fixed inset-0 bg-gray-600 bg-opacity-50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-lg p-6 w-full max-w-md max-h-[90vh] overflow-y-auto">
                        <h3 className="text-lg font-medium text-gray-900 mb-4">
                            Add New Sales Agent
                        </h3>

                        <form onSubmit={handleCreateAgent} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700">Full Name *</label>
                                <input
                                    type="text"
                                    required
                                    className="input mt-1"
                                    value={formData.full_name}
                                    onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700">Phone Number *</label>
                                <input
                                    type="tel"
                                    required
                                    placeholder="+2519XXXXXXXX"
                                    className="input mt-1"
                                    value={formData.phone_number}
                                    onChange={(e) => setFormData({ ...formData, phone_number: e.target.value })}
                                />
                                <p className="text-xs text-gray-500 mt-1">Format: +2519 followed by 8 digits</p>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700">Email (Optional)</label>
                                <input
                                    type="email"
                                    className="input mt-1"
                                    value={formData.email}
                                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700">Password *</label>
                                <input
                                    type="password"
                                    required
                                    minLength={6}
                                    className="input mt-1"
                                    value={formData.password}
                                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                                />
                            </div>

                            <div className="mt-6 flex justify-end space-x-3 pt-4 border-t">
                                <button
                                    type="button"
                                    onClick={() => setShowAddModal(false)}
                                    className="btn btn-secondary"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className="btn btn-primary"
                                >
                                    Create Agent
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    )
}

export default SalesAgents
