import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Package, 
  Clock, 
  Phone, 
  ChevronRight,
  Search,
  Calendar,
  Truck,
  CheckCircle,
  AlertCircle,
  Package2,
  Target,
  TrendingUp,
  Award
} from 'lucide-react';
// import { useAuth } from '../context/AuthContext';
import { apiService, OrderStatus } from '../services/api';
import type { Order } from '../services/api';
import PullToRefresh from '../components/PullToRefresh';

const EnhancedOrdersPage: React.FC = () => {
  // const { user } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  // removed unused refreshing state
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<OrderStatus | 'all'>('all');
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  useEffect(() => {
    loadOrders();
  }, []);

  const loadOrders = async () => {
    try {
      setLoading(true);
      const response = await apiService.getMyOrders();
      if (response.data) {
        setOrders(response.data);
      } else if (response.error) {
        console.error('Error loading orders:', response.error);
        // Could show toast notification here
      }
    } catch (error) {
      console.error('Error loading orders:', error);
    } finally {
      setLoading(false);
    }
  };

  // Real-time order tracking with periodic updates
  useEffect(() => {
    if (orders.length > 0) {
      const intervalId = setInterval(() => {
        // Only refresh if we have pending or active orders
        const hasActiveOrders = orders.some(order => {
          return (
            order.status === OrderStatus.PENDING ||
            order.status === OrderStatus.ACCEPTED ||
            order.status === OrderStatus.IN_PROGRESS
          );
        });
        
        if (hasActiveOrders) {
          handleRefresh();
        }
      }, 30000); // Check every 30 seconds

      return () => clearInterval(intervalId);
    }
  }, [orders]);

  // const handleCancelOrder = async (orderId: string) => {
  //   const confirmCancel = window.confirm('Are you sure you want to cancel this order?');
  //   if (!confirmCancel) return;
  //   try {
  //     const response = await apiService.cancelOrder(orderId, 'Cancelled by user');
  //     if (response.data) {
  //       setOrders(prevOrders => prevOrders.map(order => order.id === orderId ? { ...order, status: OrderStatus.CANCELLED } : order));
  //     } else {
  //       alert('Failed to cancel order: ' + response.error);
  //     }
  //   } catch (error) {
  //     console.error('Error cancelling order:', error);
  //     alert('Failed to cancel order. Please try again.');
  //   }
  // };

  const handleRefresh = async () => {
    await loadOrders();
  };

  const filteredOrders = orders.filter(order => {
    const matchesSearch = order.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         order.pickup_address.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === 'all' || order.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const getStatusColor = (status: OrderStatus) => {
    switch (status) {
      case OrderStatus.PENDING:
        return 'bg-gradient-to-r from-yellow-100 to-orange-100 text-yellow-800 border-yellow-200';
      case OrderStatus.ACCEPTED:
        return 'bg-gradient-to-r from-blue-100 to-indigo-100 text-blue-800 border-blue-200';
      case OrderStatus.IN_PROGRESS:
        return 'bg-gradient-to-r from-purple-100 to-pink-100 text-purple-800 border-purple-200';
      case OrderStatus.COMPLETED:
        return 'bg-gradient-to-r from-green-100 to-emerald-100 text-green-800 border-green-200';
      case OrderStatus.CANCELLED:
        return 'bg-gradient-to-r from-red-100 to-pink-100 text-red-800 border-red-200';
      default:
        return 'bg-gradient-to-r from-gray-100 to-slate-100 text-gray-800 border-gray-200';
    }
  };

  const getStatusIcon = (status: OrderStatus) => {
    switch (status) {
      case OrderStatus.PENDING:
        return <Clock className="w-4 h-4" />;
      case OrderStatus.ACCEPTED:
        return <CheckCircle className="w-4 h-4" />;
      case OrderStatus.IN_PROGRESS:
        return <Package className="w-4 h-4" />;
      case OrderStatus.COMPLETED:
        return <CheckCircle className="w-4 h-4" />;
      case OrderStatus.CANCELLED:
        return <AlertCircle className="w-4 h-4" />;
      default:
        return <Package2 className="w-4 h-4" />;
    }
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('en-ET', {
      style: 'currency',
      currency: 'ETB'
    }).format(price);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const statusOptions = [
    { value: 'all', label: 'All Orders', icon: '📦', count: orders.length },
    { value: OrderStatus.PENDING, label: 'Pending', icon: '⏳', count: orders.filter(o => o.status === OrderStatus.PENDING).length },
    { value: OrderStatus.ACCEPTED, label: 'Accepted', icon: '✅', count: orders.filter(o => o.status === OrderStatus.ACCEPTED).length },
    { value: OrderStatus.IN_PROGRESS, label: 'In Progress', icon: '🔄', count: orders.filter(o => o.status === OrderStatus.IN_PROGRESS).length },
    { value: OrderStatus.COMPLETED, label: 'Completed', icon: '🎉', count: orders.filter(o => o.status === OrderStatus.COMPLETED).length },
    { value: OrderStatus.CANCELLED, label: 'Cancelled', icon: '❌', count: orders.filter(o => o.status === OrderStatus.CANCELLED).length }
  ];

  // Calculate statistics
  const totalSpent = orders
    .filter(order => order.status === OrderStatus.COMPLETED)
    .reduce((sum, order) => sum + (order.subtotal ?? 0) + (order.delivery ? (order.delivery_charge ?? 0) : 0), 0);

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50 to-purple-50">
      {/* Enhanced Header */}
      <motion.div
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="bg-gradient-to-br from-blue-600 via-purple-600 to-indigo-700 safe-top relative overflow-hidden"
      >
        {/* Background decoration */}
        <div className="absolute top-0 left-0 w-full h-full">
          <div className="absolute top-10 left-10 w-20 h-20 bg-white/10 rounded-full" />
          <div className="absolute top-20 right-20 w-16 h-16 bg-white/10 rounded-full" />
          <div className="absolute bottom-10 left-20 w-24 h-24 bg-white/10 rounded-full" />
        </div>

        <div className="container py-8 relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="flex items-center justify-between mb-6"
          >
            <div>
              <h1 className="text-3xl font-bold text-white mb-2">My Orders</h1>
              <p className="text-white/90">Track your laundry orders</p>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
                <Award className="w-6 h-6 text-white" />
              </div>
              <div className="text-right">
                <div className="text-white font-bold">Premium</div>
                <div className="text-white/70 text-sm">Member</div>
              </div>
            </div>
          </motion.div>

          {/* Statistics Cards */}
          <motion.div
            className="grid grid-cols-2 gap-4 mb-6"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
          >
            <div className="bg-white/20 backdrop-blur-sm rounded-2xl p-4 border border-white/30">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center">
                  <TrendingUp className="w-5 h-5 text-white" />
                </div>
                <div>
                  <div className="text-white/70 text-sm">Total Spent</div>
                  <div className="text-white font-bold text-lg">{formatPrice(totalSpent)}</div>
                </div>
              </div>
            </div>
            <div className="bg-white/20 backdrop-blur-sm rounded-2xl p-4 border border-white/30">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center">
                  <Package className="w-5 h-5 text-white" />
                </div>
                <div>
                  <div className="text-white/70 text-sm">Total Orders</div>
                  <div className="text-white font-bold text-lg">{orders.length}</div>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Enhanced Search and Filter */}
          <motion.div
            className="space-y-4"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
          >
            {/* Search Bar */}
            <div className="relative">
              <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-white/70 w-5 h-5" />
              <input
                type="text"
                placeholder="Search orders by ID or address..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-12 pr-4 py-4 bg-white/95 backdrop-blur-sm rounded-2xl text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-white focus:bg-white border border-white/30"
              />
            </div>

            {/* Status Filter */}
            <div className="flex space-x-3 overflow-x-auto pb-2 scrollbar-hide">
              {statusOptions.map((option) => (
                <motion.button
                  key={option.value}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setStatusFilter(option.value as OrderStatus | 'all')}
                  className={`px-4 py-3 rounded-xl whitespace-nowrap font-medium transition-all flex items-center space-x-2 ${
                    statusFilter === option.value
                      ? 'bg-white text-blue-600 shadow-lg'
                      : 'bg-white/20 text-white hover:bg-white/30'
                  }`}
                >
                  <span className="text-lg">{option.icon}</span>
                  <span>{option.label}</span>
                  <span className={`px-2 py-1 rounded-full text-xs font-bold ${
                    statusFilter === option.value
                      ? 'bg-blue-100 text-blue-600'
                      : 'bg-white/20 text-white'
                  }`}>
                    {option.count}
                  </span>
                </motion.button>
              ))}
            </div>
          </motion.div>
        </div>
      </motion.div>

      {/* Orders List */}
      <PullToRefresh onRefresh={handleRefresh}>
        <div className="container py-6">
          <AnimatePresence mode="wait">
            {loading ? (
              <motion.div
                key="loading"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="space-y-4"
              >
                {[...Array(5)].map((_, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.1 }}
                    className="bg-white rounded-3xl p-6 shadow-xl border border-gray-100 animate-pulse"
                  >
                    <div className="flex justify-between items-start mb-4">
                      <div className="space-y-2">
                        <div className="h-4 bg-gray-300 rounded w-24"></div>
                        <div className="h-3 bg-gray-300 rounded w-32"></div>
                      </div>
                      <div className="h-6 bg-gray-300 rounded-full w-20"></div>
                    </div>
                    <div className="space-y-2">
                      <div className="h-3 bg-gray-300 rounded w-full"></div>
                      <div className="h-3 bg-gray-300 rounded w-3/4"></div>
                    </div>
                  </motion.div>
                ))}
              </motion.div>
            ) : filteredOrders.length === 0 ? (
              <motion.div
                key="empty"
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                className="text-center py-16"
              >
                <motion.div
                  className="w-32 h-32 bg-gradient-to-br from-blue-100 to-purple-100 rounded-full mx-auto mb-6 flex items-center justify-center relative overflow-hidden"
                  animate={{ rotate: [0, 5, -5, 0] }}
                  transition={{ duration: 4, repeat: Infinity }}
                >
                  <Package className="w-12 h-12 text-gray-400" />
                  <div className="absolute inset-0 bg-gradient-to-br from-blue-200 to-purple-200 opacity-20" />
                </motion.div>
                <h3 className="text-2xl font-bold text-gray-900 mb-2">No Orders Found</h3>
                <p className="text-gray-500 max-w-sm mx-auto mb-6">
                  {searchQuery || statusFilter !== 'all'
                    ? 'Try adjusting your search or filter criteria'
                    : 'You haven\'t placed any orders yet. Start by adding items to your cart!'}
                </p>
                {!searchQuery && statusFilter === 'all' && (
                  <motion.button
                    whileTap={{ scale: 0.98 }}
                    onClick={() => window.location.href = '/'}
                    className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-6 py-3 rounded-xl font-medium hover:from-blue-700 hover:to-purple-700 transition-all shadow-lg"
                  >
                    Start Shopping
                  </motion.button>
                )}
              </motion.div>
            ) : (
              <motion.div
                key="orders"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="space-y-4"
              >
                {filteredOrders.map((order, index) => (
                  <motion.div
                    key={order.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className="bg-white rounded-3xl shadow-xl overflow-hidden border border-gray-100 relative"
                  >
                    {/* Decorative elements */}
                    <div className="absolute top-0 right-0 w-20 h-20 bg-blue-50 rounded-full -mr-10 -mt-10" />
                    <div className="absolute bottom-0 left-0 w-16 h-16 bg-purple-50 rounded-full -ml-8 -mb-8" />
                    
                    <motion.div
                      className="p-6 cursor-pointer relative z-10"
                      whileTap={{ scale: 0.98 }}
                      onClick={() => setSelectedOrder(selectedOrder?.id === order.id ? null : order)}
                    >
                      {/* Order Header */}
                      <div className="flex justify-between items-start mb-4">
                        <div>
                          <div className="flex items-center space-x-2 mb-2">
                            <h3 className="font-bold text-xl text-gray-900">Order #{order.id.slice(-8)}</h3>
                            <motion.div
                              animate={{ rotate: selectedOrder?.id === order.id ? 90 : 0 }}
                              transition={{ duration: 0.2 }}
                            >
                              <ChevronRight className="w-5 h-5 text-gray-400" />
                            </motion.div>
                          </div>
                          <div className="flex items-center space-x-2 text-sm text-gray-500">
                            <Calendar className="w-4 h-4" />
                            <span>{formatDate(order.created_at)}</span>
                          </div>
                        </div>
                        
                        <div className={`px-4 py-2 rounded-2xl border-2 flex items-center space-x-2 ${getStatusColor(order.status)}`}>
                          {getStatusIcon(order.status)}
                          <span className="text-sm font-bold capitalize">
                            {order.status.replace('_', ' ')}
                          </span>
                        </div>
                      </div>

                      {/* Order Summary */}
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-6">
                          <div className="flex items-center space-x-2 text-gray-600">
                            <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                              <Package2 className="w-4 h-4 text-blue-600" />
                            </div>
                            <span className="text-sm font-medium">{order.items.length} items</span>
                          </div>
                          {order.delivery && (
                            <div className="flex items-center space-x-2 text-blue-600">
                              <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                                <Truck className="w-4 h-4" />
                              </div>
                              <span className="text-sm font-medium">Delivery</span>
                            </div>
                          )}
                        </div>
                        <div className="text-right">
                          <div className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                            {formatPrice((order.subtotal ?? 0) + (order.delivery ? (order.delivery_charge ?? 0) : 0))}
                          </div>
                        </div>
                      </div>
                    </motion.div>

                    {/* Order Details (Expandable) */}
                    <AnimatePresence>
                      {selectedOrder?.id === order.id && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.4, ease: "easeInOut" }}
                          className="border-t border-gray-100 overflow-hidden"
                        >
                          <div className="p-6 space-y-6 bg-gradient-to-br from-gray-50 to-blue-50">
                            {/* Items */}
                            <div>
                              <h4 className="font-bold text-gray-900 mb-4 flex items-center">
                                <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center mr-3">
                                  <Package className="w-4 h-4 text-blue-600" />
                                </div>
                                Items ({order.items.length})
                              </h4>
                              <div className="space-y-3">
                                {order.items.map((item, itemIndex) => (
                                  <motion.div
                                    key={itemIndex}
                                    initial={{ opacity: 0, x: -10 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    transition={{ delay: itemIndex * 0.1 }}
                                    className="flex justify-between items-center py-3 px-4 bg-white rounded-2xl border border-gray-100 shadow-sm"
                                  >
                                    <div>
                                      <div className="font-bold text-gray-900">Item {item.product_id}</div>
                                      <div className="text-sm text-gray-500 flex items-center space-x-2">
                                        <span>{item.service_type}</span>
                                        <span>•</span>
                                        <span>{item.quantity} items</span>
                                      </div>
                                    </div>
                                    <div className="font-bold text-gray-900">
                                      {formatPrice(item.price * item.quantity)}
                                    </div>
                                  </motion.div>
                                ))}
                              </div>
                            </div>

                            {/* Addresses */}
                            <div className="grid grid-cols-1 gap-4">
                              <div className="p-4 bg-white rounded-2xl border border-blue-100 shadow-sm">
                                <h4 className="font-bold text-gray-900 mb-3 flex items-center">
                                  <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center mr-3">
                                    <Target className="w-4 h-4 text-blue-600" />
                                  </div>
                                  Pickup Address
                                </h4>
                                <p className="text-gray-700 bg-blue-50 p-3 rounded-xl">
                                  {order.pickup_address}
                                </p>
                              </div>
                              
                              {order.delivery && (
                                <div className="p-4 bg-white rounded-2xl border border-green-100 shadow-sm">
                                  <h4 className="font-bold text-gray-900 mb-3 flex items-center">
                                    <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center mr-3">
                                      <Truck className="w-4 h-4 text-green-600" />
                                    </div>
                                    Delivery Address
                                  </h4>
                                  <p className="text-gray-700 bg-green-50 p-3 rounded-xl">
                                    {order.delivery_address}
                                  </p>
                                </div>
                              )}
                            </div>

                            {/* Order Total */}
                            <div className="p-4 bg-white rounded-2xl border border-gray-100 shadow-sm">
                              <h4 className="font-bold text-gray-900 mb-4">Order Summary</h4>
                              <div className="space-y-3">
                                <div className="flex justify-between text-sm">
                                  <span className="text-gray-600">Subtotal</span>
                                   <span className="text-gray-900 font-medium">{formatPrice(order.subtotal ?? 0)}</span>
                                </div>
                                {order.delivery && (
                                  <div className="flex justify-between text-sm">
                                    <span className="text-gray-600">Delivery Fee</span>
                                     <span className="text-gray-900 font-medium">{formatPrice(order.delivery_charge ?? 0)}</span>
                                  </div>
                                )}
                                <div className="flex justify-between text-lg font-bold pt-3 border-t-2 border-gray-200">
                                  <span className="text-gray-900">Total</span>
                                  <span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                                     {formatPrice((order.subtotal ?? 0) + (order.delivery ? (order.delivery_charge ?? 0) : 0))}
                                  </span>
                                </div>
                              </div>
                            </div>

                            {/* Action Buttons */}
                            <div className="flex space-x-3 pt-4">
                              <motion.button
                                whileTap={{ scale: 0.98 }}
                                className="flex-1 py-4 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-2xl font-bold hover:from-blue-700 hover:to-purple-700 transition-all shadow-lg"
                              >
                                <div className="flex items-center justify-center space-x-2">
                                  <Target className="w-5 h-5" />
                                  <span>Track Order</span>
                                </div>
                              </motion.button>
                              <motion.button
                                whileTap={{ scale: 0.98 }}
                                className="flex-1 py-4 border-2 border-gray-300 text-gray-700 rounded-2xl font-bold hover:bg-gray-50 transition-all"
                              >
                                <div className="flex items-center justify-center space-x-2">
                                  <Phone className="w-5 h-5" />
                                  <span>Contact Support</span>
                                </div>
                              </motion.button>
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </motion.div>
                ))}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </PullToRefresh>
    </div>
  );
};

export default EnhancedOrdersPage;