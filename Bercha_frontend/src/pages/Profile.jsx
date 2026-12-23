import React from 'react';
import { User, Phone, MapPin, LogOut, Package, Heart, Settings } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';

const Profile = () => {
  const navigate = useNavigate();
  const { state, dispatch } = useApp();
  const { user } = state;

  const handleLogout = () => {
    dispatch({ type: 'LOGOUT' });
    navigate('/login');
  };

  if (!user) {
    navigate('/login');
    return null;
  }

  const menuItems = [
    {
      icon: Package,
      title: 'My Orders',
      description: 'View order history',
      onClick: () => navigate('/orders'),
      color: 'bg-blue-500'
    },
    {
      icon: Heart,
      title: 'Favorites',
      description: 'Your favorite products',
      onClick: () => {},
      color: 'bg-red-500'
    },
    {
      icon: MapPin,
      title: 'Addresses',
      description: 'Manage delivery locations',
      onClick: () => {},
      color: 'bg-green-500'
    },
    {
      icon: Settings,
      title: 'Settings',
      description: 'App preferences',
      onClick: () => {},
      color: 'bg-purple-500'
    }
  ];

  return (
    <div className="p-4 space-y-6 pb-24">
      {/* Profile Header */}
      <div className="bg-gradient-to-br from-bercha-primary to-bercha-secondary rounded-2xl p-6 text-white shadow-xl">
        <div className="flex items-center space-x-4">
          <div className="w-20 h-20 bg-white rounded-full flex items-center justify-center">
            <User size={40} className="text-bercha-primary" />
          </div>

          <div className="flex-1">
            <h2 className="text-2xl font-bold mb-1">{user.name || 'Guest User'}</h2>
            <div className="flex items-center space-x-1 text-sm opacity-90">
              <Phone size={14} />
              <span>{user.phone || 'Not provided'}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Account Information */}
      <div>
        <h3 className="text-lg font-bold text-gray-900 mb-3">Account Info</h3>
        <div className="space-y-3">
          <div className="card">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-bercha-light rounded-lg flex items-center justify-center">
                <User size={20} className="text-bercha-primary" />
              </div>
              <div className="flex-1">
                <p className="text-xs text-gray-500">Full Name</p>
                <p className="font-semibold text-gray-900">{user.name || 'Not set'}</p>
              </div>
            </div>
          </div>

          <div className="card">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-bercha-light rounded-lg flex items-center justify-center">
                <Phone size={20} className="text-bercha-primary" />
              </div>
              <div className="flex-1">
                <p className="text-xs text-gray-500">Phone</p>
                <p className="font-semibold text-gray-900">{user.phone || 'Not set'}</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Menu Options */}
      <div>
        <h3 className="text-lg font-bold text-gray-900 mb-3">More Options</h3>
        <div className="space-y-3">
          {menuItems.map((item, index) => (
            <button
              key={index}
              onClick={item.onClick}
              className="w-full card hover:shadow-lg transition-all text-left"
            >
              <div className="flex items-center space-x-3">
                <div className={`w-10 h-10 ${item.color} bg-opacity-10 rounded-lg flex items-center justify-center`}>
                  <item.icon size={20} className="text-bercha-primary" />
                </div>
                <div className="flex-1">
                  <p className="font-semibold text-gray-900">{item.title}</p>
                  <p className="text-sm text-gray-600">{item.description}</p>
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* App Info */}
      <div className="card bg-bercha-light border-2 border-bercha-primary">
        <h3 className="font-bold text-bercha-dark mb-2">About Bercha</h3>
        <p className="text-sm text-gray-600">
          🌿 Fresh khat delivered fast to your door
        </p>
        <p className="text-xs text-gray-500 mt-2">Version 1.0.0</p>
      </div>

      {/* Logout Button */}
      <button
        onClick={handleLogout}
        className="w-full bg-red-50 hover:bg-red-100 border-2 border-red-200 text-red-600 font-bold py-4 rounded-xl transition-all flex items-center justify-center space-x-2"
      >
        <LogOut size={20} />
        <span>Logout</span>
      </button>
    </div>
  );
};

export default Profile;
