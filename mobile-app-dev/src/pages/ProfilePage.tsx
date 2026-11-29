import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  LogOut, User, Phone, Mail, Settings, HelpCircle, Star, Gift, 
  CreditCard, Bell, Shield, MapPin, Camera, Edit, 
  ChevronRight, Moon, Sun, Smartphone, Volume2, Vibrate, Globe
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import PullToRefresh from '../components/PullToRefresh';

const ProfilePage: React.FC = () => {
  const { user, logout } = useAuth();
  const [showSettings, setShowSettings] = useState(false);
  const [darkMode, setDarkMode] = useState(false);
  const [notifications, setNotifications] = useState(true);
  const [hapticFeedback, setHapticFeedback] = useState(true);
  const [profileStats, setProfileStats] = useState({
    totalOrders: 12,
    completed: 8,
    saved: 2400
  });

  useEffect(() => {
    // Load user preferences
    const savedDarkMode = localStorage.getItem('darkMode') === 'true';
    const savedNotifications = localStorage.getItem('notifications') !== 'false';
    const savedHaptic = localStorage.getItem('hapticFeedback') !== 'false';
    
    setDarkMode(savedDarkMode);
    setNotifications(savedNotifications);
    setHapticFeedback(savedHaptic);
  }, []);

  const handleRefresh = async () => {
    // Simulate profile data refresh
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    // Update stats (simulate API call)
    setProfileStats(prev => ({
      ...prev,
      totalOrders: prev.totalOrders + Math.floor(Math.random() * 3),
    }));
  };

  const handleLogout = async () => {
    if (window.confirm('Are you sure you want to logout?')) {
      // Haptic feedback
      if (hapticFeedback && navigator.vibrate) {
        navigator.vibrate([50, 30, 50]);
      }
      await logout();
    }
  };

  const toggleSetting = (setting: string, value: boolean) => {
    if (hapticFeedback && navigator.vibrate) {
      navigator.vibrate(20);
    }
    
    switch (setting) {
      case 'darkMode':
        setDarkMode(value);
        localStorage.setItem('darkMode', value.toString());
        break;
      case 'notifications':
        setNotifications(value);
        localStorage.setItem('notifications', value.toString());
        break;
      case 'hapticFeedback':
        setHapticFeedback(value);
        localStorage.setItem('hapticFeedback', value.toString());
        break;
    }
  };

  const handleProfileEdit = () => {
    if (hapticFeedback && navigator.vibrate) {
      navigator.vibrate(30);
    }
  };

  const quickActions = [
    {
      icon: CreditCard,
      label: 'Payment Methods',
      color: 'text-blue-600',
      bg: 'bg-blue-50',
      action: () => console.log('Payment Methods'),
    },
    {
      icon: MapPin,
      label: 'Addresses',
      color: 'text-green-600',
      bg: 'bg-green-50',
      action: () => console.log('Addresses'),
    },
    {
      icon: Bell,
      label: 'Notifications',
      color: 'text-orange-600',
      bg: 'bg-orange-50',
      action: () => setShowSettings(true),
    },
    {
      icon: Shield,
      label: 'Privacy',
      color: 'text-purple-600',
      bg: 'bg-purple-50',
      action: () => console.log('Privacy'),
    },
  ];

  const settingsGroups = [
    {
      title: 'Appearance',
      items: [
        {
          icon: darkMode ? Moon : Sun,
          label: 'Dark Mode',
          type: 'toggle',
          value: darkMode,
          action: (value: boolean) => toggleSetting('darkMode', value),
        },
        {
          icon: Globe,
          label: 'Language',
          type: 'action',
          value: 'English',
          action: () => console.log('Language'),
        },
      ]
    },
    {
      title: 'Notifications',
      items: [
        {
          icon: Bell,
          label: 'Push Notifications',
          type: 'toggle',
          value: notifications,
          action: (value: boolean) => toggleSetting('notifications', value),
        },
        {
          icon: Volume2,
          label: 'Sound',
          type: 'toggle',
          value: true,
          action: (value: boolean) => console.log('Sound', value),
        },
        {
          icon: Vibrate,
          label: 'Haptic Feedback',
          type: 'toggle',
          value: hapticFeedback,
          action: (value: boolean) => toggleSetting('hapticFeedback', value),
        },
      ]
    },
    {
      title: 'Support',
      items: [
        {
          icon: Star,
          label: 'Rate App',
          type: 'action',
          action: () => console.log('Rate App'),
        },
        {
          icon: Gift,
          label: 'Refer Friends',
          type: 'action',
          action: () => console.log('Refer Friends'),
        },
        {
          icon: HelpCircle,
          label: 'Help & Support',
          type: 'action',
          action: () => console.log('Help'),
        },
      ]
    }
  ];

  return (
    <PullToRefresh onRefresh={handleRefresh}>
      <motion.div 
        className="min-h-screen bg-gray-50"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
      >
        {/* Status Bar */}
        <div className="status-bar-spacer" />
        
        {/* Header */}
        <motion.div 
          className="bg-primary safe-top relative overflow-hidden"
          initial={{ y: -20 }}
          animate={{ y: 0 }}
        >
          <div className="absolute inset-0 bg-gradient-to-br from-green-400/20 to-blue-600/20"></div>
          <div className="container py-6">
            <div className="flex items-center justify-between">
              <motion.h1 
                className="text-white text-xl font-bold"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
              >
                Profile
              </motion.h1>
              
              <motion.button
                onClick={() => setShowSettings(!showSettings)}
                className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center backdrop-blur-sm border border-white/30 haptic-light"
                whileTap={{ scale: 0.95 }}
                aria-label="Settings"
              >
                <Settings className="w-5 h-5 text-white" />
              </motion.button>
            </div>
          </div>
        </motion.div>

        <div className="container pt-6 pb-8">
          {/* Enhanced User Info Card */}
          <motion.div 
            className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100 mb-6"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            <div className="flex items-center gap-4 mb-4">
              <div className="relative">
                <motion.div 
                  className="w-20 h-20 bg-primary rounded-full flex items-center justify-center shadow-lg"
                  whileTap={{ scale: 0.95 }}
                >
                  <span className="text-white font-bold text-2xl">
                    {user?.full_name?.charAt(0)?.toUpperCase() || 'U'}
                  </span>
                </motion.div>
                
                <motion.button
                  onClick={handleProfileEdit}
                  className="absolute -bottom-1 -right-1 w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center shadow-lg haptic-light"
                  whileTap={{ scale: 0.9 }}
                  aria-label="Edit profile picture"
                >
                  <Camera className="w-4 h-4 text-white" />
                </motion.button>
              </div>
              
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <h2 className="text-2xl font-bold text-gray-900">
                    {user?.full_name || 'User'}
                  </h2>
                  <motion.button
                    onClick={handleProfileEdit}
                    className="p-1 rounded-full hover:bg-gray-100 haptic-light"
                    whileTap={{ scale: 0.9 }}
                    aria-label="Edit profile"
                  >
                    <Edit className="w-4 h-4 text-gray-400" />
                  </motion.button>
                </div>
                <p className="text-gray-600 font-medium">
                  {user?.role === 'user' ? 'Premium Customer' : user?.role}
                </p>
              </div>
            </div>

            <div className="space-y-3">
              <motion.div 
                className="flex items-center gap-3 p-4 bg-gradient-to-r from-gray-50 to-gray-100 rounded-xl"
                whileTap={{ scale: 0.98 }}
              >
                <Phone className="w-5 h-5 text-gray-500" />
                <span className="text-gray-900 font-medium">{user?.phone || 'Add phone number'}</span>
                <ChevronRight className="w-4 h-4 text-gray-400 ml-auto" />
              </motion.div>
              
              <motion.div 
                className="flex items-center gap-3 p-4 bg-gradient-to-r from-gray-50 to-gray-100 rounded-xl"
                whileTap={{ scale: 0.98 }}
              >
                <Mail className="w-5 h-5 text-gray-500" />
                <span className="text-gray-900 font-medium">{user?.email || 'Add email address'}</span>
                <ChevronRight className="w-4 h-4 text-gray-400 ml-auto" />
              </motion.div>
            </div>
          </motion.div>

          {/* Enhanced Stats */}
          <motion.div 
            className="grid grid-cols-3 gap-4 mb-6"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            {[
              { label: 'Total Orders', value: profileStats.totalOrders, color: 'text-primary', icon: User },
              { label: 'Completed', value: profileStats.completed, color: 'text-green-600', icon: Star },
              { label: 'ETB Saved', value: `${(profileStats.saved / 1000).toFixed(1)}k`, color: 'text-yellow-600', icon: Gift }
            ].map((stat, index) => (
              <motion.div
                key={stat.label}
                className="bg-white rounded-2xl p-4 text-center shadow-lg border border-gray-100 card-interactive"
                whileTap={{ scale: 0.98 }}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.3 + index * 0.1 }}
              >
                <motion.div 
                  className={`text-3xl font-bold ${stat.color} mb-2`}
                  animate={{ scale: [1, 1.05, 1] }}
                  transition={{ duration: 2, repeat: Infinity, delay: index * 0.5 }}
                >
                  {stat.value}
                </motion.div>
                <div className="text-xs text-gray-600 font-medium">{stat.label}</div>
              </motion.div>
            ))}
          </motion.div>

          {/* Quick Actions */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="mb-6"
          >
            <h3 className="text-lg font-bold text-gray-900 mb-4">Quick Actions</h3>
            <div className="grid grid-cols-2 gap-4">
              {quickActions.map((action, index) => {
                const Icon = action.icon;
                return (
                  <motion.button
                    key={action.label}
                    onClick={action.action}
                    className={`p-4 ${action.bg} rounded-2xl shadow-sm border border-gray-100 haptic-light`}
                    whileTap={{ scale: 0.98 }}
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.5 + index * 0.1 }}
                  >
                    <Icon className={`w-6 h-6 ${action.color} mb-2`} />
                    <div className="text-sm font-semibold text-gray-900">{action.label}</div>
                  </motion.button>
                );
              })}
            </div>
          </motion.div>

          {/* App Info */}
          <motion.div 
            className="bg-white rounded-2xl p-5 shadow-lg border border-gray-100 mb-6"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
          >
            <div className="flex items-center justify-between">
              <div>
                <div className="text-sm text-gray-600 mb-1 font-semibold">WashLink Mobile</div>
                <div className="text-xs text-gray-500 font-medium">Version 1.0.0</div>
              </div>
              <Smartphone className="w-8 h-8 text-gray-400" />
            </div>
          </motion.div>

          {/* Logout Button */}
          <motion.button
            onClick={handleLogout}
            className="w-full bg-red-50 border border-red-200 text-red-600 py-5 rounded-2xl font-semibold flex items-center justify-center gap-3 hover:bg-red-100 transition-colors haptic-medium"
            whileTap={{ scale: 0.98 }}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.7 }}
          >
            <LogOut className="w-5 h-5" />
            Logout
          </motion.button>
        </div>

        {/* Settings Modal */}
        <AnimatePresence>
          {showSettings && (
            <>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 bg-black/50 z-50"
                onClick={() => setShowSettings(false)}
              />
              
              <motion.div
                initial={{ y: '100%' }}
                animate={{ y: 0 }}
                exit={{ y: '100%' }}
                className="fixed bottom-0 left-0 right-0 bg-white rounded-t-2xl z-50 max-h-[80vh] overflow-y-auto"
              >
                <div className="sticky top-0 bg-white border-b border-gray-100 p-4">
                  <div className="flex items-center justify-between">
                    <h2 className="text-xl font-bold text-gray-900">Settings</h2>
                    <motion.button
                      onClick={() => setShowSettings(false)}
                      className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center haptic-light"
                      whileTap={{ scale: 0.9 }}
                    >
                      <ChevronRight className="w-4 h-4 text-gray-600 rotate-90" />
                    </motion.button>
                  </div>
                </div>
                
                <div className="p-4 space-y-6">
                  {settingsGroups.map((group, groupIndex) => (
                    <motion.div
                      key={group.title}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: groupIndex * 0.1 }}
                    >
                      <h3 className="text-lg font-semibold text-gray-900 mb-3">{group.title}</h3>
                      <div className="bg-gray-50 rounded-2xl overflow-hidden">
                        {group.items.map((item, itemIndex) => {
                          const Icon = item.icon;
                          return (
                            <motion.div
                              key={item.label}
                              className={`flex items-center justify-between p-4 ${
                                itemIndex !== group.items.length - 1 ? 'border-b border-gray-200' : ''
                              }`}
                              whileTap={{ scale: 0.98 }}
                            >
                              <div className="flex items-center gap-3">
                                <Icon className="w-5 h-5 text-gray-500" />
                                <span className="font-medium text-gray-900">{item.label}</span>
                              </div>
                              
                              {item.type === 'toggle' ? (
                                <motion.button
                                  onClick={() => {
                                    const toggleItem = item as any;
                                    toggleItem.action?.(!toggleItem.value);
                                  }}
                                  className={`w-12 h-6 rounded-full transition-colors ${
                                    (item as any).value ? 'bg-blue-500' : 'bg-gray-300'
                                  }`}
                                  whileTap={{ scale: 0.95 }}
                                >
                                  <motion.div
                                    className="w-5 h-5 bg-white rounded-full shadow-sm"
                                    animate={{ x: (item as any).value ? 28 : 2 }}
                                    transition={{ type: 'spring', stiffness: 300, damping: 20 }}
                                  />
                                </motion.button>
                              ) : (
                                <motion.button
                                  onClick={() => (item as any).action?.()}
                                  className="flex items-center gap-2 text-gray-500"
                                  whileTap={{ scale: 0.95 }}
                                >
                                  {(item as any).value && <span className="text-sm">{(item as any).value}</span>}
                                  <ChevronRight className="w-4 h-4" />
                                </motion.button>
                              )}
                            </motion.div>
                          );
                        })}
                      </div>
                    </motion.div>
                  ))}
                </div>
                
                <div className="safe-bottom"></div>
              </motion.div>
            </>
          )}
        </AnimatePresence>
      </motion.div>
    </PullToRefresh>
  );
};

export default ProfilePage;