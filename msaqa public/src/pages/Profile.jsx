import React from 'react';
import { useNavigate } from 'react-router-dom';
import { User, Phone, LogOut, Settings } from 'lucide-react';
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

  return (
    <div className="p-4 space-y-6">
      {/* Header */}
      <div className="text-center">
        <div className="w-24 h-24 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-4">
          {isFromTelegram ? (
            <div className="text-4xl">🤖</div>
          ) : (
            <User size={40} className="text-orange-500" />
          )}
        </div>
        <h2 className="text-2xl font-bold text-white">{user.name}</h2>
        <p className="text-orange-200">
          {isFromTelegram ? 'Telegram User' : 'msaqa Customer'}
        </p>
      </div>

      {/* User Info */}
      <div className="card">
        <h3 className="text-lg font-semibold text-white mb-4">Account Information</h3>

        <div className="space-y-4">
          <div className="flex items-center space-x-3">
            <User size={20} className="text-gray-400" />
            <div>
              <p className="text-sm text-orange-200">Full Name</p>
              <p className="font-medium text-white">{user.name}</p>
            </div>
          </div>

          <div className="flex items-center space-x-3">
            <Phone size={20} className="text-gray-400" />
            <div>
              <p className="text-sm text-orange-200">Phone Number</p>
              <p className="font-medium text-white">{user.phone}</p>
            </div>
          </div>

          {/* Telegram-specific info */}
          {isFromTelegram && telegramUser && (
            <>
              <div className="flex items-center space-x-3">
                <div className="text-gray-400">🤖</div>
                <div>
                  <p className="text-sm text-orange-200">Telegram ID</p>
                  <p className="font-medium text-white">{telegramUser.id}</p>
                </div>
              </div>

              {telegramUser.username && (
                <div className="flex items-center space-x-3">
                  <div className="text-gray-400">@</div>
                  <div>
                    <p className="text-sm text-orange-200">Telegram Username</p>
                    <p className="font-medium text-white">@{telegramUser.username}</p>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* Telegram Status */}
      {isFromTelegram && (
        <div className="card bg-green-50 border-green-200">
          <h3 className="text-lg font-semibold text-green-800 mb-4">🤖 Telegram Integration</h3>
          <div className="space-y-3 text-green-700">
            <p className="flex items-center">
              <span className="mr-2">✅</span>
              <span>Automatically authenticated via Telegram</span>
            </p>
            <p className="flex items-center">
              <span className="mr-2">✅</span>
              <span>Account linked to Telegram ID: {telegramUser?.id}</span>
            </p>
            <p className="flex items-center">
              <span className="mr-2">✅</span>
              <span>Orders will be synced with Telegram bot</span>
            </p>
            <p className="flex items-center">
              <span className="mr-2">✅</span>
              <span>Secure authentication guaranteed</span>
            </p>
          </div>
        </div>
      )}

      {/* App Info */}
      <div className="card">
        <h3 className="text-lg font-semibold text-white mb-4">About msaqa</h3>
        <div className="space-y-3 text-orange-200">
          <p>🍽️ Delicious food delivered fast</p>
          <p>📱 Your favorite restaurant app</p>
          <p>🚚 Free delivery on all orders</p>
          <p>⭐ Quality food, great service</p>
          {isFromTelegram && <p>🤖 Seamless Telegram integration</p>}
        </div>
      </div>

      {/* Quick Actions */}
      <div className="space-y-3">
        <button
          onClick={() => navigate('/menu')}
          className="w-full card text-left hover:shadow-md transition-shadow"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-orange-100 rounded-lg flex items-center justify-center">
                <span className="text-xl">🍽️</span>
              </div>
              <div>
                <p className="font-medium text-white">Browse Menu</p>
                <p className="text-sm text-orange-200">Explore our delicious offerings</p>
              </div>
            </div>
          </div>
        </button>

        <button
          onClick={() => navigate('/cart')}
          className="w-full card text-left hover:shadow-md transition-shadow"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-orange-100 rounded-lg flex items-center justify-center">
                <span className="text-xl">🛒</span>
              </div>
              <div>
                <p className="font-medium text-white">View Cart</p>
                <p className="text-sm text-orange-200">Check your current orders</p>
              </div>
            </div>
          </div>
        </button>
      </div>

      {/* Logout */}
      <button
        onClick={handleLogout}
        className="w-full flex items-center justify-center space-x-2 py-3 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
      >
        <LogOut size={20} />
        <span className="font-medium">
          {isFromTelegram ? 'Close App' : 'Logout'}
        </span>
      </button>
    </div>
  );
};

export default Profile; 