import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Package, Clock, CheckCircle, XCircle, RefreshCw, Trash2, Phone, MapPin, Eye,
  CreditCard, Star, Filter, Search, ChevronDown, ChevronUp, Truck,
  AlertCircle, Info, DollarSign, Timer, Shield
} from 'lucide-react';
import { useSwipeable } from 'react-swipeable';
import type { Order } from '../services/api';
import { apiService } from '../services/api';
import PullToRefresh from '../components/PullToRefresh';
import SkeletonLoader from '../components/SkeletonLoader';

const OrdersPage: React.FC = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState<string | null>(null);
  const [showActions, setShowActions] = useState<string | null>(null);
  const [swipeDirection, setSwipeDirection] = useState<{ [key: string]: 'left' | 'right' | null }>({});
  
  // Advanced filtering and search
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [showFilters, setShowFilters] = useState(false);
  const [sortBy, setSortBy] = useState<'date' | 'amount' | 'status'>('date');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');

  useEffect(() => {
    loadOrders();
  }, []);

  const loadOrders = async (isRefresh = false) => {
    try {
      if (!isRefresh) setLoading(true);
      
      const response = await apiService.getMyOrders();
      if (response.data) {
        setOrders(response.data);
      }
    } catch (error) {
      console.error('Error loading orders:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = useCallback(async () => {
    await loadOrders(true);
  }, []);

  const handleCancelOrder = useCallback(async (orderId: string) => {
    try {
      // Simulate order cancellation API call
      console.log('Cancelling order:', orderId);
      
      // Haptic feedback
      if (navigator.vibrate) {
        navigator.vibrate([20, 10, 20]);
      }
      
      // Update local state
      setOrders(prev => prev.map(order => 
        order.id === orderId 
          ? { ...order, status: "cancelled" }
          : order
      ));
      
      setShowActions(null);
      setSwipeDirection(prev => ({ ...prev, [orderId]: null }));
      
    } catch (error) {
      console.error('Error cancelling order:', error);
    }
  }, []);

  const handleCallSupport = useCallback((phoneNumber?: string) => {
    const phone = phoneNumber || '+251911223344';
    if ('tel:' in window) {
      window.location.href = `tel:${phone}`;
    }
    
    // Haptic feedback
    if (navigator.vibrate) {
      navigator.vibrate(30);
    }
  }, []);

  const handleSwipeLeft = useCallback((orderId: string) => {
        setSwipeDirection(prev => ({ ...prev, [orderId]: 'left' }));
        setShowActions(orderId);
        
        // Haptic feedback
        if (navigator.vibrate) {
          navigator.vibrate(15);
        }
  }, []);

  const handleSwipeRight = useCallback((orderId: string) => {
        setSwipeDirection(prev => ({ ...prev, [orderId]: 'right' }));
        setShowActions(orderId);
        
        // Haptic feedback
        if (navigator.vibrate) {
          navigator.vibrate(15);
        }
  }, []);

  const handleTap = useCallback((orderId: string) => {
        if (showActions === orderId) {
          setShowActions(null);
          setSwipeDirection(prev => ({ ...prev, [orderId]: null }));
        } else {
          setSelectedOrder(selectedOrder === orderId ? null : orderId);
        }
  }, [showActions, selectedOrder]);

  // Helper functions for enhanced UI
  const getItemName = (productId: string) => {
    const itemNames: { [key: string]: string } = {
      '1': 'Wash & Fold',
      '2': 'Dry Clean', 
      '3': 'Iron & Press',
      '4': 'Express Service'
    };
    return itemNames[productId] || 'Laundry Service';
  };

  const getOrderNumber = (orderId: string) => {
    const orderIndex = orders.findIndex(order => order.id === orderId);
    return orderIndex >= 0 ? `Order #${orderIndex + 1}` : `Order #${orderId.slice(-3)}`;
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = Math.abs(now.getTime() - date.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays === 1) return 'Today';
    if (diffDays === 2) return 'Yesterday';
    if (diffDays <= 7) return `${diffDays} days ago`;
    
    return date.toLocaleDateString('en-US', { 
      month: 'short',
      day: 'numeric',
      year: date.getFullYear() !== now.getFullYear() ? 'numeric' : undefined 
    });
  };

  const getEstimatedDelivery = (createdAt: string, items: any[]) => {
    const date = new Date(createdAt);
    const hasExpress = items.some(item => item.product_id === '4');
    const hours = hasExpress ? 6 : 24;
    date.setHours(date.getHours() + hours);
    
    return date.toLocaleDateString('en-US', { 
      weekday: 'short',
      month: 'short', 
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit'
    });
  };

  // Advanced filtering and sorting
  const filteredAndSortedOrders = React.useMemo(() => {
    let filtered = orders.filter(order => {
      const matchesSearch = searchQuery === '' || 
        getOrderNumber(order.id).toLowerCase().includes(searchQuery.toLowerCase()) ||
        order.pickup_address.toLowerCase().includes(searchQuery.toLowerCase()) ||
        order.delivery_address.toLowerCase().includes(searchQuery.toLowerCase()) ||
        order.items?.some(item => getItemName(item.product_id).toLowerCase().includes(searchQuery.toLowerCase()));
      
      const matchesStatus = statusFilter === 'all' || order.status === statusFilter;
      
      return matchesSearch && matchesStatus;
    });

    // Sort orders
    filtered.sort((a, b) => {
      let comparison = 0;
      
      switch (sortBy) {
        case 'date':
          comparison = new Date(a.created_at).getTime() - new Date(b.created_at).getTime();
          break;
        case 'amount':
          comparison = a.total_amount - b.total_amount;
          break;
        case 'status':
          comparison = a.status.localeCompare(b.status);
          break;
      }
      
      return sortOrder === 'asc' ? comparison : -comparison;
    });

    return filtered;
  }, [orders, searchQuery, statusFilter, sortBy, sortOrder]);

  // OrderItem component to avoid hooks in loops
  const OrderItem = React.memo(({ order, index }: { order: Order; index: number }) => {
                  const isExpanded = selectedOrder === order.id;
                  const isShowingActions = showActions === order.id;
                  const direction = swipeDirection[order.id];
    
    const swipeHandlers = useSwipeable({
      onSwipedLeft: () => handleSwipeLeft(order.id),
      onSwipedRight: () => handleSwipeRight(order.id),
      onTap: () => handleTap(order.id),
      preventScrollOnSwipe: true,
      trackMouse: false
    });
                  
                  return (
                    <motion.div
                      key={order.id}
                      layout
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, x: direction === 'left' ? -300 : 300 }}
                      transition={{ delay: index * 0.1 }}
                      className="relative"
                    >
                      {/* Swipe Actions Background */}
                      <AnimatePresence>
                        {isShowingActions && (
                          <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="absolute inset-0 z-0"
                          >
                            {direction === 'left' && (
                              <div className="flex items-center justify-end h-full pr-4 bg-red-500 rounded-2xl">
                                <Trash2 className="w-6 h-6 text-white mr-2" />
                                <span className="text-white font-medium">Cancel</span>
                              </div>
                            )}
                            {direction === 'right' && (
                              <div className="flex items-center justify-start h-full pl-4 bg-blue-500 rounded-2xl">
                                <Eye className="w-6 h-6 text-white mr-2" />
                                <span className="text-white font-medium">View Details</span>
                              </div>
                            )}
                          </motion.div>
                        )}
                      </AnimatePresence>
                      
                      {/* Order Card */}
                      <motion.div 
                        {...swipeHandlers}
          className="bg-white/95 backdrop-blur-sm rounded-3xl p-6 shadow-xl border border-white/50 relative z-10 hover:shadow-2xl transition-all duration-300"
                        animate={{
                          x: isShowingActions ? (direction === 'left' ? -80 : 80) : 0
                        }}
                        transition={{ type: 'spring', stiffness: 300, damping: 20 }}
                        whileTap={{ scale: 0.98 }}
          whileHover={{ scale: 1.02 }}
        >
                    {/* Header with Order Number and Status */}
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center shadow-inner">
                            {getStatusIcon(order.status)}
              </div>
              <div>
                <h3 className="text-xl font-bold text-gray-900">{getOrderNumber(order.id)}</h3>
                <p className="text-sm text-gray-500 font-medium">{formatDate(order.created_at)}</p>
              </div>
                          </div>
                          
            <div className="text-right">
              <div className="flex items-center gap-2 mb-2">
                <div className="w-8 h-8 rounded-full bg-green-100 flex items-center justify-center">
                  <DollarSign className="w-4 h-4 text-green-600" />
                </div>
                <span className="text-xl font-bold text-gray-900">{order.total_amount} ETB</span>
              </div>
              <span className={`inline-flex px-3 py-1.5 rounded-xl text-xs font-bold shadow-sm ${getStatusColor(order.status)}`}>
                              {getStatusText(order.status)}
                            </span>
            </div>
          </div>

          {/* Service Summary */}
          <div className="bg-gradient-to-r from-gray-50 to-blue-50 rounded-2xl p-4 mb-6 border border-gray-100">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-xl bg-blue-100 flex items-center justify-center">
                  <Package className="w-4 h-4 text-blue-600" />
                </div>
                <span className="text-base font-semibold text-gray-800">Services</span>
              </div>
              <span className="px-2 py-1 bg-blue-100 text-blue-700 rounded-lg text-xs font-bold">
                {order.items?.length || 0} items
              </span>
            </div>
            
            <div className="flex flex-wrap gap-2">
              {order.items?.slice(0, 3).map((item, idx) => (
                <span key={idx} className="inline-flex items-center px-3 py-2 bg-white rounded-xl text-sm font-semibold text-gray-700 shadow-sm border border-white/50 backdrop-blur-sm">
                  {getItemName(item.product_id)} × {item.quantity}
                </span>
              ))}
              {(order.items?.length || 0) > 3 && (
                <span className="inline-flex items-center px-3 py-2 bg-white rounded-xl text-sm text-gray-500 shadow-sm border border-white/50 backdrop-blur-sm">
                  +{(order.items?.length || 0) - 3} more
                </span>
              )}
            </div>
          </div>
          
                    {/* Location Info */}
          <div className="space-y-4 mb-6">
            <div className="flex items-start gap-4 p-3 bg-gradient-to-r from-blue-50 to-blue-100 rounded-2xl border border-blue-200">
              <div className="w-10 h-10 bg-blue-200 rounded-2xl flex items-center justify-center flex-shrink-0 shadow-inner">
                <MapPin className="w-5 h-5 text-blue-700" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-bold text-blue-700 uppercase tracking-wide mb-2">Pickup Location</p>
                <p className="text-sm text-gray-900 font-medium leading-relaxed">{order.pickup_address}</p>
              </div>
            </div>
            
            <div className="flex items-start gap-4 p-3 bg-gradient-to-r from-green-50 to-emerald-100 rounded-2xl border border-green-200">
              <div className="w-10 h-10 bg-green-200 rounded-2xl flex items-center justify-center flex-shrink-0 shadow-inner">
                <Truck className="w-5 h-5 text-green-700" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-bold text-green-700 uppercase tracking-wide mb-2">Delivery Location</p>
                <p className="text-sm text-gray-900 font-medium leading-relaxed">{order.delivery_address}</p>
              </div>
                          </div>
                        </div>

          {/* Quick Info Bar */}
          <div className="flex items-center justify-between p-4 bg-gradient-to-r from-indigo-50 via-purple-50 to-pink-50 rounded-2xl border border-purple-100 shadow-sm">
            <div className="flex items-center gap-6">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 bg-blue-100 rounded-xl flex items-center justify-center">
                  <Timer className="w-4 h-4 text-blue-600" />
                </div>
                <div>
                  <p className="text-xs font-bold text-blue-700 uppercase tracking-wide">Estimated</p>
                  <p className="text-xs font-medium text-blue-800">
                    {getEstimatedDelivery(order.created_at, order.items || [])}
                  </p>
                </div>
              </div>
              
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 bg-purple-100 rounded-xl flex items-center justify-center">
                  <CreditCard className="w-4 h-4 text-purple-600" />
                          </div>
                <div>
                  <p className="text-xs font-bold text-purple-700 uppercase tracking-wide">Payment</p>
                  <p className="text-xs font-medium text-purple-800 capitalize">
                    {(order as any).payment_method?.replace('_', ' ') || 'Cash'}
                  </p>
                          </div>
                          </div>
                        </div>

            <motion.button
              onClick={() => setSelectedOrder(isExpanded ? null : order.id)}
              className="flex items-center gap-2 px-4 py-2 bg-white/80 backdrop-blur-sm rounded-xl text-sm font-semibold text-gray-700 hover:text-gray-900 shadow-sm border border-white/50"
              whileTap={{ scale: 0.95 }}
              whileHover={{ scale: 1.05 }}
            >
              Details
              {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            </motion.button>
          </div>
          
          {/* Expanded Details */}
                        <AnimatePresence>
                          {isExpanded && (
                            <motion.div
                              initial={{ opacity: 0, height: 0 }}
                              animate={{ opacity: 1, height: 'auto' }}
                              exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.3 }}
                className="border-t border-gray-200 pt-4 mt-4"
              >
                <div className="space-y-4">
                  {/* Detailed Service Breakdown */}
                  <div className="bg-white border border-gray-100 rounded-xl p-4">
                    <div className="flex items-center gap-2 mb-3">
                      <Package className="w-4 h-4 text-blue-600" />
                      <span className="font-semibold text-gray-900">Service Details</span>
                    </div>
                    
                              <div className="space-y-3">
                      {order.items?.map((item, idx) => (
                        <div key={idx} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                              {item.product_id === '4' ? <Star className="w-5 h-5 text-amber-600" /> : 
                               item.product_id === '2' ? <Shield className="w-5 h-5 text-purple-600" /> :
                               <Package className="w-5 h-5 text-blue-600" />}
                            </div>
                                  <div>
                              <p className="font-medium text-gray-900">{getItemName(item.product_id)}</p>
                              <p className="text-xs text-gray-500">Quantity: {item.quantity}</p>
                            </div>
                          </div>
                          <div className="text-right">
                            <p className="font-semibold text-gray-900">{item.price} ETB</p>
                            <p className="text-xs text-gray-500">per item</p>
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Order Summary */}
                    <div className="border-t border-gray-200 pt-3 mt-3">
                      <div className="flex justify-between items-center">
                        <span className="font-semibold text-gray-900">Total Amount</span>
                        <span className="text-xl font-bold text-green-600">{order.total_amount} ETB</span>
                      </div>
                                  </div>
                                </div>
                                
                  {/* Payment & Delivery Info */}
                  <div className="grid grid-cols-2 gap-3">
                    <div className="bg-gradient-to-br from-green-50 to-emerald-50 border border-green-100 rounded-xl p-3">
                      <div className="flex items-center gap-2 mb-2">
                        <CreditCard className="w-4 h-4 text-green-600" />
                        <span className="text-sm font-medium text-green-800">Payment</span>
                      </div>
                      <p className="text-sm text-green-700 capitalize">
                        {(order as any).payment_method?.replace('_', ' ') || 'Cash on Delivery'}
                      </p>
                      {(order as any).cash_on_delivery && (
                        <div className="flex items-center gap-1 mt-1">
                          <Info className="w-3 h-3 text-green-600" />
                          <span className="text-xs text-green-600">Pay when delivered</span>
                        </div>
                      )}
                    </div>

                    <div className="bg-gradient-to-br from-blue-50 to-indigo-50 border border-blue-100 rounded-xl p-3">
                      <div className="flex items-center gap-2 mb-2">
                        <Timer className="w-4 h-4 text-blue-600" />
                        <span className="text-sm font-medium text-blue-800">Delivery</span>
                      </div>
                      <p className="text-xs text-blue-700">
                        {getEstimatedDelivery(order.created_at, order.items || [])}
                      </p>
                      <div className="flex items-center gap-1 mt-1">
                        <Clock className="w-3 h-3 text-blue-600" />
                        <span className="text-xs text-blue-600">Estimated time</span>
                      </div>
                                    </div>
                  </div>
                  
                  {/* Special Notes */}
                  {order.notes && (
                    <div className="bg-amber-50 border border-amber-100 rounded-xl p-3">
                      <div className="flex items-center gap-2 mb-2">
                        <AlertCircle className="w-4 h-4 text-amber-600" />
                        <span className="text-sm font-medium text-amber-800">Special Instructions</span>
                      </div>
                      <p className="text-sm text-amber-700">{order.notes}</p>
                                  </div>
                                )}
                                
                  {/* Action Buttons */}
                  <div className="flex gap-3 pt-2">
                    <motion.button 
                      onClick={() => handleCallSupport()}
                      className="flex-1 bg-gradient-to-r from-blue-500 to-blue-600 text-white py-3 px-4 rounded-xl text-sm font-semibold flex items-center justify-center gap-2 shadow-lg shadow-blue-500/25"
                      whileTap={{ scale: 0.98 }}
                      whileHover={{ scale: 1.02 }}
                    >
                      <Phone className="w-4 h-4" />
                      Call Support
                    </motion.button>
                    
                    {order.status === 'pending' && (
                      <motion.button 
                        onClick={() => handleCancelOrder(order.id)}
                        className="flex-1 bg-gradient-to-r from-red-500 to-red-600 text-white py-3 px-4 rounded-xl text-sm font-semibold flex items-center justify-center gap-2 shadow-lg shadow-red-500/25"
                        whileTap={{ scale: 0.98 }}
                        whileHover={{ scale: 1.02 }}
                      >
                        <XCircle className="w-4 h-4" />
                        Cancel Order
                      </motion.button>
                    )}
                                </div>
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>
        </motion.div>
      </motion.div>
    );
  });

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "pending":
        return <Clock className="w-5 h-5 text-yellow-500" />;
      case "confirmed":
        return <CheckCircle className="w-5 h-5 text-blue-500" />;
      case "in_progress":
        return <RefreshCw className="w-5 h-5 text-blue-500" />;
      case "completed":
        return <CheckCircle className="w-5 h-5 text-green-500" />;
      case "cancelled":
        return <XCircle className="w-5 h-5 text-red-500" />;
      default:
        return <Package className="w-5 h-5 text-gray-500" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "pending":
        return "bg-yellow-100 text-yellow-800";
      case "confirmed":
        return "bg-blue-100 text-blue-800";
      case "in_progress":
        return "bg-blue-100 text-blue-800";
      case "completed":
        return "bg-green-100 text-green-800";
      case "cancelled":
        return "bg-red-100 text-red-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case "pending":
        return "Pending";
      case "confirmed":
        return "Confirmed";
      case "in_progress":
        return "In Progress";
      case "completed":
        return "Completed";
      case "cancelled":
        return "Cancelled";
      default:
        return "Unknown";
    }
  };

  if (loading) {
    return (
      <motion.div 
        className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50 to-indigo-50"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
      >
        <div className="px-4 py-6">
          <div className="mb-8">
            <div className="flex items-center gap-4 mb-6">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-blue-100 to-indigo-200 flex items-center justify-center animate-pulse">
                <Package className="w-6 h-6 text-blue-600" />
              </div>
              <div>
                <h1 className="text-4xl font-bold bg-gradient-to-r from-gray-900 to-blue-800 bg-clip-text text-transparent">
                  My Orders
                </h1>
                <p className="text-gray-600 mt-2 text-lg">Loading your orders...</p>
              </div>
            </div>
          </div>
          
          <div className="space-y-6">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="bg-white/90 backdrop-blur-sm rounded-3xl p-6 shadow-xl border border-white/50">
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center gap-4">
                    <SkeletonLoader className="w-12 h-12 rounded-2xl" />
                    <div>
                      <SkeletonLoader className="h-6 w-32 mb-2 rounded-xl" />
                      <SkeletonLoader className="h-4 w-20 rounded-lg" />
                    </div>
                  </div>
                  <div className="text-right">
                    <SkeletonLoader className="h-6 w-24 mb-2 rounded-xl" />
                    <SkeletonLoader className="h-5 w-16 rounded-xl" />
                  </div>
                </div>
                
                <div className="space-y-4">
                  <SkeletonLoader className="h-20 rounded-2xl" />
                  <SkeletonLoader className="h-16 rounded-2xl" />
                  <SkeletonLoader className="h-14 rounded-2xl" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </motion.div>
    );
  }

  return (
    <PullToRefresh onRefresh={handleRefresh}>
      <motion.div 
        className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50 to-indigo-50"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
      >
        <div className="px-4 py-6">
          {/* Enhanced Header */}
          <div className="mb-8">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h1 className="text-4xl font-bold bg-gradient-to-r from-gray-900 to-blue-800 bg-clip-text text-transparent">
                  My Orders
                </h1>
                <p className="text-gray-600 mt-2 text-lg">
                  {filteredAndSortedOrders.length} of {orders.length} orders
                  {searchQuery && (
                    <span className="ml-2 px-2 py-1 bg-blue-100 text-blue-700 rounded-full text-sm font-medium">
                      matching "{searchQuery}"
                    </span>
                  )}
                </p>
              </div>
              
              <motion.button
                onClick={() => loadOrders()}
                className="p-4 bg-white rounded-2xl shadow-xl border border-gray-100 hover:shadow-2xl transition-shadow"
                whileTap={{ scale: 0.95 }}
                whileHover={{ scale: 1.05 }}
                disabled={loading}
              >
                <RefreshCw className={`w-6 h-6 text-gray-700 ${loading ? 'animate-spin' : ''}`} />
              </motion.button>
            </div>

            {/* Search Bar */}
            <div className="relative mb-6">
              <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                placeholder="Search orders, services, or addresses..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-12 pr-4 py-4 bg-white/80 backdrop-blur-sm border border-gray-200 rounded-2xl focus:ring-2 focus:ring-blue-500 focus:border-transparent shadow-lg hover:shadow-xl transition-all placeholder:text-gray-400"
              />
            </div>

                        {/* Filter Bar */}
            <div className="flex items-center gap-4 mb-6">
                          <motion.button 
                onClick={() => setShowFilters(!showFilters)}
                className={`flex items-center gap-2 px-5 py-3 rounded-2xl border transition-all shadow-md ${
                  showFilters 
                    ? 'bg-gradient-to-r from-blue-50 to-blue-100 border-blue-200 text-blue-700 shadow-blue-200/50' 
                    : 'bg-white/80 backdrop-blur-sm border-gray-200 text-gray-700 hover:shadow-lg'
                }`}
                whileTap={{ scale: 0.95 }}
                whileHover={{ scale: 1.02 }}
              >
                <Filter className="w-4 h-4" />
                <span className="font-medium">Filters</span>
                {showFilters ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                          </motion.button>
                          
              {/* Quick Status Filters */}
              <div className="flex gap-2 overflow-x-auto pb-1">
                {['all', 'pending', 'in_progress', 'completed', 'cancelled'].map((status) => (
                            <motion.button 
                    key={status}
                    onClick={() => setStatusFilter(status)}
                    className={`px-4 py-2 rounded-xl text-sm font-medium whitespace-nowrap transition-all shadow-md ${
                      statusFilter === status
                        ? 'bg-gradient-to-r from-blue-500 to-blue-600 text-white shadow-blue-500/30'
                        : 'bg-white/80 backdrop-blur-sm text-gray-600 hover:bg-white hover:shadow-lg'
                    }`}
                    whileTap={{ scale: 0.95 }}
                    whileHover={{ scale: 1.05 }}
                  >
                    {status === 'all' ? 'All' : status.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}
                            </motion.button>
                ))}
              </div>
            </div>

            {/* Advanced Filters Panel */}
            <AnimatePresence>
              {showFilters && (
                <motion.div
                  initial={{ opacity: 0, height: 0, y: -20 }}
                  animate={{ opacity: 1, height: 'auto', y: 0 }}
                  exit={{ opacity: 0, height: 0, y: -20 }}
                  className="bg-white/90 backdrop-blur-sm border border-gray-200 rounded-2xl p-6 mb-6 shadow-xl"
                >
                  <div className="grid grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-3">Sort By</label>
                      <select
                        value={sortBy}
                        onChange={(e) => setSortBy(e.target.value as 'date' | 'amount' | 'status')}
                        className="w-full p-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent shadow-sm bg-white/80 backdrop-blur-sm"
                      >
                        <option value="date">Date</option>
                        <option value="amount">Amount</option>
                        <option value="status">Status</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-3">Order</label>
                      <select
                        value={sortOrder}
                        onChange={(e) => setSortOrder(e.target.value as 'asc' | 'desc')}
                        className="w-full p-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent shadow-sm bg-white/80 backdrop-blur-sm"
                      >
                        <option value="desc">Newest First</option>
                        <option value="asc">Oldest First</option>
                      </select>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {orders.length === 0 ? (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-center py-16"
            >
              <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-full w-24 h-24 flex items-center justify-center mx-auto mb-6">
                <Package className="w-12 h-12 text-blue-400" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">No orders yet</h3>
              <p className="text-gray-600 mb-6">Your order history will appear here</p>
                          <motion.button
                onClick={() => window.history.back()}
                className="bg-blue-500 text-white px-6 py-3 rounded-xl font-medium"
                whileTap={{ scale: 0.95 }}
                whileHover={{ scale: 1.05 }}
              >
                Place Your First Order
                          </motion.button>
            </motion.div>
          ) : filteredAndSortedOrders.length === 0 ? (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-center py-12"
            >
              <div className="bg-gradient-to-br from-amber-50 to-orange-50 rounded-full w-20 h-20 flex items-center justify-center mx-auto mb-4">
                <Search className="w-10 h-10 text-amber-400" />
                        </div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">No matching orders</h3>
              <p className="text-gray-600 mb-4">Try adjusting your search or filters</p>
              <motion.button
                onClick={() => {
                  setSearchQuery('');
                  setStatusFilter('all');
                }}
                className="text-blue-500 font-medium"
                whileTap={{ scale: 0.95 }}
              >
                Clear all filters
              </motion.button>
                      </motion.div>
          ) : (
            <div className="space-y-4">
                            {/* Results Summary */}
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="flex items-center justify-between p-4 bg-white/90 backdrop-blur-sm rounded-2xl border border-gray-200 shadow-lg mb-4"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-blue-100 rounded-2xl flex items-center justify-center">
                    <Package className="w-5 h-5 text-blue-600" />
                  </div>
                  <div>
                    <p className="text-lg font-bold text-gray-900">
                      {filteredAndSortedOrders.length} Orders
                    </p>
                    <p className="text-xs text-gray-500 font-medium">
                      {statusFilter !== 'all' && `${statusFilter.replace('_', ' ')} • `}
                      {sortBy} sorted
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <div className="flex items-center gap-2 px-3 py-1.5 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl">
                    <Eye className="w-4 h-4 text-blue-600" />
                    <span className="text-xs font-bold text-blue-700">Swipe for actions</span>
                  </div>
                </div>
                    </motion.div>
              
              <AnimatePresence mode="popLayout">
                {filteredAndSortedOrders.map((order, index) => (
                  <OrderItem key={order.id} order={order} index={index} />
                ))}
              </AnimatePresence>
            </div>
          )}
        </div>
      </motion.div>
    </PullToRefresh>
  );
};

export default OrdersPage;