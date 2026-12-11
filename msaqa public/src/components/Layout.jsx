import React from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import { Home, UtensilsCrossed, ShoppingCart, User, Package } from 'lucide-react';
import { useApp } from '../context/AppContext';

const Layout = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { cart } = useApp();

  const cartItemsCount = cart.reduce((total, item) => total + item.quantity, 0);

  const navItems = [
    { icon: Home, label: 'Home', labelAm: 'ቤት', path: '/' },
    { icon: UtensilsCrossed, label: 'Menu', labelAm: 'ምግብ', path: '/menu' },
    { icon: ShoppingCart, label: 'Cart', labelAm: 'ጋሪ', path: '/cart', badge: cartItemsCount },
    { icon: Package, label: 'Orders', labelAm: 'ትዕዛዝ', path: '/orders' },
    { icon: User, label: 'Profile', labelAm: 'መገለጫ', path: '/profile' },
  ];

  const handleNavigation = (path) => {
    navigate(path);
  };

  return (
    <div className="min-h-screen bg-mesaqa-cream flex flex-col relative overflow-hidden">
      {/* Decorative circular patterns (like in flyer) */}
      <div className="fixed top-0 right-0 w-64 h-64 opacity-5 pointer-events-none">
        <div className="absolute inset-0 border-4 border-mesaqa-orange rounded-full"></div>
        <div className="absolute inset-4 border-2 border-mesaqa-orange rounded-full"></div>
        <div className="absolute inset-8 border border-mesaqa-orange rounded-full"></div>
      </div>
      
      <div className="fixed bottom-0 left-0 w-48 h-48 opacity-5 pointer-events-none">
        <div className="absolute inset-0 border-4 border-mesaqa-orange rounded-full"></div>
        <div className="absolute inset-4 border-2 border-mesaqa-orange rounded-full"></div>
      </div>

      {/* Traditional Ethiopian Header */}
      <header className="bg-white shadow-md border-b-4 border-mesaqa-orange sticky top-0 z-50">
        <div className="max-w-lg mx-auto px-4 py-4">
          <div className="flex items-center justify-center">
            {/* Traditional Logo with Circular Pattern */}
            <div className="relative">
              {/* Decorative circles (like Ethiopian designs) */}
              <div className="absolute -inset-4 border-2 border-mesaqa-orange/20 rounded-full"></div>
              <div className="absolute -inset-2 border border-mesaqa-orange/30 rounded-full"></div>
              
              {/* Logo Container */}
              <div className="relative flex items-center space-x-3 bg-white px-6 py-2">
                {/* Icon in square border */}
                <div className="w-10 h-10 border-2 border-mesaqa-orange rounded-lg flex items-center justify-center bg-mesaqa-orange/5">
                  <UtensilsCrossed className="text-mesaqa-orange" size={20} strokeWidth={2.5} />
                </div>
                
                {/* Text */}
                <div className="text-center">
                  <h1 className="text-3xl font-bold text-mesaqa-orange tracking-wide">
                    መሳቃ
                  </h1>
                  <p className="text-xs text-mesaqa-brown tracking-widest font-semibold">
                    MESAQA
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-lg mx-auto w-full pb-24">
        <Outlet />
      </main>

      {/* Traditional Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 bg-white border-t-4 border-mesaqa-orange shadow-2xl z-50">
        <div className="max-w-lg mx-auto px-2 py-3">
          <div className="flex justify-around items-center">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname === item.path;

              return (
                <button
                  key={item.path}
                  onClick={() => handleNavigation(item.path)}
                  className={`relative flex flex-col items-center space-y-1.5 px-3 py-2 rounded-xl transition-all duration-200 ${
                    isActive
                      ? 'bg-mesaqa-orange text-white scale-105 shadow-lg'
                      : 'text-mesaqa-brown hover:text-mesaqa-orange hover:bg-mesaqa-cream/50'
                  }`}
                >
                  <div className="relative">
                    <Icon size={24} strokeWidth={isActive ? 2.5 : 2} />
                    {item.badge > 0 && (
                      <span className="absolute -top-2 -right-2 bg-red-600 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center font-bold shadow-lg border-2 border-white">
                        {item.badge}
                      </span>
                    )}
                  </div>
                  <span className={`text-xs ${isActive ? 'font-bold' : 'font-medium'}`}>
                    {item.label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </nav>
    </div>
  );
};

export default Layout;
