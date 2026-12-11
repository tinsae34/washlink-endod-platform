import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Minus, Plus, Trash2, ShoppingBag, AlertCircle, UtensilsCrossed } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { getImageUrl } from '../services/api';
import Button from '../components/Button';

const Cart = () => {
  const { cart, dispatch } = useApp();
  const navigate = useNavigate();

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

  const handleCheckout = () => {
    navigate('/checkout');
  };

  if (cart.length === 0) {
    return (
      <div className="p-4 min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="w-24 h-24 bg-mesaqa-cream rounded-full flex items-center justify-center mx-auto mb-6 border-4 border-mesaqa-orange/20">
            <ShoppingBag className="text-mesaqa-orange" size={48} />
          </div>
          <h2 className="text-3xl font-bold text-mesaqa-brown mb-2">
            Cart is Empty
          </h2>
          <p className="text-xl text-mesaqa-brown/60 mb-1">ጋሪው ባዶ ነው</p>
          <p className="text-mesaqa-brown/60 mb-8">
            Add some delicious Ethiopian dishes to get started!
          </p>
          <Button
            onClick={() => navigate('/menu')}
            variant="primary"
            size="lg"
          >
            Browse Menu / ምግብ ይመልከቱ
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 space-y-6 pb-32 bg-[#1a1a1a] min-h-screen">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold text-white">Your Cart</h2>
          <p className="text-xl text-gray-400">የእርስዎ ጋሪ</p>
        </div>
        <div className="bg-mesaqa-orange text-white px-4 py-2 rounded-xl font-bold text-sm shadow-lg shadow-mesaqa-orange/50">
          {getTotalItems()} item{getTotalItems() !== 1 ? 's' : ''}
        </div>
      </div>

      {/* Cart Items */}
      <div className="space-y-4">
        {cart.map((item) => (
          <div key={item._id} className="card group">
            <div className="flex space-x-4">
              {/* Image - Circular Ethiopian Style */}
              <div className="flex-shrink-0">
                <div className="food-circle w-20 h-20 bg-mesaqa-cream group-hover:scale-105 transition-transform">
                  {item.image ? (
                    <img
                      src={getImageUrl(item.image)}
                      alt={item.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-mesaqa-orange/10">
                      <UtensilsCrossed className="text-mesaqa-orange" size={24} />
                    </div>
                  )}
                </div>
              </div>

              {/* Content */}
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <h4 className="font-bold text-mesaqa-brown text-lg group-hover:text-mesaqa-orange transition-colors">
                      {item.name}
                    </h4>
                    {item.nameEn && (
                      <p className="text-sm text-mesaqa-brown/60">{item.nameEn}</p>
                    )}
                  </div>

                  {/* Remove Button */}
                  <button
                    onClick={() => removeItem(item._id)}
                    className="w-9 h-9 rounded-xl bg-red-50 hover:bg-red-100 text-red-600 flex items-center justify-center transition-all border-2 border-red-200"
                    title="Remove / አስወግድ"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>

                <p className="text-sm text-mesaqa-brown/60 line-clamp-1 mb-3">
                  {item.descriptionAm || item.description}
                </p>

                <div className="flex items-center justify-between">
                  <div>
                    <span className="text-2xl font-bold text-mesaqa-orange">
                      {(item.price * item.quantity).toFixed(2)}
                    </span>
                    <span className="text-mesaqa-brown/60 text-sm ml-1">ብር</span>
                  </div>

                  {/* Quantity Controls */}
                  <div className="flex items-center space-x-3 bg-mesaqa-cream rounded-xl p-1 border-2 border-mesaqa-orange/20">
                    <button
                      onClick={() => updateQuantity(item._id, item.quantity - 1)}
                      className="w-8 h-8 rounded-lg bg-white hover:bg-mesaqa-orange hover:text-white text-mesaqa-orange flex items-center justify-center transition-all font-bold border-2 border-mesaqa-orange/20"
                    >
                      <Minus size={16} />
                    </button>

                    <span className="w-10 text-center font-bold text-mesaqa-brown text-lg">
                      {item.quantity}
                    </span>

                    <button
                      onClick={() => updateQuantity(item._id, item.quantity + 1)}
                      className="w-8 h-8 rounded-lg bg-mesaqa-orange hover:bg-mesaqa-dark-orange text-white flex items-center justify-center transition-all font-bold"
                    >
                      <Plus size={16} />
                    </button>
                  </div>
                </div>

                {/* Price per unit */}
                <div className="mt-2 text-xs text-mesaqa-brown/50">
                  {item.price.toFixed(2)} ብር each / እያንዳንዱ
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Order Summary - Ethiopian Style */}
      <div className="card border-2 border-mesaqa-orange bg-gradient-to-br from-mesaqa-cream to-white">
        <h3 className="text-xl font-bold text-mesaqa-brown mb-4 flex items-center">
          <ShoppingBag className="mr-2 text-mesaqa-orange" size={24} />
          Order Summary / የትዕዛዝ ማጠቃለያ
        </h3>

        <div className="space-y-3">
          <div className="flex justify-between text-mesaqa-brown">
            <span>Subtotal ({getTotalItems()} items) / ድምር</span>
            <span className="font-semibold">{getTotalPrice().toFixed(2)} ብር</span>
          </div>

          <div className="flex justify-between text-mesaqa-brown">
            <span>Delivery Fee / መላኪያ</span>
            <span className="font-semibold text-mesaqa-orange">Starting from 50 ብር</span>
          </div>

          <div className="border-t-2 border-mesaqa-orange/30 pt-3 mt-3">
            <div className="flex justify-between items-center">
              <span className="text-lg font-bold text-mesaqa-brown">
                Estimated Total / ግምታዊ ጠቅላላ
              </span>
              <span className="text-3xl font-bold text-mesaqa-orange">
                {getTotalPrice().toFixed(2)} ብር
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Action Buttons - Fixed at Bottom */}
      <div className="fixed bottom-20 left-0 right-0 p-4 bg-zinc-900 border-t-2 border-mesaqa-orange/20">
        <div className="max-w-lg mx-auto space-y-3">
          <Button
            onClick={handleCheckout}
            fullWidth
            size="lg"
            className="text-lg flex items-center justify-center space-x-2"
          >
            <ShoppingBag size={24} />
            <span>Proceed to Checkout / ወደ ክፍያ ይቀጥሉ</span>
          </Button>

          <button
            onClick={() => navigate('/menu')}
            className="w-full py-3 bg-zinc-800 hover:bg-zinc-700 text-mesaqa-orange font-bold rounded-xl transition-all border-2 border-mesaqa-orange/30 hover:border-mesaqa-orange"
          >
            Continue Shopping / መግዛት ይቀጥሉ
          </button>
        </div>
      </div>

      {/* Ethiopian Pattern Decoration */}
      <div className="py-6">
        <div className="border-t-2 border-mesaqa-orange/20 pt-6 text-center">
          <p className="text-mesaqa-brown/60 text-sm">
            🇪🇹 Authentic Ethiopian & Eritrean Cuisine
          </p>
        </div>
      </div>
    </div>
  );
};

export default Cart;
