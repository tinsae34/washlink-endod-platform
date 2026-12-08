import React, { useEffect, useState } from 'react';
import { Package, Clock, CheckCircle, XCircle, Eye, Calendar, MapPin, CreditCard } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { orderAPI, getImageUrl } from '../services/api';

const Orders = () => {
  const { user, isFromTelegram, telegramUser } = useApp();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    loadOrders();
  }, [user]);

  const loadOrders = async () => {
    if (!user && !isFromTelegram) {
      setError('Please login to view your orders');
      setLoading(false);
      return;
    }

    setLoading(true);
    try {
      let response;

      // For Telegram users, try multiple approaches
      if (isFromTelegram) {
        if (user?._id) {
          // User is properly authenticated with MongoDB ID
          response = await orderAPI.getUserOrders(user._id);
        } else if (telegramUser?.phone_number) {
          // Try by phone number
          response = await orderAPI.getUserOrdersByPhone(telegramUser.phone_number);
        } else {
          throw new Error('Please complete registration by sharing your phone number with the Telegram bot');
        }
      } else {
        // Regular users
        if (user?._id) {
          response = await orderAPI.getUserOrders(user._id);
        } else if (user?.phone) {
          response = await orderAPI.getUserOrdersByPhone(user.phone);
        } else {
          throw new Error('Please login to view your orders');
        }
      }

      setOrders(response.data);
    } catch (error) {
      console.error('Error loading orders:', error);
      const errorMessage = error.response?.data?.message || error.message || 'Failed to load your orders';
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'pending':
        return <Clock className="text-orange-500" size={20} />;
      case 'confirmed':
        return <CheckCircle className="text-blue-500" size={20} />;
      case 'preparing':
        return <Package className="text-purple-500" size={20} />;
      case 'delivered':
        return <CheckCircle className="text-green-500" size={20} />;
      case 'cancelled':
        return <XCircle className="text-red-500" size={20} />;
      default:
        return <Clock className="text-orange-500" size={20} />;
    }
  };

  const getStatusText = (status) => {
    return status.charAt(0).toUpperCase() + status.slice(1);
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'pending':
        return 'text-orange-600 bg-orange-100';
      case 'confirmed':
        return 'text-blue-600 bg-blue-100';
      case 'preparing':
        return 'text-purple-600 bg-purple-100';
      case 'delivered':
        return 'text-green-600 bg-green-100';
      case 'cancelled':
        return 'text-red-600 bg-red-100';
      default:
        return 'text-orange-600 bg-orange-100';
    }
  };

  const calculateOrderTotal = (order) => {
    // Use the totalAmount from the order if available (new Chapa orders)
    if (order.totalAmount) {
      return order.totalAmount;
    }

    // Fallback to calculating from items (old orders)
    return order.items.reduce((total, item) => {
      const price = item.menu?.price || item.price || 0;
      return total + (price * item.quantity);
    }, 0);
  };

  const getPaymentStatusIcon = (paymentStatus) => {
    switch (paymentStatus) {
      case 'completed':
        return <CheckCircle className="text-green-500" size={16} />;
      case 'failed':
        return <XCircle className="text-red-500" size={16} />;
      case 'pending':
        return <Clock className="text-orange-500" size={16} />;
      case 'cancelled':
        return <XCircle className="text-orange-500" size={16} />;
      default:
        return <CreditCard className="text-orange-500" size={16} />;
    }
  };

  const getPaymentStatusColor = (paymentStatus) => {
    switch (paymentStatus) {
      case 'completed':
        return 'text-green-600 bg-green-100';
      case 'failed':
        return 'text-red-600 bg-red-100';
      case 'pending':
        return 'text-orange-600 bg-orange-100';
      case 'cancelled':
        return 'text-orange-600 bg-orange-100';
      default:
        return 'text-blue-600 bg-blue-100';
    }
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (loading) {
    return (
      <div className="p-4">
        <div className="flex items-center justify-center py-16">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500 mx-auto mb-4"></div>
            <p className="text-orange-200">Loading your orders...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-4">
        <div className="text-center py-16">
          <div className="text-6xl mb-4">😕</div>
          <h2 className="text-2xl font-semibold text-white mb-2">Oops!</h2>
          <p className="text-orange-200 mb-4">{error}</p>
          <button onClick={loadOrders} className="btn-primary">
            Try Again
          </button>
        </div>
      </div>
    );
  }

  if (orders.length === 0) {
    return (
      <div className="p-4">
        <div className="text-center py-16">
          <div className="text-6xl mb-4">📦</div>
          <h2 className="text-2xl font-semibold text-white mb-2">No Orders Yet</h2>
          <p className="text-orange-200 mb-6">You haven't placed any orders yet. Start exploring our delicious menu!</p>
          <button
            onClick={() => window.location.href = '/menu'}
            className="btn-primary"
          >
            Browse Menu
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-white">My Orders</h2>
          <p className="text-orange-200">{orders.length} order{orders.length !== 1 ? 's' : ''} found</p>
        </div>
        <button onClick={loadOrders} className="btn-secondary text-sm">
          Refresh
        </button>
      </div>

      {/* Orders List */}
      <div className="space-y-4">
        {orders.map((order) => (
          <div key={order._id} className="card">
            {/* Order Header */}
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center space-x-3">
                {getStatusIcon(order.status)}
                <div>
                  <h3 className="font-semibold text-white">
                    Order #{order._id.slice(-6).toUpperCase()}
                  </h3>
                  <div className="flex items-center text-sm text-orange-200">
                    <Calendar size={14} className="mr-1" />
                    {formatDate(order.createdAt)}
                  </div>
                </div>
              </div>

              <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(order.status)}`}>
                {getStatusText(order.status)}
              </span>
            </div>

            {/* Order Items */}
            <div className="space-y-3 mb-4">
              {order.items.map((item, index) => (
                <div key={index} className="flex items-center space-x-3">
                  <div className="w-12 h-12 bg-gray-200 rounded-lg overflow-hidden flex-shrink-0">
                    {item.menu?.image ? (
                      <img
                        src={getImageUrl(item.menu.image)}
                        alt={item.menu.name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-gray-400 text-sm">
                        🍽️
                      </div>
                    )}
                  </div>

                  <div className="flex-1">
                    <h4 className="font-medium text-white">
                      {item.menu?.name || 'Item not found'}
                    </h4>
                    <p className="text-sm text-orange-200">
                      Quantity: {item.quantity} × {((item.menu?.price || item.price || 0)).toFixed(2)} ETB
                    </p>
                  </div>

                  <span className="font-semibold text-orange-500">
                    {((item.menu?.price || item.price || 0) * item.quantity).toFixed(2)} ETB
                  </span>
                </div>
              ))}
            </div>

            {/* Order Details */}
            <div className="border-t border-orange-500/30 pt-4 space-y-2">
              {order.address && (
                <div className="flex items-center text-sm text-white">
                  <MapPin size={14} className="mr-2" />
                  <span>Delivery to: {order.address}</span>
                </div>
              )}

              {/* Payment Information */}
              {order.payment ? (
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <div className="flex items-center text-white">
                      {getPaymentStatusIcon(order.payment.payment_status)}
                      <span className="ml-2">Payment Status:</span>
                    </div>
                    <span className={`px-2 py-1 rounded text-xs font-medium ${getPaymentStatusColor(order.payment.payment_status)}`}>
                      {order.payment.payment_status || 'Unknown'}
                    </span>
                  </div>

                  {order.payment.payment_method && (
                    <div className="flex items-center text-sm text-white">
                      <CreditCard size={14} className="mr-2" />
                      <span>Method: {order.payment.payment_method}</span>
                    </div>
                  )}

                  {order.payment.tx_ref && (
                    <div className="flex items-center text-sm text-orange-600">
                      <span className="mr-2">Ref:</span>
                      <span className="font-mono text-xs">{order.payment.tx_ref}</span>
                    </div>
                  )}

                  {order.payment.paid_at && (
                    <div className="flex items-center text-sm text-orange-600">
                      <CheckCircle size={14} className="mr-2" />
                      <span>Paid: {formatDate(order.payment.paid_at)}</span>
                    </div>
                  )}
                </div>
              ) : order.paymentReceipt && (
                /* Legacy payment receipt display */
                <div className="flex items-center text-sm text-orange-600">
                  <CreditCard size={14} className="mr-2" />
                  <span>Payment receipt uploaded</span>
                  <button
                    onClick={() => window.open(`https://msaqa.washlinnk.com${order.paymentReceipt}`, '_blank')}
                    className="ml-2 text-orange-500 hover:text-orange-600"
                  >
                    <Eye size={14} />
                  </button>
                </div>
              )}

              {/* Delivery Notes */}
              {order.deliveryNotes && (
                <div className="flex items-start text-sm text-orange-800">
                  <span className="mr-2 mt-0.5">📝</span>
                  <span>Notes: {order.deliveryNotes}</span>
                </div>
              )}

              <div className="flex items-center justify-between pt-2">
                <span className="text-sm text-orange-200">Total Amount</span>
                <span className="text-lg font-bold text-orange-500">
                  {calculateOrderTotal(order).toFixed(2)} {order.currency || 'ETB'}
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Orders; 