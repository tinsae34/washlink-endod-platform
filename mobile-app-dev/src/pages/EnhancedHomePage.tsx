import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence, useAnimation } from 'framer-motion';
import { Search, Bell, Sparkles, Filter } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import type { Item } from '../services/api';
import { apiService } from '../services/api';
import ProductCard from '../components/ProductCard';
import CompactItemCard from '../components/CompactItemCard';
import Cart from '../components/Cart';
import SkeletonLoader from '../components/SkeletonLoader';
import PullToRefresh from '../components/PullToRefresh';
import MobileHeader from '../components/MobileHeader';
import ScrollingTicker from '../components/ScrollingTicker';
import BannerCarousel from '../components/BannerCarousel';

const EnhancedHomePage: React.FC = () => {
  const { user } = useAuth();
  const [items, setItems] = useState<Item[]>([]);
  const [loading, setLoading] = useState(true);
  // Removed unused refreshing state
  const [searchQuery, setSearchQuery] = useState('');
  // Removed categories for simpler UI
  const [showSearch, setShowSearch] = useState(false);
  const [sortBy, setSortBy] = useState<'name' | 'price' | 'popular'>('popular');
  const [showFilters, setShowFilters] = useState(false);
  const [viewMode, setViewMode] = useState<'compact' | 'card'>('compact');
  
  // Refs for mobile interactions
  const searchInputRef = useRef<HTMLInputElement>(null);
  // Removed unused headerControls
  const searchControls = useAnimation();

  useEffect(() => {
    loadItems();
  }, []);

  // Dynamic search effect
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      if (searchQuery) {
        loadItems(false, searchQuery);
      } else {
        loadItems();
      }
    }, 300); // Debounce search

    return () => clearTimeout(timeoutId);
  }, [searchQuery]);

  useEffect(() => {
    if (showSearch && searchInputRef.current) {
      searchInputRef.current.focus();
    }
  }, [showSearch]);

  const loadItems = async (isRefresh = false, searchTerm = '') => {
    try {
      if (!isRefresh) setLoading(true);
      
      let response;
      
      if (searchTerm.trim()) {
        // Search items dynamically
        response = await apiService.searchItems(searchTerm);
      } else {
        // Get all items
        response = await apiService.getItems();
      }
      
      if (response.data) {
        console.log('📦 Fetched items:', response.data.length, 'items');
        console.log('📋 Items data:', response.data);
        setItems(response.data);
      } else if (response.error) {
        console.error('Error loading items:', response.error);
        // Show user-friendly error handling
      }
    } catch (error) {
      console.error('Error loading items:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = useCallback(async () => {
    await loadItems(true);
  }, []);

  const handleSearchToggle = useCallback(() => {
    setShowSearch(!showSearch);
    if (!showSearch) {
      searchControls.start({
        opacity: 1,
        scale: 1,
        transition: { type: 'spring', stiffness: 300, damping: 20 }
      });
    } else {
      setSearchQuery('');
      searchControls.start({
        opacity: 0,
        scale: 0.95,
        transition: { duration: 0.2 }
      });
    }
    
    // Haptic feedback
    if (navigator.vibrate) {
      navigator.vibrate(10);
    }
  }, [showSearch, searchControls]);

  const sortItems = useCallback((items: Item[]) => {
    return [...items].sort((a, b) => {
      switch (sortBy) {
        case 'name':
          return a.name.localeCompare(b.name);
        case 'price':
          return a.price - b.price;
        case 'popular':
        default:
          return Math.random() - 0.5; // Simulate popularity sorting
      }
    });
  }, [sortBy]);

  // Removed category swipe controls

  const filteredItems = sortItems(
    items.filter(item =>
      item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.description.toLowerCase().includes(searchQuery.toLowerCase())
    )
  );

  // Removed categories

  const getCurrentTimeGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good Morning';
    if (hour < 17) return 'Good Afternoon';
    return 'Good Evening';
  };

  return (
    <div className="h-screen flex flex-col bg-gradient-to-br from-gray-50 to-emerald-50">
        {/* Status Bar */}
        <div className="status-bar-spacer" />

        {/* Cart Drawer */}
        <Cart />

      {/* Fixed Header Section */}
      <div className="flex-shrink-0">
        {/* Mobile Header */}
        <MobileHeader
          title={`${getCurrentTimeGreeting()}, ${user?.full_name || 'Guest'}! 👋`}
          subtitle="Ready for fresh, clean clothes?"
          searchOpen={showSearch}
          onToggleSearch={handleSearchToggle}
          searchValue={searchQuery}
          onSearchChange={(v) => setSearchQuery(v)}
          rightActions={(
            <>
              <motion.button
                onClick={() => setShowFilters(!showFilters)}
                className="w-10 h-10 bg-white/25 backdrop-blur-md rounded-2xl flex items-center justify-center shadow-lg border border-white/20"
                whileHover={{ scale: 1.05, y: -1 }}
                whileTap={{ scale: 0.95 }}
                aria-label="Filters"
              >
                <Filter className="w-4 h-4 text-white" />
              </motion.button>
              <motion.button
                className="relative w-10 h-10 bg-white/25 backdrop-blur-md rounded-2xl flex items-center justify-center shadow-lg border border-white/20"
                whileHover={{ scale: 1.05, y: -1 }}
                whileTap={{ scale: 0.95 }}
                aria-label="Notifications"
              >
                <Bell className="w-4 h-4 text-white" />
              </motion.button>
            </>
          )}
        />

        {/* Scrolling ticker between header and banner */}
        <ScrollingTicker
          messages={[
            'Free pickup and delivery available',
            '24/7 service in Addis Ababa',
            'Express same‑day option for urgent orders',
            'Secure payments and order tracking'
          ]}
          durationSec={16}
        />

          {/* Quick Filters */}
          <AnimatePresence>
            {showFilters && (
              <motion.div
                className="mt-4 flex items-center gap-3 overflow-x-auto pb-2"
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
              >
                <motion.button
                  onClick={() => setSortBy('popular')}
                  className={`px-4 py-2 rounded-full whitespace-nowrap text-sm font-medium transition-all ${
                    sortBy === 'popular' 
                      ? 'bg-white text-emerald-600' 
                      : 'bg-white/20 text-white'
                  }`}
                  whileTap={{ scale: 0.95 }}
                >
                  Popular
                </motion.button>
                <motion.button
                  onClick={() => setSortBy('price')}
                  className={`px-4 py-2 rounded-full whitespace-nowrap text-sm font-medium transition-all ${
                    sortBy === 'price' 
                      ? 'bg-white text-emerald-600' 
                      : 'bg-white/20 text-white'
                  }`}
                  whileTap={{ scale: 0.95 }}
                >
                  Price
                </motion.button>
                <motion.button
                  onClick={() => setSortBy('name')}
                  className={`px-4 py-2 rounded-full whitespace-nowrap text-sm font-medium transition-all ${
                    sortBy === 'name' 
                      ? 'bg-white text-emerald-600' 
                      : 'bg-white/20 text-white'
                  }`}
                  whileTap={{ scale: 0.95 }}
                >
                  Name
                </motion.button>
              </motion.div>
            )}
          </AnimatePresence>
        
        {/* Fixed banner carousel */}
        <BannerCarousel
          banners={[
            {
              title: 'Fast, reliable laundry services',
              subtitle: 'Welcome to WashLink',
              chips: ['24/7', 'Free pickup', 'Express'],
              gradient: 'bg-gradient-to-r from-emerald-500 to-blue-600',
              image: '/vite.svg'
            },
            {
              title: 'Express same-day cleaning',
              subtitle: 'Need it today?',
              chips: ['6 hours', 'Priority', 'Tracked'],
              gradient: 'bg-gradient-to-r from-indigo-500 to-purple-600',
              image: '/vite.svg'
            },
            {
              title: 'Premium care for delicates',
              subtitle: 'Handle with care',
              chips: ['Dry clean', 'Gentle cycle', 'Expert team'],
              gradient: 'bg-gradient-to-r from-pink-500 to-rose-500',
              image: '/vite.svg'
            },
            {
              title: 'Save more with bundles',
              subtitle: 'Smart savings',
              chips: ['Up to 20% off', 'Weekly plans', 'Family bundles'],
              gradient: 'bg-gradient-to-r from-amber-500 to-orange-600',
              image: '/vite.svg'
            }
          ]}
          autoPlayMs={4500}
        />
                </div>
                
      {/* Scrollable Services Section */}
      <PullToRefresh onRefresh={handleRefresh}>
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="flex-1 overflow-y-auto pb-[120px] pb-safe-bottom"
        >
      <div className="px-4 pb-8">
        <motion.div 
          className="flex items-center mb-6"
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 1.2 }}
        >
          <Sparkles className="w-5 h-5 text-purple-600 mr-2" />
          <h2 className="text-lg font-bold text-gray-900">Our Services</h2>
          <motion.div 
            className="ml-auto text-sm text-gray-500"
            animate={{ opacity: [0.5, 1, 0.5] }}
            transition={{ duration: 2, repeat: Infinity }}
          >
            {filteredItems.length} services available
          </motion.div>
          {/* View toggle */}
          <div className="ml-3">
            <button
              onClick={() => setViewMode(viewMode === 'compact' ? 'card' : 'compact')}
              className="px-3 py-2 text-xs font-semibold rounded-lg bg-gray-100 hover:bg-gray-200 text-gray-700"
            >
              {viewMode === 'compact' ? 'Full Cards' : 'Compact List'}
            </button>
          </div>
        </motion.div>

        <AnimatePresence mode="wait">
          {loading ? (
            <motion.div
              key="loading"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
            >
              {[...Array(6)].map((_, i) => (
                <SkeletonLoader key={i} />
              ))}
            </motion.div>
          ) : filteredItems.length === 0 ? (
            <motion.div
              key="empty"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              className="text-center py-16"
            >
              <motion.div 
                className="w-32 h-32 bg-gradient-to-br from-emerald-100 to-blue-100 rounded-full mx-auto mb-6 flex items-center justify-center"
                animate={{ rotate: [0, 5, -5, 0] }}
                transition={{ duration: 4, repeat: Infinity }}
              >
                <Search className="w-12 h-12 text-gray-400" />
              </motion.div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">No services found</h3>
              <p className="text-gray-500 max-w-sm mx-auto">
                Try adjusting your search or browse different categories to find what you need
              </p>
            </motion.div>
          ) : (
            <motion.div
              key={`services-${viewMode}`}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className={viewMode === 'compact' ? 'space-y-3' : 'space-y-8'}
            >
              {filteredItems.map((item, index) => (
                viewMode === 'compact' ? (
                  <CompactItemCard key={`compact-${item.id}-${index}`} item={item} index={index} />
                ) : (
                <motion.div
                    key={`card-${item.id}-${index}`}
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.15, type: 'spring', stiffness: 100 }}
                  className="w-full max-w-md mx-auto"
                >
                  <div className="bg-white/10 backdrop-blur-sm rounded-3xl p-1 mb-2">
                    <div className="text-center">
                      <span className="text-xs text-emerald-600 font-semibold bg-emerald-50 px-3 py-1 rounded-full">
                        Service #{index + 1}
                      </span>
                    </div>
                  </div>
                  <ProductCard item={item} index={index} />
                </motion.div>
                )
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
      </motion.div>
    </PullToRefresh>
    </div>
  );
};

export default EnhancedHomePage;