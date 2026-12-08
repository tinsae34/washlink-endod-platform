import React from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircle, Package, Home, CreditCard } from 'lucide-react';

const OrderSuccess = () => {
  const navigate = useNavigate();

  return (
    <div className="p-4">
      <div className="text-center py-16">
        <div className="mb-6">
          <CheckCircle size={80} className="text-green-500 mx-auto mb-4" />
          <h1 className="text-3xl font-bold text-white mb-2">Payment Successful!</h1>
          <p className="text-orange-200 text-lg">
            Thank you for your order. Your payment has been confirmed!
          </p>
        </div>

        <div className="card bg-green-50 border-green-200 mb-6">
          <div className="text-center space-y-2">
            <h3 className="font-semibold text-green-800">What's Next?</h3>
            <div className="text-sm text-green-700 space-y-1">
              <p>✅ Payment confirmed via Chapa</p>
              <p>🍳 Your order is being prepared</p>
              <p>🚚 Estimated delivery: 25-30 minutes</p>
              <p>📱 You'll receive updates on order progress</p>
            </div>
          </div>
        </div>

        <div className="card bg-blue-50 border-blue-200 mb-6">
          <div className="text-center space-y-2">
            <h3 className="font-semibold text-blue-800">Secure Payment</h3>
            <div className="text-sm text-blue-700 space-y-1">
              <p>🔒 Your payment was processed securely through Chapa</p>
              <p>📧 You'll receive a payment confirmation email</p>
              <p>📱 Transaction details are available in your orders</p>
            </div>
          </div>
        </div>

        <div className="space-y-3">
          <button
            onClick={() => navigate('/orders')}
            className="w-full btn-primary flex items-center justify-center space-x-2"
          >
            <Package size={20} />
            <span>View My Orders</span>
          </button>

          <button
            onClick={() => navigate('/menu')}
            className="w-full btn-secondary flex items-center justify-center space-x-2"
          >
            <CreditCard size={20} />
            <span>Order More Food</span>
          </button>

          <button
            onClick={() => navigate('/')}
            className="w-full btn-secondary flex items-center justify-center space-x-2"
          >
            <Home size={20} />
            <span>Back to Home</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default OrderSuccess; 