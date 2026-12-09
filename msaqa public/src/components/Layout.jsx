import React from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import { Home, UtensilsCrossed, ShoppingCart, User, Package, Bell } from 'lucide-react';
import { useApp } from '../context/AppContext';

const Layout = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { cart } = useApp();

  const cartItemsCount = cart.reduce((total, item) => total + item.quantity, 0);

  const navItems = [
    { icon: Home, label: 'Home', path: '/' },
    { icon: UtensilsCrossed, label: 'Menu', path: '/menu' },
    { icon: ShoppingCart, label: 'Cart', path: '/cart', badge: cartItemsCount },
    { icon: Package, label: 'Orders', path: '/orders' },
    { icon: User, label: 'Profile', path: '/profile' },
  ];

  const handleNavigation = (path) => {
    navigate(path);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex flex-col">
      {/* Modern Header with Glassmorphism */}
      <header className="backdrop-blur-xl bg-slate-900/80 shadow-lg border-b border-orange-500/20 sticky top-0 z-50">
        <div className="max-w-lg mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            {/* Logo */}
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-gradient-to-br from-orange-500 to-orange-600 rounded-xl flex items-center justify-center shadow-lg">
                <UtensilsCrossed className="text-white" size={22} />
              </div>
              <h1 className="text-2xl font-bold bg-gradient-to-r from-orange-400 to-orange-600 bg-clip-text text-transparent">
                Mesaqa
              </h1>
            </div>

            {/* Notification Bell */}
            <button className="relative p-2 hover:bg-slate-800/50 rounded-lg transition-colors">
              <Bell className="text-slate-300" size={22} />
              <span className="absolute top-1 right-1 w-2 h-2 bg-orange-500 rounded-full"></span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-lg mx-auto w-full pb-24">
        <Outlet />
      </main>

      {/* Modern Bottom Navigation with Floating Style */}
      <nav className="fixed bottom-4 left-4 right-4 z-50">
        <div className="max-w-lg mx-auto">
          <div className="backdrop-blur-xl bg-slate-900/90 border border-orange-500/20 rounded-2xl shadow-2xl px-4 py-3">
            <div className="flex justify-around items-center">
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = location.pathname === item.path;

                return (
                  <button
                    key={item.path}
                    onClick={() => handleNavigation(item.path)}
                    className={`relative flex flex-col items-center space-y-1 px-4 py-2 rounded-xl transition-all duration-200 ${isActive
                        ? 'bg-gradient-to-br from-orange-500 to-orange-600 text-white scale-105'
                        : 'text-slate-400 hover:text-orange-400 hover:bg-slate-800/50'
                      }`}
                  >
                    <div className="relative">
                      <Icon size={22} strokeWidth={isActive ? 2.5 : 2} />
                      {item.badge > 0 && (
                        <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center font-bold shadow-lg animate-pulse">
                          {item.badge}
                        </span>
                      )}
                    </div>
                    <span className={`text-xs font-medium ${isActive ? 'font-bold' : ''}`}>
                      {item.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </nav>
    </div>
  );
};

export default Layout; 