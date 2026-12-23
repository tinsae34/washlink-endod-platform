import React from 'react';
import { Minus, Plus, Trash2, ShoppingBag, ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { getImageUrl } from '../services/api';

const Cart = () => {
  const navigate = useNavigate();
  const { state, dispatch } = useApp();
  const { cart } = state;

  const updateQuantity = (itemId, newQuantity) => {
    if (newQuantity <= 0) {
      dispatch({ type: 'REMOVE_FROM_CART', payload: itemId });
    } else {
      dispatch({
        type: 'UPDATE_CART_QUANTITY',
        payload: { id: itemId, quantity: newQuantity }
      });
    }
  };

  const removeItem = (itemId) => {
    dispatch({ type: 'REMOVE_FROM_CART', payload: itemId });
  };

  const getTotalPrice = () => {
    return cart.reduce((total, item) => total + (item.price * item.quantity), 0);
  };

  const getTotalItems = () => {
    return cart.reduce((total, item) => total + item.quantity, 0);
  };

  if (cart.length === 0) {
    return (
      <div className="p-4 min-h-[60vh] flex flex-col items-center justify-center">
        <div className="text-center">
          <div className="w-32 h-32 bg-bercha-light rounded-full flex items-center justify-center mx-auto mb-6">
            <ShoppingBag size={64} className="text-bercha-primary" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Your cart is empty</h2>
          <p className="text-gray-600 mb-6">Add some fresh khat to get started!</p>
          <button
            onClick={() => navigate('/menu')}
            className="btn-primary"
          >
            Browse Menu
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 space-y-6 pb-32">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-gray-900">Your Cart</h2>
        <div className="text-sm text-gray-600">
          {getTotalItems()} item{getTotalItems() !== 1 ? 's' : ''}
        </div>
      </div>

      {/* Cart Items */}
      <div className="space-y-4">
        {cart.map((item) => (
          <div key={item._id || item.id} className="card">
            <div className="flex space-x-4">
              {/* Image */}
              <div className="w-24 h-24 bg-gray-100 rounded-xl overflow-hidden flex-shrink-0">
                <img
                  src={getImageUrl(item.image)}
                  alt={item.name}
                  className="w-full h-full object-cover"
                />
              </div>

              {/* Content */}
              <div className="flex-1 min-w-0">
                <h4 className="font-bold text-gray-900 mb-1">{item.name}</h4>
                <p className="text-sm text-gray-600 line-clamp-1 mb-2">
                  {item.description}
                </p>

                <div className="flex items-center justify-between">
                  <span className="text-lg font-bold text-bercha-primary">
                    {(item.price * item.quantity).toFixed(2)} ብር
                  </span>

                  <div className="flex items-center space-x-2">
                    {/* Quantity Controls */}
                    <div className="flex items-center space-x-2 bg-gray-100 rounded-lg p-1">
                      <button
                        onClick={() => updateQuantity(item._id || item.id, item.quantity - 1)}
                        className="w-8 h-8 rounded-lg bg-white hover:bg-bercha-primary hover:text-white transition-colors flex items-center justify-center"
                      >
                        <Minus size={16} />
                      </button>

                      <span className="w-8 text-center font-semibold">{item.quantity}</span>

                      <button
                        onClick={() => updateQuantity(item._id || item.id, item.quantity + 1)}
                        className="w-8 h-8 rounded-lg bg-bercha-primary hover:bg-bercha-secondary text-white transition-colors flex items-center justify-center"
                      >
                        <Plus size={16} />
                      </button>
                    </div>

                    {/* Remove Button */}
                    <button
                      onClick={() => removeItem(item._id || item.id)}
                      className="w-8 h-8 rounded-lg bg-red-100 hover:bg-red-200 text-red-600 transition-colors flex items-center justify-center"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>

                <p className="text-xs text-gray-500 mt-1">
                  {item.price} ብር each
                </p>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Summary */}
      <div className="card bg-bercha-light border-2 border-bercha-primary">
        <h3 className="font-bold text-gray-900 mb-4">Order Summary</h3>

        <div className="space-y-3">
          <div className="flex justify-between text-gray-700">
            <span>Subtotal ({getTotalItems()} items)</span>
            <span className="font-semibold">{getTotalPrice().toFixed(2)} ብር</span>
          </div>

          <div className="flex justify-between text-gray-700">
            <span>Delivery Fee</span>
            <span className="font-semibold text-bercha-primary">Free</span>
          </div>

          <div className="border-t-2 border-bercha-primary pt-3">
            <div className="flex justify-between items-center">
              <span className="text-lg font-bold text-gray-900">Total</span>
              <span className="text-2xl font-bold text-bercha-primary">
                {getTotalPrice().toFixed(2)} ብር
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Checkout Button - Fixed at bottom */}
      <div className="fixed bottom-20 left-0 right-0 p-4 bg-white border-t border-gray-200">
        <div className="max-w-lg mx-auto">
          <button
            onClick={() => navigate('/checkout')}
            className="w-full bg-bercha-primary hover:bg-bercha-secondary text-white font-bold py-4 rounded-xl transition-all flex items-center justify-center space-x-2 shadow-lg"
          >
            <span>Proceed to Checkout</span>
            <ArrowRight size={20} />
          </button>
        </div>
      </div>
    </div>
  );
};

export default Cart;
