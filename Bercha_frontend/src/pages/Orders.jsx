import React, { useEffect, useState } from 'react';
import { Package, Clock, CheckCircle, XCircle, Truck } from 'lucide-react';
import { useLocation } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { orderAPI } from '../services/api';

const Orders = () => {
  const location = useLocation();
  const { state, dispatch } = useApp();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showSuccess, setShowSuccess] = useState(location.state?.orderSuccess || false);

  useEffect(() => {
    loadOrders();
    
    if (showSuccess) {
      setTimeout(() => setShowSuccess(false), 5000);
    }
  }, []);

  const loadOrders = async () => {
    try {
      setLoading(true);
      const response = await orderAPI.getAll();
      setOrders(response.data || []);
    } catch (error) {
      console.error('Error loading orders:', error);
      dispatch({ type: 'SET_ERROR', payload: 'Failed to load orders' });
    } finally {
      setLoading(false);
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'pending':
        return <Clock className="text-yellow-500" size={20} />;
      case 'processing':
        return <Package className="text-blue-500" size={20} />;
      case 'delivered':
        return <CheckCircle className="text-green-500" size={20} />;
      case 'cancelled':
        return <XCircle className="text-red-500" size={20} />;
      default:
        return <Truck className="text-gray-500" size={20} />;
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'pending':
        return 'bg-yellow-100 text-yellow-800 border-yellow-300';
      case 'processing':
        return 'bg-blue-100 text-blue-800 border-blue-300';
      case 'delivered':
        return 'bg-green-100 text-green-800 border-green-300';
      case 'cancelled':
        return 'bg-red-100 text-red-800 border-red-300';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-300';
    }
  };

  return (
    <div className="p-4 space-y-6 pb-24">
      {/* Success Message */}
      {showSuccess && (
        <div className="bg-green-100 border-2 border-green-500 rounded-xl p-4 flex items-center space-x-3">
          <CheckCircle className="text-green-600" size={24} />
          <div>
            <h3 className="font-bold text-green-900">Order Placed Successfully!</h3>
            <p className="text-sm text-green-700">We'll notify you when your order is ready</p>
          </div>
        </div>
      )}

      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900 mb-2">My Orders</h1>
        <p className="text-gray-600">Track your khat deliveries</p>
      </div>

      {/* Orders List */}
      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-32 bg-gray-200 rounded-2xl animate-pulse"></div>
          ))}
        </div>
      ) : orders.length > 0 ? (
        <div className="space-y-4">
          {orders.map((order) => (
            <div key={order._id || order.id} className="card hover:shadow-lg transition-all">
              <div className="flex items-start justify-between mb-3">
                <div>
                  <div className="flex items-center space-x-2">
                    <Package className="text-bercha-primary" size={20} />
                    <h3 className="font-bold text-gray-900">
                      Order #{(order._id || order.id).slice(-6).toUpperCase()}
                    </h3>
                  </div>
                  <p className="text-sm text-gray-500 mt-1">
                    {new Date(order.createdAt || Date.now()).toLocaleDateString('en-US', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit'
                    })}
                  </p>
                </div>

                <div className={`flex items-center space-x-2 px-3 py-1 rounded-full border-2 ${getStatusColor(order.status)}`}>
                  {getStatusIcon(order.status)}
                  <span className="text-sm font-semibold capitalize">{order.status}</span>
                </div>
              </div>

              {/* Order Items */}
              <div className="space-y-2 mb-3">
                {order.items?.map((item, index) => (
                  <div key={index} className="flex justify-between text-sm">
                    <span className="text-gray-700">{item.name} x{item.quantity}</span>
                    <span className="font-semibold">{(item.price * item.quantity).toFixed(2)} ብር</span>
                  </div>
                ))}
              </div>

              {/* Total */}
              <div className="border-t-2 border-gray-100 pt-3 flex justify-between items-center">
                <span className="font-bold text-gray-900">Total</span>
                <span className="text-xl font-bold text-bercha-primary">
                  {order.totalAmount?.toFixed(2) || '0.00'} ብር
                </span>
              </div>

              {/* Delivery Info */}
              {order.delivery && (
                <div className="mt-3 p-3 bg-bercha-light rounded-lg">
                  <p className="text-sm text-gray-700">
                    <span className="font-semibold">Delivery to:</span> {order.delivery.address}, {order.delivery.city}
                  </p>
                </div>
              )}
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-16">
          <div className="w-32 h-32 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <Package size={64} className="text-gray-400" />
          </div>
          <h3 className="text-xl font-bold text-gray-900 mb-2">No orders yet</h3>
          <p className="text-gray-600 mb-6">Start ordering fresh khat now!</p>
        </div>
      )}
    </div>
  );
};

export default Orders;
