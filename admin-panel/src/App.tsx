import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { AuthProvider } from './contexts/AuthContext'
import { ProtectedRoute } from './components/ProtectedRoute'
import Login from './pages/Login'
import Dashboard from './pages/Dashboard'
import Users from './pages/Users'
import Orders from './pages/Orders'
import Providers from './pages/Providers'
import Items from './pages/Items'
import Drivers from './pages/Drivers'
import Payments from './pages/Payments'
import Analytics from './pages/Analytics'
import Settings from './pages/Settings'
import BulkMessages from './pages/BulkMessages'
import Layout from './components/Layout'

import PremiumProviders from './pages/PremiumProviders'
import PremiumProvidersByCategory from './pages/PremiumProvidersByCategory'
import SubscriptionPackages from './pages/SubscriptionPackages'
import ServiceCategories from './pages/ServiceCategories'
import SalesAgents from './pages/SalesAgents'
import ProviderServices from './pages/ProviderServices'
import ProviderProfile from './pages/ProviderProfile'
import ProviderOrders from './pages/ProviderOrders'
import ProviderStaff from './pages/ProviderStaff'
import StaffManagement from './pages/StaffManagement'
import StoreManagement from './pages/StoreManagement'
import FinancialManagement from './pages/FinancialManagement'
import AssetManagement from './pages/AssetManagement'
import TermsAndConditions from './pages/TermsAndConditions'
import BlogNews from './pages/BlogNews'
import NewsListing from './pages/NewsListing'

function App() {
  return (
    <Router
      future={{
        v7_startTransition: true,
        v7_relativeSplatPath: true,
      }}
    >
      <AuthProvider>
        <div className="min-h-screen bg-gray-50">
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route
              path="/*"
              element={
                <ProtectedRoute>
                  <Layout>
                    <Routes>
                      <Route path="/" element={<Navigate to="/dashboard" replace />} />
                      <Route path="/dashboard" element={<Dashboard />} />
                      <Route path="/users" element={<Users />} />
                      <Route path="/orders" element={<Orders />} />
                      <Route path="/providers" element={<Providers />} />
                      <Route path="/premium-providers" element={<PremiumProviders />} />
                      <Route path="/premium-providers-by-category" element={<PremiumProvidersByCategory />} />
                      <Route path="/subscription-packages" element={<SubscriptionPackages />} />
                      <Route path="/service-categories" element={<ServiceCategories />} />
                      <Route path="/items" element={<Items />} />
                      <Route path="/drivers" element={<Drivers />} />
                      <Route path="/sales-agents" element={<SalesAgents />} />
                      <Route path="/payments" element={<Payments />} />
                      <Route path="/analytics" element={<Analytics />} />
                      <Route path="/news" element={<NewsListing />} />
                      <Route path="/blog-news" element={<BlogNews />} />
                      <Route path="/bulk-messages" element={<BulkMessages />} />
                      <Route path="/settings" element={<Settings />} />
                      
                      {/* Staff, Store & Financial Management */}
                      <Route path="/staff" element={<StaffManagement />} />
                      <Route path="/stores" element={<StoreManagement />} />
                      <Route path="/financial" element={<FinancialManagement />} />
                      <Route path="/assets" element={<AssetManagement />} />
                      
                      {/* Premium Provider Exclusive Routes */}
                      <Route path="/my-services" element={<ProviderServices />} />
                      <Route path="/my-profile" element={<ProviderProfile />} />
                      <Route path="/my-staff" element={<ProviderStaff />} />
                      <Route path="/my-orders" element={<ProviderOrders />} />
                      <Route path="/my-terms" element={<TermsAndConditions />} />
                    </Routes>
                  </Layout>
                </ProtectedRoute>
              }
            />
          </Routes>
          <Toaster position="top-right" />
        </div>
      </AuthProvider>
    </Router>
  )
}

export default App