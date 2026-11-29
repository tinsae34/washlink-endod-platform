import React, { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import {
  LayoutDashboard,
  Users,
  ShoppingBag,
  Store,
  Package,
  Truck,
  CreditCard,
  BarChart3,
  Settings,
  LogOut,
  Menu,
  X,
  Search,
  Shield,
  MessageSquare,
  ChevronDown,
  ChevronRight,
  Building2,
  DollarSign,
  UserCog,
  MapPin,
  Wallet,
  Clock,
  Receipt,
  TrendingUp,
  Crown,
  Layers,
  Monitor,
  FileText,
  Newspaper,
  Radar,
} from 'lucide-react'
import NotificationBell from './NotificationBell'

interface LayoutProps {
  children: React.ReactNode
}

interface NavItem {
  name: string
  href: string
  icon: any
  roles: string[]
}

interface NavGroup {
  name: string
  icon: any
  roles: string[]
  children: NavItem[]
}

type NavEntry = NavItem | NavGroup

const isGroup = (entry: NavEntry): entry is NavGroup => 'children' in entry

const Layout: React.FC<LayoutProps> = ({ children }) => {
  const { user, logout } = useAuth()
  const location = useLocation()
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>({})

  const toggleGroup = (name: string) => {
    setOpenGroups(prev => ({ ...prev, [name]: !prev[name] }))
  }

  const allNavigation: NavEntry[] = [
    { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard, roles: ['admin', 'manager', 'sales', 'premium_provider'] },
    { name: 'Orders', href: '/orders', icon: ShoppingBag, roles: ['admin', 'manager', 'premium_provider'] },

    // Staff Management Dropdown
    {
      name: 'Staff Management',
      icon: UserCog,
      roles: ['admin', 'manager'],
      children: [
        { name: 'All Staff', href: '/staff', icon: Users, roles: ['admin', 'manager'] },
        { name: 'Departments', href: '/staff?tab=departments', icon: Building2, roles: ['admin', 'manager'] },
        { name: 'Attendance', href: '/staff?tab=attendance', icon: Clock, roles: ['admin', 'manager'] },
        { name: 'Payroll', href: '/staff?tab=payroll', icon: Wallet, roles: ['admin', 'manager'] },
      ],
    },

    // Store Management Dropdown
    {
      name: 'Store Management',
      icon: MapPin,
      roles: ['admin', 'manager'],
      children: [
        { name: 'All Stores', href: '/stores', icon: Building2, roles: ['admin', 'manager'] },
        { name: 'Providers', href: '/providers', icon: Store, roles: ['admin', 'manager'] },
        { name: 'Premium Providers', href: '/premium-providers', icon: Crown, roles: ['admin', 'manager'] },
        { name: 'Service Categories', href: '/service-categories', icon: Layers, roles: ['admin', 'manager'] },
        {
          name: 'Premium by category (test)',
          href: '/premium-providers-by-category',
          icon: Radar,
          roles: ['admin', 'manager'],
        },
        { name: 'Items', href: '/items', icon: Package, roles: ['admin', 'manager'] },
      ],
    },

    // Financial Management Dropdown
    {
      name: 'Financial',
      icon: DollarSign,
      roles: ['admin', 'manager'],
      children: [
        { name: 'Overview', href: '/financial', icon: TrendingUp, roles: ['admin', 'manager'] },
        { name: 'Expenses', href: '/financial?tab=expenses', icon: Receipt, roles: ['admin', 'manager'] },
        { name: 'Revenue', href: '/financial?tab=revenue', icon: DollarSign, roles: ['admin', 'manager'] },
        { name: 'Payments', href: '/payments', icon: CreditCard, roles: ['admin', 'manager'] },
        { name: 'Subscriptions', href: '/subscription-packages', icon: Package, roles: ['admin', 'manager'] },
      ],
    },

    { name: 'Asset Management', href: '/assets', icon: Monitor, roles: ['admin', 'manager'] },
    { name: 'Users', href: '/users', icon: Users, roles: ['admin', 'manager'] },
    { name: 'Sales Agents', href: '/sales-agents', icon: Users, roles: ['admin', 'manager'] },
    { name: 'Drivers', href: '/drivers', icon: Truck, roles: ['admin', 'manager', 'sales'] },
    { name: 'Analytics', href: '/analytics', icon: BarChart3, roles: ['admin', 'manager'] },
    { name: 'News', href: '/news', icon: Newspaper, roles: ['admin', 'manager', 'sales'] },
    { name: 'Write article', href: '/blog-news', icon: FileText, roles: ['admin', 'manager', 'sales'] },

    // Sales role items (flat)
    { name: 'Providers', href: '/providers', icon: Store, roles: ['sales'] },
    { name: 'Premium Providers', href: '/premium-providers', icon: Crown, roles: ['sales'] },
    {
      name: 'Premium by category (test)',
      href: '/premium-providers-by-category',
      icon: Radar,
      roles: ['sales'],
    },

    // Premium Provider self-service
    { name: 'My Profile', href: '/my-profile', icon: Store, roles: ['premium_provider'] },
    { name: 'My Staff', href: '/my-staff', icon: Users, roles: ['premium_provider'] },
    { name: 'My Services', href: '/my-services', icon: Package, roles: ['premium_provider'] },
    { name: 'My Orders', href: '/my-orders', icon: ShoppingBag, roles: ['premium_provider'] },
    { name: 'Payments', href: '/payments', icon: CreditCard, roles: ['premium_provider'] },
    { name: 'Terms & Conditions', href: '/my-terms', icon: FileText, roles: ['premium_provider'] },

    { name: 'Bulk Messages', href: '/bulk-messages', icon: MessageSquare, roles: ['admin', 'manager'] },
    { name: 'Settings', href: '/settings', icon: Settings, roles: ['admin', 'manager'] },
  ]

  const navigation = allNavigation.filter(entry => {
    const roles = isGroup(entry) ? entry.roles : entry.roles
    return !user || roles.includes(user.role)
  })

  const isActive = (path: string) => {
    if (path.includes('?')) {
      return location.pathname + location.search === path
    }
    return location.pathname === path
  }

  const isGroupActive = (group: NavGroup) => {
    return group.children.some(child => location.pathname === child.href.split('?')[0])
  }

  const renderNavItem = (item: NavItem, onClick?: () => void, indent = false) => {
    const Icon = item.icon
    const active = isActive(item.href) || location.pathname === item.href.split('?')[0] && item.href.includes('?') && location.search === ''
    return (
      <Link
        key={item.name + item.href}
        to={item.href}
        className={`group flex items-center ${indent ? 'pl-10 pr-3' : 'px-3'} py-2.5 text-sm font-medium rounded-lg transition-all duration-200 ${active
          ? 'bg-gradient-to-r from-primary-500 to-secondary-500 text-white shadow-md'
          : 'text-gray-700 hover:bg-gradient-to-r hover:from-primary-50 hover:to-secondary-50 hover:text-primary-700'
          }`}
        onClick={onClick}
      >
        <Icon className={`${indent ? 'mr-2.5' : 'mr-3'} h-4 w-4`} />
        <span className="truncate">{item.name}</span>
      </Link>
    )
  }

  const renderNavGroup = (group: NavGroup, onClick?: () => void) => {
    const Icon = group.icon
    const isOpen = openGroups[group.name] || isGroupActive(group)
    const active = isGroupActive(group)
    return (
      <div key={group.name}>
        <button
          onClick={() => toggleGroup(group.name)}
          className={`w-full group flex items-center justify-between px-3 py-2.5 text-sm font-medium rounded-lg transition-all duration-200 ${active
            ? 'bg-gradient-to-r from-primary-50 to-secondary-50 text-primary-700 border border-primary-200'
            : 'text-gray-700 hover:bg-gray-100'
            }`}
        >
          <div className="flex items-center">
            <Icon className="mr-3 h-4 w-4" />
            <span className="truncate">{group.name}</span>
          </div>
          {isOpen ? <ChevronDown className="h-4 w-4 text-gray-400" /> : <ChevronRight className="h-4 w-4 text-gray-400" />}
        </button>
        {isOpen && (
          <div className="mt-1 space-y-0.5 ml-1 border-l-2 border-gray-200">
            {group.children
              .filter(child => !user || child.roles.includes(user.role))
              .map(child => renderNavItem(child, onClick, true))}
          </div>
        )}
      </div>
    )
  }

  const renderNav = (onClick?: () => void) => (
    <nav className="flex-1 space-y-1 px-2 py-4 overflow-y-auto">
      {navigation.map(entry =>
        isGroup(entry) ? renderNavGroup(entry, onClick) : renderNavItem(entry, onClick)
      )}
    </nav>
  )

  const renderUserPanel = () => (
    <div className="border-t border-gray-200 p-4 bg-white">
      <div className="flex items-center mb-4 p-3 bg-gradient-to-r from-primary-50 to-secondary-50 rounded-lg">
        <div className="flex-shrink-0">
          <div className="h-10 w-10 rounded-full bg-washlink-gradient flex items-center justify-center shadow-lg">
            <span className="text-sm font-bold text-white">
              {user?.full_name?.charAt(0) || 'A'}
            </span>
          </div>
        </div>
        <div className="ml-3 min-w-0">
          <p className="text-sm font-semibold text-gray-900 truncate">{user?.full_name}</p>
          <p className="text-xs text-primary-600 font-medium capitalize">{user?.role?.replace('_', ' ')}</p>
        </div>
      </div>
      <button
        onClick={logout}
        className="group flex w-full items-center px-3 py-2 text-sm font-medium text-gray-700 rounded-lg hover:bg-red-50 hover:text-red-700 transition-all duration-200"
      >
        <LogOut className="mr-3 h-5 w-5" />
        Sign out
      </button>
    </div>
  )

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      {/* Mobile sidebar */}
      <div className={`fixed inset-0 z-50 lg:hidden ${sidebarOpen ? 'block' : 'hidden'}`}>
        <div className="fixed inset-0 bg-gray-600 bg-opacity-75" onClick={() => setSidebarOpen(false)} />
        <div className="fixed inset-y-0 left-0 flex w-72 flex-col bg-gradient-to-b from-white to-gray-50 shadow-xl overflow-hidden">
          <div className="flex-shrink-0 flex h-16 items-center justify-between px-4 bg-washlink-gradient">
            <div className="flex items-center">
              <Shield className="h-8 w-8 text-white mr-2" />
              <h1 className="text-xl font-bold text-white">WashLink Admin</h1>
            </div>
            <button onClick={() => setSidebarOpen(false)} className="text-white hover:text-white/80">
              <X className="h-6 w-6" />
            </button>
          </div>
          <div className="flex-1 overflow-y-auto min-h-0">
            {renderNav(() => setSidebarOpen(false))}
          </div>
          <div className="flex-shrink-0">
            {renderUserPanel()}
          </div>
        </div>
      </div>

      {/* Desktop sidebar */}
      <div className="hidden lg:fixed lg:inset-y-0 lg:flex lg:w-72 lg:flex-col">
        <div className="flex flex-col h-full bg-gradient-to-b from-white to-gray-50 border-r border-gray-200 shadow-lg overflow-hidden">
          <div className="flex-shrink-0 flex h-16 items-center px-4 bg-washlink-gradient">
            <div className="flex items-center">
              <Shield className="h-8 w-8 text-white mr-2" />
              <h1 className="text-xl font-bold text-white">WashLink Admin</h1>
            </div>
          </div>
          <div className="flex-1 overflow-y-auto min-h-0">
            {renderNav()}
          </div>
          <div className="flex-shrink-0">
            {renderUserPanel()}
          </div>
        </div>
      </div>

      {/* Main content */}
      <div className="lg:pl-72">
        {/* Top bar */}
        <div className="sticky top-0 z-40 bg-white/80 backdrop-blur-md shadow-sm border-b border-gray-200">
          <div className="flex h-16 items-center justify-between px-4 sm:px-6 lg:px-8">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-lg hover:bg-gray-100 transition-colors"
            >
              <Menu className="h-6 w-6 text-gray-600" />
            </button>

            <div className="flex items-center space-x-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search..."
                  className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all duration-200"
                />
              </div>

              <NotificationBell />
            </div>
          </div>
        </div>

        {/* Page content */}
        <main className="py-6">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            {children}
          </div>
        </main>
      </div>
    </div>
  )
}

export default Layout