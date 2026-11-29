import React, { useState, useEffect } from 'react'
import {
  ShoppingBag, Clock, CheckCircle, XCircle, Loader2, Search,
  MapPin, User, Package, ChevronDown, ChevronUp,
  Play, Check, Truck, RefreshCw
} from 'lucide-react'
import { providerSelfAPI } from '../services/api'
import toast from 'react-hot-toast'

interface OrderItem {
  product_id: string
  category_id: number
  quantity: number
  price: number
  service_type?: string
}

interface Order {
  id: string
  user_id: string
  user_name?: string
  user_phone?: string
  status: string
  items: OrderItem[]
  subtotal: number
  delivery: boolean
  delivery_charge: number
  delivery_km: number
  pickup_address?: string
  delivery_address?: string
  note?: string
  special_instructions?: string
  created_at: string
  updated_at: string
  assigned_at?: string
  accepted_at?: string
  completed_at?: string
}

const STATUS_ORDER = [
  'pending', 'assigned', 'accepted', 'in_progress',
  'ready_for_pickup', 'out_for_delivery', 'delivered', 'completed', 'cancelled', 'rejected'
]

const STATUS_CONFIG: Record<string, { color: string; bg: string; icon: any; label: string; next?: string[] }> = {
  pending: { color: 'text-yellow-700', bg: 'bg-yellow-100', icon: Clock, label: 'Pending', next: ['accepted', 'rejected'] },
  assigned: { color: 'text-blue-700', bg: 'bg-blue-100', icon: User, label: 'Assigned', next: ['accepted', 'rejected'] },
  accepted: { color: 'text-indigo-700', bg: 'bg-indigo-100', icon: CheckCircle, label: 'Accepted', next: ['in_progress'] },
  in_progress: { color: 'text-purple-700', bg: 'bg-purple-100', icon: Play, label: 'In Progress', next: ['ready_for_pickup'] },
  ready_for_pickup: { color: 'text-cyan-700', bg: 'bg-cyan-100', icon: Package, label: 'Ready', next: ['out_for_delivery', 'completed'] },
  out_for_delivery: { color: 'text-orange-700', bg: 'bg-orange-100', icon: Truck, label: 'Out for Delivery', next: ['delivered'] },
  delivered: { color: 'text-teal-700', bg: 'bg-teal-100', icon: Check, label: 'Delivered', next: ['completed'] },
  completed: { color: 'text-green-700', bg: 'bg-green-100', icon: CheckCircle, label: 'Completed', next: [] },
  cancelled: { color: 'text-red-700', bg: 'bg-red-100', icon: XCircle, label: 'Cancelled', next: [] },
  rejected: { color: 'text-red-700', bg: 'bg-red-100', icon: XCircle, label: 'Rejected', next: [] },
}

