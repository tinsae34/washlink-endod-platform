import React from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  User, 
  Phone, 
  LogOut, 
  Settings, 
  MapPin, 
  Mail,
  ShoppingBag,
  UtensilsCrossed,
  Heart,
  Bell,
  CreditCard,
  HelpCircle,
  MessageCircle,
  Star,
  ChevronRight,
  Package
} from 'lucide-react';
import { useApp } from '../context/AppContext';

const Profile = () => {
  const { user, dispatch, isFromTelegram, telegramUser } = useApp();
  const navigate = useNavigate();

  const handleLogout = () => {
    dispatch({ type: 'LOGOUT' });
    navigate('/auth');
  };

  if (!user) {
    navigate('/auth');
    return null;
  }

  const menuItems = [
    {
      icon: Package,
      title: 'My Orders',
      titleAm: 'ትዕዛዞቼ',
      description: 'Track your orders',
      path: '/orders',
      color: 'bg-blue-500'
    },
    {
      icon: Heart,
      title: 'Favorites',
      titleAm: 'ተወዳጅ',
      description: 'Your favorite dishes',
      path: '/favorites',
      color: 'bg-red-500'
    },
    {
      icon: MapPin,
      title: 'Addresses',
      titleAm: 'አድራሻዎች',
      description: 'Manage delivery locations',
      path: '/addresses',
      color: 'bg-green-500'
    },
    {
      icon: CreditCard,
      title: 'Payment Methods',
      titleAm: 'የክፍያ መንገዶች',
      description: 'Cards and wallets',
      path: '/payment',
      color: 'bg-purple-500'
    },
    {
      icon: Bell,
      title: 'Notifications',
      titleAm: 'ማስታወቂያዎች',
      description: 'Order updates',
      path: '/notifications',
      color: 'bg-yellow-500'
    },
    {
      icon: HelpCircle,
      title: 'Help & Support',
      titleAm: 'እገዛ',
      description: 'FAQ and contact',
      path: '/help',
      color: 'bg-cyan-500'
    }
  ];

  return (
    <div className="p-4 space-y-6 pb-24 bg-[#1a1a1a] min-h-screen">
      {/* Header Card with Profile */}
      <div className="bg-gradient-to-br from-mesaqa-orange to-mesaqa-dark-orange rounded-2xl p-6 shadow-lg">
        <div className="flex items-center space-x-4">
          {/* Avatar */}
          <div className="w-20 h-20 bg-white rounded-full flex items-center justify-center shadow-lg border-4 border-white/20">
            {isFromTelegram ? (
              <MessageCircle size={32} className="text-mesaqa-orange" />
            ) : (
              <User size={32} className="text-mesaqa-orange" />
            )}
          </div>

          {/* User Info */}
          <div className="flex-1">
            <h2 className="text-2xl font-bold text-white mb-1">{user.name}</h2>
            <p className="text-white/80 text-sm flex items-center space-x-1">
              <Phone size={14} />
              <span>{user.phone}</span>
            </p>
            {isFromTelegram && (
              <div className="mt-2 flex items-center space-x-2">
                <div className="bg-white/20 px-3 py-1 rounded-full flex items-center space-x-1">
                  <MessageCircle size={12} className="text-white" />
                  <span className="text-xs text-white font-medium">Telegram User</span>
                </div>
              </div>
            )}
          </div>

          {/* Settings Icon */}
          <button 
            onClick={() => navigate('/settings')}
            className="w-10 h-10 bg-white/20 hover:bg-white/30 rounded-xl flex items-center justify-center transition-all"
          >
            <Settings size={20} className="text-white" />
          </button>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-3 gap-3">
        <div className="bg-zinc-900 border-2 border-mesaqa-orange/30 rounded-xl p-4 text-center">
          <div className="w-12 h-12 bg-mesaqa-orange/10 rounded-full flex items-center justify-center mx-auto mb-2">
            <ShoppingBag className="text-mesaqa-orange" size={24} />
          </div>
          <p className="text-2xl font-bold text-white mb-1">12</p>
          <p className="text-xs text-gray-400">Orders</p>
        </div>

        <div className="bg-zinc-900 border-2 border-mesaqa-orange/30 rounded-xl p-4 text-center">
          <div className="w-12 h-12 bg-mesaqa-orange/10 rounded-full flex items-center justify-center mx-auto mb-2">
            <Star className="text-mesaqa-orange fill-mesaqa-orange" size={24} />
          </div>
          <p className="text-2xl font-bold text-white mb-1">4.8</p>
          <p className="text-xs text-gray-400">Rating</p>
        </div>

        <div className="bg-zinc-900 border-2 border-mesaqa-orange/30 rounded-xl p-4 text-center">
          <div className="w-12 h-12 bg-mesaqa-orange/10 rounded-full flex items-center justify-center mx-auto mb-2">
            <Heart className="text-mesaqa-orange fill-mesaqa-orange" size={24} />
          </div>
          <p className="text-2xl font-bold text-white mb-1">8</p>
          <p className="text-xs text-gray-400">Favorites</p>
        </div>
      </div>

      {/* Account Information */}
      <div>
        <h3 className="text-lg font-bold text-white mb-3 px-1">
          Account Info / የመለያ መረጃ
        </h3>
        <div className="space-y-2">
          <div className="bg-zinc-900 border-2 border-mesaqa-orange/20 rounded-xl p-4">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-mesaqa-orange/10 rounded-lg flex items-center justify-center">
                <User size={20} className="text-mesaqa-orange" />
              </div>
              <div className="flex-1">
                <p className="text-xs text-gray-400">Full Name / ሙሉ ስም</p>
                <p className="font-semibold text-white">{user.name}</p>
              </div>
            </div>
          </div>

          <div className="bg-zinc-900 border-2 border-mesaqa-orange/20 rounded-xl p-4">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-mesaqa-orange/10 rounded-lg flex items-center justify-center">
                <Phone size={20} className="text-mesaqa-orange" />
              </div>
              <div className="flex-1">
                <p className="text-xs text-gray-400">Phone / ስልክ</p>
                <p className="font-semibold text-white">{user.phone}</p>
              </div>
            </div>
          </div>

          {isFromTelegram && telegramUser && (
            <>
              <div className="bg-zinc-900 border-2 border-mesaqa-orange/20 rounded-xl p-4">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-mesaqa-orange/10 rounded-lg flex items-center justify-center">
                    <MessageCircle size={20} className="text-mesaqa-orange" />
                  </div>
                  <div className="flex-1">
                    <p className="text-xs text-gray-400">Telegram ID</p>
                    <p className="font-semibold text-white">{telegramUser.id}</p>
                  </div>
                </div>
              </div>

              {telegramUser.username && (
                <div className="bg-zinc-900 border-2 border-mesaqa-orange/20 rounded-xl p-4">
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 bg-mesaqa-orange/10 rounded-lg flex items-center justify-center">
                      <Mail size={20} className="text-mesaqa-orange" />
                    </div>
                    <div className="flex-1">
                      <p className="text-xs text-gray-400">Telegram Username</p>
                      <p className="font-semibold text-white">@{telegramUser.username}</p>
                    </div>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* Menu Options */}
      <div>
        <h3 className="text-lg font-bold text-white mb-3 px-1">
          More Options / ተጨማሪ አማራጮች
        </h3>
        <div className="space-y-2">
          {menuItems.map((item, index) => (
            <button
              key={index}
              onClick={() => navigate(item.path)}
              className="w-full bg-zinc-900 border-2 border-mesaqa-orange/20 hover:border-mesaqa-orange rounded-xl p-4 transition-all group"
            >
              <div className="flex items-center space-x-3">
                <div className={`w-10 h-10 ${item.color} bg-opacity-10 rounded-lg flex items-center justify-center group-hover:scale-110 transition-transform`}>
                  <item.icon size={20} className="text-mesaqa-orange" />
                </div>
                <div className="flex-1 text-left">
                  <p className="font-semibold text-white group-hover:text-mesaqa-orange transition-colors">
                    {item.title}
                  </p>
                  <p className="text-xs text-gray-400">{item.description}</p>
                </div>
                <ChevronRight size={20} className="text-gray-400 group-hover:text-mesaqa-orange transition-colors" />
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Quick Actions */}
      <div>
        <h3 className="text-lg font-bold text-white mb-3 px-1">
          Quick Actions / ፈጣን ተግባራት
        </h3>
        <div className="grid grid-cols-2 gap-3">
          <button
            onClick={() => navigate('/menu')}
            className="bg-mesaqa-orange hover:bg-mesaqa-dark-orange rounded-xl p-4 transition-all hover:scale-105 shadow-lg"
          >
            <div className="text-center">
              <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center mx-auto mb-2">
                <UtensilsCrossed size={24} className="text-mesaqa-orange" />
              </div>
              <p className="font-bold text-white text-sm">Browse Menu</p>
              <p className="text-xs text-white/80">ምግብ ይመልከቱ</p>
            </div>
          </button>

          <button
            onClick={() => navigate('/cart')}
            className="bg-zinc-900 border-2 border-mesaqa-orange hover:border-mesaqa-dark-orange rounded-xl p-4 transition-all hover:scale-105"
          >
            <div className="text-center">
              <div className="w-12 h-12 bg-mesaqa-orange/10 rounded-full flex items-center justify-center mx-auto mb-2">
                <ShoppingBag size={24} className="text-mesaqa-orange" />
              </div>
              <p className="font-bold text-white text-sm">View Cart</p>
              <p className="text-xs text-gray-400">ጋሪ ይመልከቱ</p>
            </div>
          </button>
        </div>
      </div>

      {/* Telegram Integration Info */}
      {isFromTelegram && (
        <div className="bg-gradient-to-br from-blue-500/10 to-cyan-500/10 border-2 border-blue-500/30 rounded-xl p-4">
          <div className="flex items-center space-x-2 mb-3">
            <MessageCircle className="text-blue-400" size={20} />
            <h3 className="text-sm font-bold text-blue-400">Telegram Integration</h3>
          </div>
          <div className="space-y-2 text-sm text-gray-300">
            <p className="flex items-center">
              <span className="w-5 h-5 bg-green-500/20 rounded-full flex items-center justify-center mr-2">
                <span className="text-green-400 text-xs">✓</span>
              </span>
              <span>Auto-authenticated via Telegram</span>
            </p>
            <p className="flex items-center">
              <span className="w-5 h-5 bg-green-500/20 rounded-full flex items-center justify-center mr-2">
                <span className="text-green-400 text-xs">✓</span>
              </span>
              <span>Orders synced with bot</span>
            </p>
            <p className="flex items-center">
              <span className="w-5 h-5 bg-green-500/20 rounded-full flex items-center justify-center mr-2">
                <span className="text-green-400 text-xs">✓</span>
              </span>
              <span>Secure & verified</span>
            </p>
          </div>
        </div>
      )}

      {/* App Version */}
      <div className="text-center space-y-2">
        <p className="text-xs text-gray-500">መሳቃ / Mesaqa v1.0</p>
        <p className="text-xs text-gray-600">🇪🇹 Authentic Ethiopian Cuisine</p>
      </div>

      {/* Logout Button */}
      <button
        onClick={handleLogout}
        className="w-full bg-zinc-900 border-2 border-red-500/30 hover:border-red-500 hover:bg-red-500/10 rounded-xl p-4 transition-all group"
      >
        <div className="flex items-center justify-center space-x-2">
          <LogOut size={20} className="text-red-500 group-hover:scale-110 transition-transform" />
          <span className="font-semibold text-red-500">
            {isFromTelegram ? 'Close App / ዝጋ' : 'Logout / ውጣ'}
          </span>
        </div>
      </button>
    </div>
  );
};

export default Profile;
