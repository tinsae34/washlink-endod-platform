import React, { useMemo } from 'react';
import { 
  Sparkles, 
  ShoppingCart, 
  Zap, 
  Clock, 
  UserCircle
} from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';

const BottomNavigation: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { itemCount } = useCart();

  // Memoize navItems to prevent recreation on every render
  const navItems = useMemo(() => [
    {
      path: '/',
      icon: Sparkles,
      label: 'Discover',
      description: 'Find services'
    },
    {
      path: '/cart',
      icon: ShoppingCart,
      label: 'Cart',
      hasCount: true,
      description: 'Your items'
    },
    {
      path: '/create-order',
      icon: Zap,
      label: 'Quick Order',
      isAction: true,
      description: 'Start now'
    },
    {
      path: '/orders',
      icon: Clock,
      label: 'Activity',
      description: 'Track orders'
    },
    {
      path: '/profile',
      icon: UserCircle,
      label: 'Profile',
      description: 'Account'
    },
  ], []);

  const handleNavigation = (path: string) => {
    // Add haptic feedback simulation
    if (navigator.vibrate) {
      navigator.vibrate(50);
    }
    navigate(path);
  };

  return (
    <div 
      role="navigation"
      aria-label="Primary"
      className="fixed bottom-0 left-0 right-0 z-50 pb-safe-bottom px-4"
      style={{
        paddingBottom: 'max(env(safe-area-inset-bottom), 10px)',
        background: 'linear-gradient(180deg, rgba(255, 255, 255, 0) 0%, rgba(255, 255, 255, 0.95) 100%)',
        backdropFilter: 'blur(25px)',
        WebkitBackdropFilter: 'blur(25px)'
      }}
    >
      {/* Modern floating nav container */}
      <div className="relative max-w-md mx-auto">
        <div className="relative rounded-2xl border border-white/80 bg-white/90 shadow-[0_-8px_32px_-8px_rgba(0,0,0,0.12)] overflow-hidden">
          {/* Gradient accent line */}
          <div className="absolute top-0 left-0 right-0 h-0.5 bg-gradient-to-r from-emerald-400 via-blue-500 to-purple-500" />
          
          <div className="flex items-center justify-between px-2 py-2">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = location.pathname === item.path;
          
          if (item.isAction) {
            // Floating action button
            return (
              <button
                key={item.path}
                onClick={() => handleNavigation(item.path)}
                className="relative -mt-6 mx-1 p-3 rounded-full transition-all duration-300 group transform hover:scale-110 active:scale-95"
                style={{
                  background: isActive 
                    ? 'linear-gradient(135deg, #F59E0B 0%, #EF4444 100%)'
                    : 'linear-gradient(135deg, #10B981 0%, #3B82F6 100%)',
                  boxShadow: isActive
                    ? '0 12px 32px -8px rgba(245,158,11,0.4), 0 4px 16px rgba(239,68,68,0.3)'
                    : '0 8px 24px -6px rgba(16,185,129,0.35), 0 2px 8px rgba(59,130,246,0.25)'
                }}
                aria-label={`Navigate to ${item.label}`}
              >
                {/* Pulsing icon */}
                <div className="relative flex items-center justify-center">
                  <Icon 
                    className={`w-6 h-6 transition-all duration-300 ${
                      isActive ? 'text-white animate-pulse' : 'text-white'
                    }`}
                  />
                </div>
                
                {/* Floating label */}
                <div className="absolute -bottom-8 left-1/2 transform -translate-x-1/2 whitespace-nowrap">
                  <span className="text-[10px] font-bold text-gray-700 bg-white/90 px-2 py-1 rounded-full shadow-sm">
                    {item.label}
                  </span>
                </div>
                
                {/* Glow Effect */}
                {isActive && (
                  <div 
                    className="absolute inset-0 rounded-full bg-gradient-to-r from-amber-400 to-red-400 opacity-40 blur-lg"
                    style={{ zIndex: -1 }}
                  />
                )}
              </button>
            );
          }
          
          // Compact nav items with descriptions
          return (
            <button
              key={item.path}
              onClick={() => handleNavigation(item.path)}
              className="relative flex flex-col items-center justify-center p-2 min-w-0 flex-1 transition-all duration-300 group"
              aria-label={`Navigate to ${item.label}`}
            >
              {/* Active indicator */}
              {isActive && (
                <div 
                  className="absolute inset-0 bg-gradient-to-r from-emerald-500 to-blue-500 rounded-lg opacity-20"
                  style={{
                    animation: 'fadeIn 0.3s ease-out'
                  }}
                />
              )}
              
              {/* Icon with effects */}
              <div className="relative mb-1 group-hover:scale-110 transition-transform duration-200">
                <Icon 
                  className={`w-5 h-5 transition-all duration-300 ${
                    isActive 
                      ? 'text-emerald-600 drop-shadow-sm' 
                      : 'text-gray-500 group-hover:text-emerald-600'
                  }`}
                />
                
                {/* Cart Badge */}
                {item.hasCount && itemCount > 0 && (
                  <div 
                    className="absolute -top-1 -right-1 bg-gradient-to-r from-red-500 to-pink-500 text-white text-[10px] font-bold rounded-full w-4 h-4 flex items-center justify-center shadow-md"
                    style={{
                      animation: 'pulse 2s infinite'
                    }}
                  >
                    {itemCount > 9 ? '9+' : itemCount}
                  </div>
                )}
                
                {/* Active dot */}
                {isActive && (
                  <div className="absolute -bottom-0.5 left-1/2 transform -translate-x-1/2 w-1 h-1 bg-emerald-500 rounded-full shadow-sm" />
                )}
              </div>
              
              {/* Compact labels */}
              <div className="text-center">
                <div className={`text-[10px] font-semibold transition-all duration-300 ${
                  isActive 
                    ? 'text-emerald-600 font-semibold' 
                    : 'text-gray-600 group-hover:text-emerald-600'
                }`}>
                  {item.label}
                </div>
                <div className={`text-[8px] opacity-60 transition-all duration-300 ${
                  isActive ? 'text-emerald-500' : 'text-gray-400'
                }`}>
                  {item.description}
                </div>
              </div>
            </button>
          );
        })}
          </div>
        </div>
      </div>

      {/* Modern grabber */}
      <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-16 h-1 bg-gradient-to-r from-gray-300 to-gray-400 rounded-full opacity-60" />
    </div>
  );
};

export default BottomNavigation;