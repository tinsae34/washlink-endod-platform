import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  ShoppingBag, 
  Minus, 
  Plus, 
  Trash2, 
  ArrowRight, 
  ShoppingCart, 
  Sparkles,
  Package,
  Truck,
  Clock,
  Star,
  Shield,
  Zap
} from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useNavigate } from 'react-router-dom';

const CartPage: React.FC = () => {
  const { items, total, itemCount, updateQuantity, removeItem, clearCart } = useCart();
  const navigate = useNavigate();
  const [isClearing, setIsClearing] = useState(false);

  const deliveryFee = 50.00; // Example delivery fee in ETB
  const finalTotal = total + deliveryFee;

  const handleCheckout = () => {
    navigate('/create-order');
  };

  const handleClearCart = async () => {
    setIsClearing(true);
    await new Promise(resolve => setTimeout(resolve, 300));
    clearCart();
    setIsClearing(false);
  };

  // Enhanced Empty State for Mobile
  if (itemCount === 0) {
    return (
      <div className="flex flex-col h-screen bg-gray-50">
        {/* Sticky Header for Empty Cart */}
        <header className="sticky top-0 z-40 bg-gradient-to-r from-emerald-500 to-blue-600 shadow-md px-5 py-6">
          <div className="flex items-center space-x-4">
            <ShoppingBag className="w-8 h-8 text-white" />
            <div>
              <h1 className="text-2xl font-bold text-white">My Cart</h1>
              <p className="text-white/80 text-sm">Your fresh start awaits!</p>
            </div>
          </div>
        </header>

        {/* Scrollable Content */}
        <main className="flex-1 flex flex-col items-center justify-center text-center px-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <motion.div
              className="relative w-32 h-32 mx-auto mb-6"
              animate={{ y: [0, -10, 0] }}
              transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
            >
              <div className="absolute inset-0 bg-gradient-to-br from-emerald-100 to-blue-100 rounded-full flex items-center justify-center">
                <ShoppingCart className="w-16 h-16 text-gray-400" />
              </div>
            </motion.div>
            
            <h2 className="text-2xl font-bold text-gray-800 mb-2">Your Cart is Empty</h2>
            <p className="text-gray-600 mb-8 max-w-sm mx-auto">
              Add laundry services to your cart to see them here.
            </p>

            {/* Feature Highlights */}
            <div className="grid grid-cols-2 gap-x-6 gap-y-3 text-left mb-8 max-w-xs mx-auto">
              <div className="flex items-center space-x-2 text-sm text-gray-600">
                <Truck className="w-4 h-4 text-emerald-500" />
                <span>Free Pickup</span>
              </div>
              <div className="flex items-center space-x-2 text-sm text-gray-600">
                <Clock className="w-4 h-4 text-blue-500" />
                <span>Quick Turnaround</span>
              </div>
              <div className="flex items-center space-x-2 text-sm text-gray-600">
                <Shield className="w-4 h-4 text-emerald-500" />
                <span>Quality Guarantee</span>
              </div>
              <div className="flex items-center space-x-2 text-sm text-gray-600">
                <Star className="w-4 h-4 text-blue-500" />
                <span>Premium Care</span>
              </div>
            </div>

            <motion.button
              whileTap={{ scale: 0.95 }}
              onClick={() => navigate('/')}
              className="w-full max-w-sm mx-auto bg-gradient-to-r from-emerald-500 to-blue-600 text-white px-8 py-4 rounded-full font-bold shadow-lg hover:shadow-xl transition-shadow flex items-center justify-center space-x-2"
            >
              <Sparkles className="w-5 h-5" />
              <span>Browse Services</span>
            </motion.button>
          </motion.div>
        </main>
      </div>
    );
  }

  // Main Cart View for Mobile
  return (
    <div className="h-screen flex flex-col bg-gray-50">
      {/* Sticky Header */}
      <header className="sticky top-0 z-40 bg-gradient-to-r from-emerald-500 to-blue-600 shadow-lg px-5 py-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <ShoppingBag className="w-8 h-8 text-white" />
            <div>
              <h1 className="text-2xl font-bold text-white">My Cart</h1>
              <p className="text-white/80 text-sm">Review your services</p>
            </div>
          </div>
          <div className="bg-white/20 backdrop-blur-sm px-4 py-2 rounded-full">
            <span className="text-white font-semibold text-sm">{itemCount} items</span>
          </div>
        </div>
      </header>

      {/* Scrollable Main Content -- PADDING IS INCREASED HERE */}
      <main className="flex-1 overflow-y-auto p-4 pb-56">
        <AnimatePresence>
          {items.map((item, index) => (
            <motion.div
              key={`${item.id}-${item.selectedService}`}
              layout
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, x: -50, scale: 0.95 }}
              transition={{ delay: index * 0.05, type: 'spring', stiffness: 120 }}
              className="bg-white rounded-2xl p-4 mb-4 shadow-md border border-gray-100"
            >
              <div className="flex items-center space-x-4">
                {/* Item Icon */}
                <div className="w-16 h-16 bg-gradient-to-br from-emerald-100 to-blue-100 rounded-xl flex-shrink-0 flex items-center justify-center">
                  <Package className="w-8 h-8 text-emerald-600" />
                </div>
                {/* Item Details */}
                <div className="flex-1 min-w-0">
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="text-base font-bold text-gray-800 truncate">{item.name}</h3>
                      <span className="text-xs px-2 py-0.5 bg-emerald-100 text-emerald-800 font-medium rounded-full">
                        {item.selectedService || 'Standard'}
                      </span>
                    </div>
                    <motion.button
                      whileTap={{ scale: 0.9 }}
                      onClick={() => removeItem(item.id)}
                      className="w-8 h-8 flex items-center justify-center flex-shrink-0"
                    >
                      <Trash2 className="w-5 h-5 text-gray-400 hover:text-red-500 transition-colors" />
                    </motion.button>
                  </div>
                  
                  <div className="flex items-end justify-between mt-2">
                    <div className="text-lg font-bold text-emerald-600">
                      ETB {(item.price * item.quantity).toFixed(2)}
                      <p className="text-xs text-gray-500 font-normal">ETB {item.price.toFixed(2)} each</p>
                    </div>
                    
                    {/* Quantity Controls */}
                    <div className="flex items-center space-x-1 bg-gray-100 rounded-full p-1">
                      <motion.button
                        whileTap={{ scale: 0.9 }}
                        onClick={() => updateQuantity(item.id, item.quantity - 1)}
                        className="w-8 h-8 bg-white rounded-full flex items-center justify-center shadow-sm"
                      >
                        <Minus className="w-4 h-4 text-gray-600" />
                      </motion.button>
                      <span className="w-8 text-center font-bold text-gray-900">{item.quantity}</span>
                      <motion.button
                        whileTap={{ scale: 0.9 }}
                        onClick={() => updateQuantity(item.id, item.quantity + 1)}
                        className="w-8 h-8 bg-white rounded-full flex items-center justify-center shadow-sm"
                      >
                        <Plus className="w-4 h-4 text-gray-600" />
                      </motion.button>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>

        {/* Order Summary */}
        <div className="bg-white rounded-2xl p-5 mt-6 shadow-md border border-gray-100">
          <h3 className="text-lg font-bold text-gray-800 mb-4">Order Summary</h3>
          <div className="space-y-3 text-sm">
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Subtotal ({itemCount} items)</span>
              <span className="font-semibold text-gray-800">ETB {total.toFixed(2)}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Delivery Fee</span>
              <span className="font-semibold text-gray-800">ETB {deliveryFee.toFixed(2)}</span>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="mt-6 flex items-center justify-between space-x-3">
            <motion.button
                whileTap={{ scale: 0.95 }}
                onClick={() => navigate('/')}
                className="flex-1 bg-gray-200 text-gray-700 py-3 rounded-full font-semibold transition-colors text-sm"
            >
                Continue Shopping
            </motion.button>
            <motion.button
                whileTap={{ scale: 0.95 }}
                onClick={handleClearCart}
                disabled={isClearing}
                className="flex-1 bg-red-50 text-red-600 py-3 rounded-full font-semibold border border-red-200 transition-colors disabled:opacity-50 text-sm"
            >
                {isClearing ? 'Clearing...' : 'Clear Cart'}
            </motion.button>
        </div>
      </main>

      {/* Sticky Checkout Footer */}
      <footer className="sticky bottom-0 z-40 bg-white/80 backdrop-blur-md border-t border-gray-200 p-4">
        <div className="flex items-center justify-between gap-4">
            <div>
                <span className="text-sm text-gray-600">Total</span>
                <p className="text-2xl font-bold text-gray-900">ETB {finalTotal.toFixed(2)}</p>
            </div>
            <motion.button
                whileTap={{ scale: 0.95 }}
                onClick={handleCheckout}
                className="flex-1 bg-gradient-to-r from-emerald-500 to-blue-600 text-white py-4 rounded-full font-bold shadow-lg transition-shadow flex items-center justify-center space-x-2"
            >
                <Zap className="w-5 h-5" />
                <span>Proceed to Checkout</span>
                <ArrowRight className="w-5 h-5" />
            </motion.button>
        </div>
      </footer>
    </div>
  );
};

export default CartPage;