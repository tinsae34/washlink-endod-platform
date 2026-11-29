import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import { LanguageProvider } from './context/LanguageContext';
import BottomNavigation from './components/BottomNavigation';
import SplashScreen from './components/SplashScreen';
import NotificationSystem, { useNotifications } from './components/NotificationSystem';
import LoginPage from './pages/LoginPage';
import EnhancedHomePage from './pages/EnhancedHomePage';
import EnhancedCreateOrderPage from './pages/EnhancedCreateOrderPage';
import OrdersPage from './pages/OrdersPage';
import ProfilePage from './pages/ProfilePage';
import CartPage from './pages/CartPage';
import { useAuth } from './context/AuthContext';

import useRealTimeUpdates from './hooks/useRealTimeUpdates';

const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAuthenticated, isLoading } = useAuth();
  
  if (isLoading) {
    return <SplashScreen onComplete={() => {}} />;
  }
  
  return isAuthenticated ? <>{children}</> : <Navigate to="/login" replace />;
};

const AppContent: React.FC = () => {
  const { isAuthenticated, isLoading, user } = useAuth();
  const { 
    notifications, 
    removeNotification, 
    notifyOrderUpdate
  } = useNotifications();

  // Real-time updates integration
  useRealTimeUpdates({
    onOrderUpdate: (_orderId: string, newStatus: string) => {
      const statusMessages: Record<string, string> = {
        accepted: 'Your order has been accepted!',
        picked_up: 'Your laundry has been picked up!',
        in_progress: 'Your laundry is being processed!',
        completed: 'Your order is ready for delivery!',
        cancelled: 'Your order has been cancelled.'
      };
      
      notifyOrderUpdate(
        'Order Update',
        statusMessages[newStatus] || `Order status changed to ${newStatus}`,
        8000
      );
    },
    userId: user?.id,
    enabled: isAuthenticated
  });

  if (isLoading) {
    return <SplashScreen onComplete={() => {}} />;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      {/* Notification System */}
      <NotificationSystem 
        notifications={notifications} 
        onRemove={removeNotification} 
      />
      
      {/* Main content area */}
      <main className={`
        transition-all duration-300 ease-in-out
        ${isAuthenticated ? 'pb-32 min-h-screen' : 'pb-0 min-h-screen'}
      `}>
        <Routes>
          <Route 
            path="/login" 
            element={!isAuthenticated ? <LoginPage /> : <Navigate to="/" replace />} 
          />
          <Route
            path="/"
            element={
              <ProtectedRoute>
                <div className="page-container">
                  <EnhancedHomePage />
                </div>
              </ProtectedRoute>
            }
          />
          <Route
            path="/cart"
            element={
              <ProtectedRoute>
                <div className="page-container">
                  <CartPage />
                </div>
              </ProtectedRoute>
            }
          />
          <Route
            path="/create-order"
            element={
              <ProtectedRoute>
                <div className="page-container">
                  <EnhancedCreateOrderPage />
                </div>
              </ProtectedRoute>
            }
          />
          <Route
            path="/orders"
            element={
              <ProtectedRoute>
                <div className="page-container">
                  <OrdersPage />
                </div>
              </ProtectedRoute>
            }
          />
          <Route
            path="/profile"
            element={
              <ProtectedRoute>
                <div className="page-container">
                  <ProfilePage />
                </div>
              </ProtectedRoute>
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      
      {/* Bottom Navigation - only show when authenticated */}
      {isAuthenticated && <BottomNavigation />}
    </div>
  );
};

const App: React.FC = () => {
  return (
    <Router>
      <AuthProvider>
        <CartProvider>
          <AppContent />
        </CartProvider>
      </AuthProvider>
    </Router>
  );
};

export default App;