const ProviderOrders: React.FC = () => {
  const [orders, setOrders] = useState<Order[]>([])
  const [loading, setLoading] = useState(true)
  const [statusFilter, setStatusFilter] = useState<string>('all')
  const [searchTerm, setSearchTerm] = useState('')
  const [expandedOrder, setExpandedOrder] = useState<string | null>(null)
  const [updatingOrder, setUpdatingOrder] = useState<string | null>(null)

  useEffect(() => {
    fetchOrders()
  }, [statusFilter])

  const fetchOrders = async () => {
    try {
      setLoading(true)
      const params: any = {}
      if (statusFilter !== 'all') params.status = statusFilter
      const data = await providerSelfAPI.getMyOrders(params)
      // Sort by newest first
      const sorted = (Array.isArray(data) ? data : []).sort(
        (a: Order, b: Order) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
      )
      setOrders(sorted)
    } catch (error: any) {
      toast.error(error.message || 'Failed to load orders')
    } finally {
      setLoading(false)
    }
  }

  const handleUpdateStatus = async (orderId: string, newStatus: string) => {
    setUpdatingOrder(orderId)
    try {
      await providerSelfAPI.updateOrderStatus(orderId, newStatus)
      toast.success(`Order updated to ${newStatus.replace(/_/g, ' ')}`)
      await fetchOrders()
    } catch (error: any) {
      toast.error(error.message || 'Failed to update order')
    } finally {
      setUpdatingOrder(null)
    }
  }

  const formatTime = (dateStr: string) => {
    const date = new Date(dateStr)
    const now = new Date()
    const diff = now.getTime() - date.getTime()
    const minutes = Math.floor(diff / 60000)
    const hours = Math.floor(minutes / 60)
    const days = Math.floor(hours / 24)

    if (minutes < 1) return 'Just now'
    if (minutes < 60) return `${minutes}m ago`
    if (hours < 24) return `${hours}h ago`
    if (days < 7) return `${days}d ago`
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
  }

  const filteredOrders = orders.filter(order => {
    const matchesSearch = searchTerm === '' ||
      order.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (order.user_name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (order.pickup_address || '').toLowerCase().includes(searchTerm.toLowerCase())
    return matchesSearch
  })

  // Group stats
  const statCounts = {
    total: orders.length,
    active: orders.filter(o => ['assigned', 'accepted', 'in_progress', 'ready_for_pickup'].includes(o.status)).length,
    completed: orders.filter(o => o.status === 'completed').length,
    pending: orders.filter(o => ['pending', 'assigned'].includes(o.status)).length,
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <Loader2 className="h-10 w-10 animate-spin text-purple-600 mx-auto mb-3" />
          <p className="text-gray-500">Loading your orders...</p>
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
            <ShoppingBag className="text-purple-600" /> My Orders
          </h1>
          <p className="text-gray-500 text-sm mt-1">Track and manage orders assigned to you</p>
        </div>
        <button
          onClick={fetchOrders}
          className="flex items-center px-4 py-2.5 bg-white border border-gray-300 rounded-xl hover:bg-gray-50 transition-colors font-medium text-sm"
        >
          <RefreshCw size={16} className="mr-2" /> Refresh
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl border border-gray-200 p-4 shadow-sm">
          <div className="text-3xl font-bold text-purple-600">{statCounts.total}</div>
          <div className="text-sm text-gray-500">Total Orders</div>
        </div>
        <div className="bg-white rounded-2xl border border-gray-200 p-4 shadow-sm">
          <div className="text-3xl font-bold text-yellow-600">{statCounts.pending}</div>
          <div className="text-sm text-gray-500">Awaiting Action</div>
        </div>
        <div className="bg-white rounded-2xl border border-gray-200 p-4 shadow-sm">
          <div className="text-3xl font-bold text-blue-600">{statCounts.active}</div>
          <div className="text-sm text-gray-500">In Progress</div>
        </div>
        <div className="bg-white rounded-2xl border border-gray-200 p-4 shadow-sm">
          <div className="text-3xl font-bold text-green-600">{statCounts.completed}</div>
          <div className="text-sm text-gray-500">Completed</div>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-2xl border border-gray-200 p-4 shadow-sm">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search orders..."
              className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
            />
          </div>
          <select
            value={statusFilter}
            onChange={e => setStatusFilter(e.target.value)}
            className="w-full sm:w-auto px-4 py-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent"
          >
            <option value="all">All Statuses</option>
            {STATUS_ORDER.map(s => (
              <option key={s} value={s}>
                {STATUS_CONFIG[s]?.label || s}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Orders List */}
      {filteredOrders.length === 0 ? (
        <div className="bg-white rounded-2xl border-2 border-dashed border-gray-300 p-12 text-center">
          <ShoppingBag className="h-12 w-12 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-600 mb-1">No orders found</h3>
          <p className="text-gray-400 text-sm">
            {statusFilter !== 'all' ? 'Try a different status filter' : 'Orders assigned to you will appear here'}
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredOrders.map(order => {
            const config = STATUS_CONFIG[order.status] || STATUS_CONFIG.pending
            const StatusIcon = config.icon
            const isExpanded = expandedOrder === order.id
            const isUpdating = updatingOrder === order.id

            return (
              <div key={order.id} className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden hover:shadow-md transition-all">
                {/* Order header */}
                <div
                  className="p-4 sm:p-5 cursor-pointer"
                  onClick={() => setExpandedOrder(isExpanded ? null : order.id)}
                >
                  <div className="flex items-center gap-4">
                    {/* Status icon */}
                    <div className={`p-2.5 rounded-xl ${config.bg} shrink-0`}>
                      <StatusIcon size={20} className={config.color} />
                    </div>

                    {/* Order info */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-bold text-gray-900 text-sm font-mono">
                          #{order.id.slice(-8).toUpperCase()}
                        </span>
                        <span className={`inline-flex px-2.5 py-0.5 text-xs font-bold rounded-full ${config.bg} ${config.color}`}>
                          {config.label}
                        </span>
                      </div>
                      <div className="flex items-center gap-3 text-sm text-gray-500">
                        <span className="flex items-center gap-1">
                          <Clock size={12} /> {formatTime(order.created_at)}
                        </span>
                        <span>{order.items?.length || 0} items</span>
                        {order.pickup_address && (
                          <span className="flex items-center gap-1 truncate">
                            <MapPin size={12} /> {order.pickup_address.slice(0, 30)}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Price */}
                    <div className="text-right shrink-0">
                      <div className="text-lg font-bold text-gray-900">
                        {order.subtotal?.toLocaleString()} <span className="text-sm font-normal text-gray-400">ETB</span>
                      </div>
                      {order.delivery && (
                        <div className="text-xs text-gray-400">+{order.delivery_charge} delivery</div>
                      )}
                    </div>

                    {/* Expand */}
                    <div className="shrink-0">
                      {isExpanded ? <ChevronUp size={18} className="text-gray-400" /> : <ChevronDown size={18} className="text-gray-400" />}
                    </div>
                  </div>
                </div>

                {/* Expanded details */}
                {isExpanded && (
                  <div className="px-4 sm:px-5 pb-5 border-t border-gray-100">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4">
                      {/* Items */}
                      <div>
                        <h4 className="text-sm font-bold text-gray-700 mb-2">Order Items</h4>
                        <div className="space-y-2">
                          {order.items?.map((item, i) => (
                            <div key={i} className="flex items-center justify-between bg-gray-50 rounded-xl p-3">
                              <div>
                                <span className="text-sm font-medium text-gray-900">Item #{item.product_id.slice(-6)}</span>
                                {item.service_type && <span className="text-xs text-gray-500 ml-2">({item.service_type})</span>}
                              </div>
                              <div className="text-right">
                                <span className="text-sm font-bold text-gray-900">{item.price} ETB</span>
                                <span className="text-xs text-gray-400 ml-1">×{item.quantity}</span>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Details */}
                      <div className="space-y-3">
                        {order.pickup_address && (
                          <div className="bg-gray-50 rounded-xl p-3">
                            <div className="text-xs text-gray-500 uppercase tracking-wide mb-1">Pickup</div>
                            <div className="text-sm text-gray-900 flex items-start gap-1">
                              <MapPin size={14} className="mt-0.5 text-green-600 shrink-0" />
                              {order.pickup_address}
                            </div>
                          </div>
                        )}
                        {order.delivery_address && (
                          <div className="bg-gray-50 rounded-xl p-3">
                            <div className="text-xs text-gray-500 uppercase tracking-wide mb-1">Delivery</div>
                            <div className="text-sm text-gray-900 flex items-start gap-1">
                              <MapPin size={14} className="mt-0.5 text-blue-600 shrink-0" />
                              {order.delivery_address}
                            </div>
                          </div>
                        )}
                        {order.note && (
                          <div className="bg-yellow-50 rounded-xl p-3">
                            <div className="text-xs text-gray-500 uppercase tracking-wide mb-1">Customer Note</div>
                            <div className="text-sm text-gray-900">{order.note}</div>
                          </div>
                        )}

                        {/* Timestamps */}
                        <div className="bg-gray-50 rounded-xl p-3 space-y-1">
                          <div className="text-xs text-gray-500 uppercase tracking-wide mb-1">Timeline</div>
                          <div className="text-xs text-gray-600">Created: {new Date(order.created_at).toLocaleString()}</div>
                          {order.assigned_at && <div className="text-xs text-gray-600">Assigned: {new Date(order.assigned_at).toLocaleString()}</div>}
                          {order.accepted_at && <div className="text-xs text-gray-600">Accepted: {new Date(order.accepted_at).toLocaleString()}</div>}
                          {order.completed_at && <div className="text-xs text-gray-600">Completed: {new Date(order.completed_at).toLocaleString()}</div>}
                        </div>
                      </div>
                    </div>

                    {/* Action buttons */}
                    {config.next && config.next.length > 0 && (
                      <div className="flex flex-wrap gap-2 mt-4 pt-4 border-t border-gray-100">
                        {config.next.map(nextStatus => {
                          const nextConfig = STATUS_CONFIG[nextStatus]
                          if (!nextConfig) return null
                          const isReject = nextStatus === 'rejected' || nextStatus === 'cancelled'
                          return (
                            <button
                              key={nextStatus}
                              onClick={(e) => {
                                e.stopPropagation()
                                handleUpdateStatus(order.id, nextStatus)
                              }}
                              disabled={isUpdating}
                              className={`flex items-center px-4 py-2.5 rounded-xl text-sm font-medium transition-all disabled:opacity-50 ${
                                isReject
                                  ? 'bg-red-100 text-red-700 hover:bg-red-200'
                                  : 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white hover:from-purple-700 hover:to-indigo-700 shadow-sm'
                              }`}
                            >
                              {isUpdating ? (
                                <Loader2 size={14} className="mr-1.5 animate-spin" />
                              ) : (
                                <nextConfig.icon size={14} className="mr-1.5" />
                              )}
                              {nextConfig.label}
                            </button>
                          )
                        })}
                      </div>
                    )}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

export default ProviderOrders
