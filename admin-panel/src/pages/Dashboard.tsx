import React, { useState, useEffect } from 'react'
import {
  Users,
  ShoppingBag,
  DollarSign,
  Clock,
  CheckCircle,
  AlertCircle,
  Truck,
  Store,
  UserCheck
} from 'lucide-react'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, PieChart, Pie, Cell } from 'recharts'
import { usersAPI, ordersAPI, providersAPI, premiumProvidersAPI, driversAPI, providerSelfAPI } from '../services/api'
import { useAuth } from '../contexts/AuthContext'
import toast from 'react-hot-toast'

interface Order {
  id: string
  created_at: string
  total_amount: number
  status: string
  delivery: boolean
}

interface Provider {
  id: string
  business_name: string
  full_name: string
  approval_status: string
}

const Dashboard: React.FC = () => {
  const { user } = useAuth()
  const isSales = user?.role === 'sales'
  const isProvider = user?.role === 'premium_provider'
  const [loading, setLoading] = useState(true)
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalOrders: 0,
    totalRevenue: 0,
    totalProviders: 0
  })
  const [orders, setOrders] = useState<Order[]>([])
  const [providers, setProviders] = useState<Provider[]>([])

  // Process real data for charts
  const getRevenueData = () => {
    const monthlyData = orders.reduce((acc: any, order) => {
      const date = new Date(order.created_at)
      const month = date.toLocaleString('default', { month: 'short' })

      if (!acc[month]) {
        acc[month] = { name: month, revenue: 0, orders: 0 }
      }

      acc[month].revenue += order.total_amount || 0
      acc[month].orders += 1

      return acc
    }, {})

    return Object.values(monthlyData).slice(-6) // Last 6 months
  }

  const getOrderStatusData = () => {
    const statusCount = orders.reduce((acc: any, order) => {
      acc[order.status] = (acc[order.status] || 0) + 1
      return acc
    }, {})

    const colors = {
      'completed': '#10B981',
      'in_progress': '#F59E0B',
      'pending': '#EF4444',
      'cancelled': '#6B7280'
    }

    return Object.entries(statusCount).map(([status, count]) => ({
      name: status.charAt(0).toUpperCase() + status.slice(1).replace('_', ' '),
      value: count as number,
      color: colors[status as keyof typeof colors] || '#6B7280'
    }))
  }

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true)
        if (isProvider) {
          // Premium provider: fetch own profile and orders only
          const [profile, myOrders] = await Promise.all([
            providerSelfAPI.getMyProfile().catch(() => null),
            providerSelfAPI.getMyOrders().catch(() => [])
          ])
          const ordersArr = Array.isArray(myOrders) ? myOrders : []
          setOrders(ordersArr)
          const totalRevenue = ordersArr.reduce((sum: number, o: Order) => sum + (o.total_amount || 0), 0)
          setStats({
            totalUsers: 0,
            totalOrders: ordersArr.length,
            totalRevenue: totalRevenue,
            totalProviders: profile ? 1 : 0
          })
        } else if (isSales) {
          // Sales: only fetch their registered providers/drivers/premium providers
          const [providersData, premiumData, driversData] = await Promise.all([
            providersAPI.getAll().catch(() => []),
            premiumProvidersAPI.getAll().catch(() => []),
            driversAPI.getAll().catch(() => [])
          ])
          setProviders(providersData)
          setStats({
            totalUsers: driversData.length,
            totalOrders: premiumData.length,
            totalRevenue: 0,
            totalProviders: providersData.length
          })
        } else {
          const [usersData, ordersData, providersData] = await Promise.all([
            usersAPI.getAll().catch(() => []),
            ordersAPI.getAll().catch(() => []),
            providersAPI.getAll().catch(() => [])
          ])
          setOrders(ordersData)
          setProviders(providersData)
          const totalRevenue = ordersData.reduce((sum: number, order: Order) => sum + (order.total_amount || 0), 0)
          setStats({
            totalUsers: usersData.length,
            totalOrders: ordersData.length,
            totalRevenue: totalRevenue,
            totalProviders: providersData.length
          })
        }
      } catch (error) {
        console.error('Error fetching dashboard data:', error)
        toast.error('Failed to load dashboard data')
      } finally {
        setLoading(false)
      }
    }
    fetchDashboardData()
  }, [isSales, isProvider])

  // Sales stat cards
  const salesStatCards = [
    {
      title: 'My Registered Providers',
      value: stats.totalProviders,
      icon: Store,
      color: 'bg-blue-500',
      change: 'Your registered providers'
    },
    {
      title: 'My Premium Providers',
      value: stats.totalOrders, // repurposed for premium count
      icon: UserCheck,
      color: 'bg-purple-500',
      change: 'Your registered companies'
    },
    {
      title: 'My Drivers',
      value: stats.totalUsers, // repurposed for driver count
      icon: Truck,
      color: 'bg-green-500',
      change: 'Your registered drivers'
    }
  ]

  const statCards = [
    {
      title: 'Total Users',
      value: stats.totalUsers,
      icon: Users,
      color: 'bg-blue-500',
      change: '+12%'
    },
    {
      title: 'Total Orders',
      value: stats.totalOrders,
      icon: ShoppingBag,
      color: 'bg-green-500',
      change: '+8%'
    },
    {
      title: 'Revenue',
      value: `$${stats.totalRevenue.toFixed(2)}`,
      icon: DollarSign,
      color: 'bg-yellow-500',
      change: '+15%'
    },
    {
      title: 'Service Providers',
      value: stats.totalProviders,
      icon: Truck,
      color: 'bg-purple-500',
      change: '+5%'
    }
  ]

  const quickStats = [
    {
      title: 'Pending Orders',
      value: orders.filter((order: Order) => order.status === 'pending').length,
      icon: Clock,
      color: 'text-yellow-600 bg-yellow-100'
    },
    {
      title: 'Completed Today',
      value: orders.filter((order: Order) => {
        const today = new Date().toDateString()
        const orderDate = new Date(order.created_at).toDateString()
        return orderDate === today && order.status === 'completed'
      }).length,
      icon: CheckCircle,
      color: 'text-green-600 bg-green-100'
    },
    {
      title: 'Active Providers',
      value: providers.filter((provider: Provider) => provider.approval_status === 'approved').length,
      icon: AlertCircle,
      color: 'text-blue-600 bg-blue-100'
    }
  ]

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="loading-spinner"></div>
      </div>
    )
  }

  // Premium provider dashboard
  if (isProvider) {
    const providerStatCards = [
      { title: 'My Orders', value: stats.totalOrders, icon: ShoppingBag, color: 'bg-blue-500', change: 'Total orders received' },
      { title: 'Revenue', value: `${stats.totalRevenue.toFixed(2)} ETB`, icon: DollarSign, color: 'bg-green-500', change: 'Total earnings' },
      { title: 'Pending', value: orders.filter(o => o.status === 'pending').length, icon: Clock, color: 'bg-yellow-500', change: 'Awaiting action' },
    ]
    return (
      <div className="space-y-6">
        <div className="bg-gradient-to-r from-purple-50 to-blue-50 p-6 rounded-xl border border-purple-100">
          <h1 className="text-3xl font-bold bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent">
            Provider Dashboard
          </h1>
          <p className="text-gray-600 mt-2">Welcome back, {user?.full_name || 'Provider'}!</p>
        </div>
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
          {providerStatCards.map((card) => {
            const Icon = card.icon
            return (
              <div key={card.title} className="bg-white overflow-hidden shadow rounded-xl border border-gray-100 hover:shadow-md transition-shadow">
                <div className="p-5 flex items-center">
                  <div className={`flex-shrink-0 rounded-lg p-3 ${card.color}`}>
                    <Icon className="h-6 w-6 text-white" />
                  </div>
                  <div className="ml-5">
                    <p className="text-sm font-medium text-gray-500">{card.title}</p>
                    <p className="mt-1 text-3xl font-bold text-gray-900">{card.value}</p>
                    <p className="text-xs text-gray-400 mt-1">{card.change}</p>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
        <div className="bg-white shadow rounded-xl p-6 border border-gray-100">
          <h2 className="text-lg font-semibold text-gray-900 mb-3">Quick Links</h2>
          <div className="flex flex-wrap gap-3">
            <a href="/my-profile" className="px-4 py-2 bg-purple-50 text-purple-700 rounded-lg hover:bg-purple-100 font-medium text-sm transition-colors">→ My Profile</a>
            <a href="/my-services" className="px-4 py-2 bg-blue-50 text-blue-700 rounded-lg hover:bg-blue-100 font-medium text-sm transition-colors">→ My Services</a>
            <a href="/my-orders" className="px-4 py-2 bg-green-50 text-green-700 rounded-lg hover:bg-green-100 font-medium text-sm transition-colors">→ My Orders</a>
          </div>
        </div>
      </div>
    )
  }

  // Sales dashboard: simple registration summary
  if (isSales) {
    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">My Dashboard</h1>
          <p className="text-gray-500 mt-1">Overview of registrations you have made</p>
        </div>
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
          {salesStatCards.map((card) => {
            const Icon = card.icon
            return (
              <div key={card.title} className="bg-white overflow-hidden shadow rounded-xl border border-gray-100 hover:shadow-md transition-shadow">
                <div className="p-5 flex items-center">
                  <div className={`flex-shrink-0 rounded-lg p-3 ${card.color}`}>
                    <Icon className="h-6 w-6 text-white" />
                  </div>
                  <div className="ml-5">
                    <p className="text-sm font-medium text-gray-500">{card.title}</p>
                    <p className="mt-1 text-3xl font-bold text-gray-900">{card.value}</p>
                    <p className="text-xs text-gray-400 mt-1">{card.change}</p>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
        <div className="bg-white shadow rounded-xl p-6 border border-gray-100">
          <h2 className="text-lg font-semibold text-gray-900 mb-3">Quick Links</h2>
          <div className="flex flex-wrap gap-3">
            <a href="/providers" className="px-4 py-2 bg-blue-50 text-blue-700 rounded-lg hover:bg-blue-100 font-medium text-sm transition-colors">→ Manage Providers</a>
            <a href="/premium-providers" className="px-4 py-2 bg-purple-50 text-purple-700 rounded-lg hover:bg-purple-100 font-medium text-sm transition-colors">→ Manage Premium Providers</a>
            <a href="/drivers" className="px-4 py-2 bg-green-50 text-green-700 rounded-lg hover:bg-green-100 font-medium text-sm transition-colors">→ Manage Drivers</a>
          </div>
        </div>
      </div>
    )
  }

  const revenueData = getRevenueData()
  const orderStatusData = getOrderStatusData()

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-primary-50 to-secondary-50 p-6 rounded-xl border border-primary-100">
        <h1 className="text-3xl font-bold bg-gradient-to-r from-primary-600 to-secondary-600 bg-clip-text text-transparent">
          Dashboard
        </h1>
        <p className="text-gray-600 mt-2">Welcome back! Here's what's happening with your laundry service.</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((stat, index) => {
          const Icon = stat.icon
          return (
            <div key={index} className="bg-white rounded-xl shadow-lg border border-gray-100 p-6 hover:shadow-xl transition-all duration-300">
              <div className="flex items-center">
                <div className={`p-3 rounded-lg ${stat.color} shadow-lg`}>
                  <Icon className="h-6 w-6 text-white" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">{stat.title}</p>
                  <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
                  <p className="text-sm text-green-600">
                    {stat.change} from last month
                  </p>
                </div>
              </div>
            </div>
          )
        })}
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {quickStats.map((stat, index) => {
          const Icon = stat.icon
          return (
            <div key={index} className="bg-white rounded-xl shadow-lg border border-gray-100 p-6 hover:shadow-xl transition-all duration-300">
              <div className="flex items-center">
                <div className={`p-2 rounded-lg ${stat.color}`}>
                  <Icon className="h-5 w-5" />
                </div>
                <div className="ml-3">
                  <p className="text-sm font-medium text-gray-600">{stat.title}</p>
                  <p className="text-xl font-bold text-gray-900">{stat.value}</p>
                </div>
              </div>
            </div>
          )
        })}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Revenue Chart */}
        <div className="bg-white rounded-xl shadow-lg border border-gray-100 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Revenue Overview</h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={revenueData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Line
                type="monotone"
                dataKey="revenue"
                stroke="#0ea5e9"
                strokeWidth={3}
                dot={{ fill: '#0ea5e9', strokeWidth: 2, r: 4 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Order Status Chart */}
        <div className="bg-white rounded-xl shadow-lg border border-gray-100 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Order Status Distribution</h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={orderStatusData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                outerRadius={80}
                fill="#8884d8"
                dataKey="value"
              >
                {orderStatusData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Orders Chart */}
      <div className="bg-white rounded-xl shadow-lg border border-gray-100 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Monthly Orders</h3>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={revenueData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="name" />
            <YAxis />
            <Tooltip />
            <Bar dataKey="orders" fill="#22c55e" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}

export default Dashboard