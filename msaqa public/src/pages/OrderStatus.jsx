import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { CheckCircle, XCircle, Clock, Home, Package, CreditCard, Loader, AlertTriangle } from 'lucide-react';
import { orderAPI } from '../services/api';

const OrderStatus = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [loading, setLoading] = useState(true);
  const [orderData, setOrderData] = useState(null);
  const [paymentStatus, setPaymentStatus] = useState(null);
  const [error, setError] = useState(null);

  // Get parameters from URL
  const orderId = searchParams.get('orderId');
  const status = searchParams.get('status');
  const errorParam = searchParams.get('error');

  useEffect(() => {
    if (errorParam) {
      setError('Payment processing failed. Please try again.');
      setLoading(false);
      return;
    }

    if (orderId) {
      fetchOrderStatus();
    } else {
      setError('No order ID provided');
      setLoading(false);
    }
  }, [orderId, errorParam]);

  const fetchOrderStatus = async () => {
    try {
      setLoading(true);

      // Get payment status from backend
      const response = await orderAPI.getPaymentStatus(orderId);
      setOrderData(response.data);
      setPaymentStatus(response.data.payment_status);

      // If payment is still pending, try to verify it
      if (response.data.payment_status === 'pending') {
        try {
          const verifyResponse = await orderAPI.verifyPayment(orderId);
          if (verifyResponse.data.payment_status !== 'pending') {
            setPaymentStatus(verifyResponse.data.payment_status);
            setOrderData(prev => ({
              ...prev,
              payment_status: verifyResponse.data.payment_status,
              order_status: verifyResponse.data.order_status
            }));
          }
        } catch (verifyError) {
          console.warn('Payment verification failed:', verifyError);
        }
      }
    } catch (err) {
      console.error('Failed to fetch order status:', err);
      setError('Failed to fetch order status');
    } finally {
      setLoading(false);
    }
  };

  const handleRetryPayment = () => {
    // Navigate back to checkout or create a new order
    navigate('/menu');
  };

  const handleViewOrders = () => {
    navigate('/orders');
  };

  const handleGoHome = () => {
    navigate('/');
  };

  const getStatusDisplay = () => {
    if (loading) {
      return {
        icon: <Loader size={60} className="animate-spin text-blue-500" />,
        title: 'Checking Payment Status...',
        message: 'Please wait while we verify your payment',
        color: 'blue'
      };
    }

    if (error) {
      return {
        icon: <AlertTriangle size={60} className="text-red-500" />,
        title: 'Payment Error',
        message: error,
        color: 'red'
      };
    }

    switch (paymentStatus) {
      case 'completed':
        return {
          icon: <CheckCircle size={60} className="text-green-500" />,
          title: 'Payment Successful!',
          message: 'Your order has been confirmed and is being prepared',
          color: 'green'
        };

      case 'failed':
        return {
          icon: <XCircle size={60} className="text-red-500" />,
          title: 'Payment Failed',
          message: 'Your payment could not be processed. Please try again.',
          color: 'red'
        };

      case 'cancelled':
        return {
          icon: <XCircle size={60} className="text-yellow-500" />,
          title: 'Payment Cancelled',
          message: 'You cancelled the payment. You can try again anytime.',
          color: 'yellow'
        };

      case 'pending':
      default:
        return {
          icon: <Clock size={60} className="text-yellow-500" />,
          title: 'Payment Pending',
          message: 'Your payment is being processed. This may take a few minutes.',
          color: 'yellow'
        };
    }
  };

  const statusDisplay = getStatusDisplay();

  return (
    <div className="p-4 space-y-6">
      {/* Status Display */}
      <div className="text-center py-8">
        <div className="mb-6">
          {statusDisplay.icon}
          <h1 className="text-2xl font-bold text-white mt-4 mb-2">
            {statusDisplay.title}
          </h1>
          <p className="text-orange-200 text-lg">
            {statusDisplay.message}
          </p>
        </div>
      </div>

      {/* Order Details */}
      {orderData && (
        <div className="card">
          <h3 className="text-lg font-semibold text-white mb-4">Order Details</h3>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span>Order ID:</span>
              <span className="font-mono text-xs">{orderData.order_id}</span>
            </div>
            <div className="flex justify-between">
              <span>Amount:</span>
              <span className="font-semibold">{orderData.total_amount} {orderData.currency}</span>
            </div>
            <div className="flex justify-between">
              <span>Payment Status:</span>
              <span className={`px-2 py-1 rounded text-xs font-medium ${paymentStatus === 'completed' ? 'bg-green-100 text-green-800' :
                paymentStatus === 'failed' ? 'bg-red-100 text-red-800' :
                  paymentStatus === 'cancelled' ? 'bg-yellow-100 text-yellow-800' :
                    'bg-gray-100 text-gray-800'
                }`}>
                {paymentStatus}
              </span>
            </div>
            {orderData.order_status && (
              <div className="flex justify-between">
                <span>Order Status:</span>
                <span className={`px-2 py-1 rounded text-xs font-medium ${orderData.order_status === 'confirmed' ? 'bg-green-100 text-green-800' :
                  orderData.order_status === 'cancelled' ? 'bg-red-100 text-red-800' :
                    'bg-blue-100 text-blue-800'
                  }`}>
                  {orderData.order_status}
                </span>
              </div>
            )}
            {orderData.tx_ref && (
              <div className="flex justify-between">
                <span>Transaction Ref:</span>
                <span className="font-mono text-xs">{orderData.tx_ref}</span>
              </div>
            )}
            {orderData.paid_at && (
              <div className="flex justify-between">
                <span>Paid At:</span>
                <span className="text-xs">{new Date(orderData.paid_at).toLocaleString()}</span>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Status-specific Information */}
      {paymentStatus === 'completed' && (
        <div className="card bg-green-50 border-green-200">
          <div className="text-center space-y-2">
            <h3 className="font-semibold text-green-800">What's Next?</h3>
            <div className="text-sm text-green-700 space-y-1">
              <p>✅ Payment received and verified</p>
              <p>👨‍🍳 Your order is being prepared</p>
              <p>🚚 Estimated delivery: 25-30 minutes</p>
              <p>📱 You'll receive updates on order progress</p>
            </div>
          </div>
        </div>
      )}

      {paymentStatus === 'pending' && (
        <div className="card bg-yellow-50 border-yellow-200">
          <div className="text-center space-y-2">
            <h3 className="font-semibold text-yellow-800">Payment Processing</h3>
            <div className="text-sm text-yellow-700 space-y-1">
              <p>⏳ Payment is being processed</p>
              <p>🔄 This page will automatically refresh</p>
              <p>⏱️ Usually takes 1-3 minutes</p>
              <p>📞 Contact support if it takes longer</p>
            </div>
          </div>
        </div>
      )}

      {(paymentStatus === 'failed' || paymentStatus === 'cancelled') && (
        <div className="card bg-red-50 border-red-200">
          <div className="text-center space-y-2">
            <h3 className="font-semibold text-red-800">Payment Issue</h3>
            <div className="text-sm text-red-700 space-y-1">
              <p>❌ Payment was not completed</p>
              <p>💳 No charges were made to your account</p>
              <p>🔄 You can try ordering again</p>
              <p>📞 Contact support if you need help</p>
            </div>
          </div>
        </div>
      )}

      {/* Action Buttons */}
      <div className="space-y-3">
        {paymentStatus === 'completed' && (
          <button
            onClick={handleViewOrders}
            className="w-full btn-primary flex items-center justify-center space-x-2"
          >
            <Package size={20} />
            <span>View My Orders</span>
          </button>
        )}

        {(paymentStatus === 'failed' || paymentStatus === 'cancelled') && (
          <button
            onClick={handleRetryPayment}
            className="w-full btn-primary flex items-center justify-center space-x-2"
          >
            <CreditCard size={20} />
            <span>Try Again</span>
          </button>
        )}

        {paymentStatus === 'pending' && (
          <button
            onClick={fetchOrderStatus}
            disabled={loading}
            className="w-full btn-primary flex items-center justify-center space-x-2"
          >
            {loading ? (
              <Loader size={20} className="animate-spin" />
            ) : (
              <CreditCard size={20} />
            )}
            <span>Refresh Status</span>
          </button>
        )}

        <button
          onClick={handleGoHome}
          className="w-full btn-secondary flex items-center justify-center space-x-2"
        >
          <Home size={20} />
          <span>Back to Home</span>
        </button>
      </div>

      {/* Auto-refresh for pending payments */}
      {paymentStatus === 'pending' && (
        <div className="text-center">
          <p className="text-xs text-orange-200">
            This page will automatically refresh every 10 seconds
          </p>
        </div>
      )}
    </div>
  );
};

export default OrderStatus;
