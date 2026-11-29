import React, { useState, useEffect } from 'react'
import { Users, ShoppingBag, DollarSign, Clock } from 'lucide-react'
import { Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, PieChart, Pie, Cell, AreaChart, Area, Legend } from 'recharts'
import { usersAPI, ordersAPI } from '../services/api'

const Analytics: React.FC = () => {
  const [loading, setLoading] = useState(true)
  const [timeRange, setTimeRange] = useState('7d')
  const [users, setUsers] = useState<any[]>([])
  const [orders, setOrders] = useState<any[]>([])

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        setLoading(true)
        const [usersData, ordersData] = await Promise.all([
          usersAPI.getAll().catch(() => []),
          ordersAPI.getAll().catch(() => [])
        ])

        setUsers(usersData)
        setOrders(ordersData)
      } catch (error) {
        console.error('Error fetching analytics:', error)
      } finally {
        setLoading(false)
      }
    }
    fetchAnalytics()
  }, [])

  // KPIs
  const totalRevenue = orders.reduce((sum, order) => sum + (order.price_tag || order.total_amount || 0), 0)
  const totalOrders = orders.length
  const activeUsers = users.filter(u => u.is_active).length
  const avgOrderTime = orders.length > 0 ? (orders.reduce((sum, o) => sum + (o.completion_time || 0), 0) / orders.length).toFixed(1) + ' hrs' : 'N/A'

  const kpiCards = [
    {
      title: 'Total Revenue',
      value: `ETB ${totalRevenue.toLocaleString()}`,
      change: '+0%',
      changeType: 'positive',
      icon: DollarSign,
      color: 'bg-green-500'
    },
    {
      title: 'Total Orders',
      value: totalOrders,
      change: '+0%',
      changeType: 'positive',
      icon: ShoppingBag,
      color: 'bg-blue-500'
    },
    {
      title: 'Active Users',
      value: activeUsers,
      change: '+0%',
      changeType: 'positive',
      icon: Users,
      color: 'bg-purple-500'
    },
    {
      title: 'Avg. Order Time',
      value: avgOrderTime,
      change: '+0%',
      changeType: 'positive',
      icon: Clock,
      color: 'bg-orange-500'
    }
  ]

  // Revenue & Orders Trend (by day)
  const revenueData = orders.reduce((acc: any, order) => {
    const date = order.created_at ? new Date(order.created_at).toISOString().slice(0, 10) : 'Unknown'
    if (!acc[date]) acc[date] = { date, revenue: 0, orders: 0, users: 0 }
    acc[date].revenue += order.price_tag || order.total_amount || 0
    acc[date].orders += 1
    return acc
  }, {})
  const revenueDataArr = Object.values(revenueData).sort((a: any, b: any) => a.date.localeCompare(b.date))

  // Order Status Distribution
  const statusCount = orders.reduce((acc: any, order) => {
    acc[order.status] = (acc[order.status] || 0) + 1
    return acc
  }, {})
  const orderStatusData = Object.entries(statusCount).map(([status, count]) => ({
    name: status.charAt(0).toUpperCase() + status.slice(1).replace('_', ' '),
    value: count as number,
    color: status === 'completed' ? '#10B981' : status === 'in_progress' ? '#F59E0B' : status === 'pending' ? '#EF4444' : '#6B7280'
  }))

  // Service Type Performance
  const serviceTypeCount = orders.reduce((acc: any, order) => {
    const type = order.service_type || 'Unknown'
    if (!acc[type]) acc[type] = { name: type, orders: 0, revenue: 0 }
    acc[type].orders += 1
    acc[type].revenue += order.price_tag || order.total_amount || 0
    return acc
  }, {})
  const serviceTypeData = Object.values(serviceTypeCount)

  // Hourly Orders Pattern
  const hourlyCount = orders.reduce((acc: any, order) => {
    if (!order.created_at) return acc
    const hour = new Date(order.created_at).getHours()
    const label = hour < 12 ? `${hour === 0 ? 12 : hour}AM` : `${hour === 12 ? 12 : hour - 12}PM`
    if (!acc[label]) acc[label] = { hour: label, orders: 0 }
    acc[label].orders += 1
    return acc
  }, {})
  const hourlyData = Object.values(hourlyCount)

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
          <h1 className="text-2xl font-bold text-gray-900">Analytics</h1>
          <p className="text-gray-600">Comprehensive business insights and metrics</p>
        </div>
        <select
          className="input w-auto"
          value={timeRange}
          onChange={(e) => setTimeRange(e.target.value)}
        >
          <option value="7d">Last 7 days</option>
          <option value="30d">Last 30 days</option>
          <option value="90d">Last 90 days</option>
          <option value="1y">Last year</option>
        </select>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {kpiCards.map((kpi, index) => {
          const Icon = kpi.icon
          return (
            <div key={index} className="card">
              <div className="flex items-center">
                <div className={`p-3 rounded-lg ${kpi.color}`}>
                  <Icon className="h-6 w-6 text-white" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">{kpi.title}</p>
                  <p className="text-2xl font-bold text-gray-900">{kpi.value}</p>
                  <p className={`text-sm ${kpi.changeType === 'positive' ? 'text-green-600' : 'text-red-600'}`}>
                    {kpi.change} from last period
                  </p>
                </div>
              </div>
            </div>
          )
        })}
      </div>

      {/* Revenue and Orders Chart */}
      <div className="card">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Revenue & Orders Trend</h3>
        <ResponsiveContainer width="100%" height={400}>
          <AreaChart data={revenueDataArr} margin={{ top: 20, right: 30, left: 0, bottom: 0 }}>
            <defs>
              <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.8}/>
                <stop offset="95%" stopColor="#3B82F6" stopOpacity={0}/>
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="date" tickFormatter={(value) => new Date(value).toLocaleDateString()} />
            <YAxis yAxisId="left" tickFormatter={v => `ETB ${v}`} />
            <YAxis yAxisId="right" orientation="right" />
            <Tooltip 
              labelFormatter={(value) => new Date(value).toLocaleDateString()}
              formatter={(value, name) => [name === 'revenue' ? `ETB ${value}` : value, name === 'revenue' ? 'Revenue' : 'Orders']}
            />
            <Legend verticalAlign="top" height={36}/>
            <Area
              yAxisId="left"
              type="monotone"
              dataKey="revenue"
              name="Revenue"
              stroke="#3B82F6"
              fillOpacity={1}
              fill="url(#colorRevenue)"
              activeDot={{ r: 8 }}
              isAnimationActive={true}
              label={{ position: 'top', formatter: (v: any) => v ? `ETB ${v}` : '' }}
            />
            <Line
              yAxisId="right"
              type="monotone"
              dataKey="orders"
              name="Orders"
              stroke="#10B981"
              strokeWidth={3}
              dot={{ fill: '#10B981', r: 5 }}
              isAnimationActive={true}
              label={{ position: 'top' }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Order Status Distribution */}
        <div className="card">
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
                isAnimationActive={true}
              >
                {orderStatusData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip formatter={(value: any) => `${value} orders`} />
              <Legend verticalAlign="bottom" height={36}/>
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Service Types Performance */}
        <div className="card">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Service Types Performance</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={serviceTypeData} margin={{ top: 20, right: 30, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip formatter={(value: any) => `${value} orders`} />
              <Legend verticalAlign="top" height={36}/>
              <Bar dataKey="orders" fill="#3B82F6" radius={[4, 4, 0, 0]} isAnimationActive={true} label={{ position: 'top' }} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Hourly Orders Pattern */}
      <div className="card">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Hourly Order Pattern</h3>
        <ResponsiveContainer width="100%" height={300}>
          <AreaChart data={hourlyData} margin={{ top: 20, right: 30, left: 0, bottom: 0 }}>
            <defs>
              <linearGradient id="colorHourly" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#8B5CF6" stopOpacity={0.8}/>
                <stop offset="95%" stopColor="#8B5CF6" stopOpacity={0}/>
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="hour" />
            <YAxis />
            <Tooltip formatter={(value: any) => `${value} orders`} />
            <Legend verticalAlign="top" height={36}/>
            <Area
              type="monotone"
              dataKey="orders"
              stroke="#8B5CF6"
              fillOpacity={1}
              fill="url(#colorHourly)"
              isAnimationActive={true}
              label={{ position: 'top' }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* Performance Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="card">
          <h4 className="font-medium text-gray-900 mb-4">Top Performing Providers</h4>
          <div className="space-y-3">
            {[
              { name: 'Ahmed Hassan', orders: 45, rating: 4.9 },
              { name: 'Fatima Ali', orders: 38, rating: 4.8 },
              { name: 'Mohammed Said', orders: 32, rating: 4.7 },
            ].map((provider, index) => (
              <div key={index} className="flex items-center justify-between">
                <div>
                  <div className="font-medium text-sm">{provider.name}</div>
                  <div className="text-xs text-gray-500">{provider.orders} orders</div>
                </div>
                <div className="text-sm font-medium text-yellow-600">
                  ⭐ {provider.rating}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="card">
          <h4 className="font-medium text-gray-900 mb-4">Popular Service Areas</h4>
          <div className="space-y-3">
            {[
              { area: 'Bole', orders: 156, percentage: 35 },
              { area: 'Kirkos', orders: 124, percentage: 28 },
              { area: 'Yeka', orders: 98, percentage: 22 },
              { area: 'Addis Ketema', orders: 67, percentage: 15 },
            ].map((area, index) => (
              <div key={index} className="space-y-1">
                <div className="flex justify-between text-sm">
                  <span>{area.area}</span>
                  <span>{area.orders} orders</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className="bg-primary-600 h-2 rounded-full"
                    style={{ width: `${area.percentage}%` }}
                  ></div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="card">
          <h4 className="font-medium text-gray-900 mb-4">Customer Satisfaction</h4>
          <div className="space-y-4">
            <div className="text-center">
              <div className="text-3xl font-bold text-green-600">4.8</div>
              <div className="text-sm text-gray-600">Average Rating</div>
            </div>
            <div className="space-y-2">
              {[5, 4, 3, 2, 1].map((stars) => (
                <div key={stars} className="flex items-center space-x-2">
                  <span className="text-sm w-8">{stars}★</span>
                  <div className="flex-1 bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-yellow-400 h-2 rounded-full"
                      style={{ width: `${stars === 5 ? 70 : stars === 4 ? 20 : stars === 3 ? 7 : stars === 2 ? 2 : 1}%` }}
                    ></div>
                  </div>
                  <span className="text-sm text-gray-600 w-8">
                    {stars === 5 ? '70%' : stars === 4 ? '20%' : stars === 3 ? '7%' : stars === 2 ? '2%' : '1%'}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Analytics