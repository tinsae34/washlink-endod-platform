import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { MapPin, Phone, User, CreditCard, CheckCircle } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { orderAPI } from '../services/api';

const Checkout = () => {
  const navigate = useNavigate();
  const { state, dispatch } = useApp();
  const { cart } = state;
  const [loading, setLoading] = useState(false);

  const [formData, setFormData] = useState({
    name: state.user?.name || '',
    phone: state.user?.phone || '',
    address: '',
    city: 'Addis Ababa',
    paymentMethod: 'cash',
    notes: ''
  });

  const [errors, setErrors] = useState({});

  const getTotalPrice = () => {
    return cart.reduce((total, item) => total + (item.price * item.quantity), 0);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.name.trim()) {
      newErrors.name = 'Name is required';
    }

    if (!formData.phone.trim()) {
      newErrors.phone = 'Phone number is required';
    } else if (!/^(\+251|0)[97]\d{8}$/.test(formData.phone.replace(/\s/g, ''))) {
      newErrors.phone = 'Invalid Ethiopian phone number';
    }

    if (!formData.address.trim()) {
      newErrors.address = 'Delivery address is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handlePlaceOrder = async () => {
    if (!validateForm()) return;

    if (cart.length === 0) {
      dispatch({ type: 'SET_ERROR', payload: 'Cart is empty' });
      return;
    }

    setLoading(true);

    try {
      const orderData = {
        items: cart.map(item => ({
          productId: item._id || item.id,
          name: item.name,
          price: item.price,
          quantity: item.quantity
        })),
        customer: {
          name: formData.name,
          phone: formData.phone
        },
        delivery: {
          address: formData.address,
          city: formData.city
        },
        paymentMethod: formData.paymentMethod,
        notes: formData.notes,
        totalAmount: getTotalPrice(),
        status: 'pending'
      };

      await orderAPI.create(orderData);

      dispatch({ type: 'CLEAR_CART' });
      navigate('/orders', { state: { orderSuccess: true } });
    } catch (error) {
      console.error('Order failed:', error);
      dispatch({ type: 'SET_ERROR', payload: 'Failed to place order. Please try again.' });
    } finally {
      setLoading(false);
    }
  };

  if (cart.length === 0) {
    return (
      <div className="p-4 min-h-[60vh] flex flex-col items-center justify-center">
        <div className="text-center">
          <div className="w-32 h-32 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <CreditCard size={64} className="text-gray-400" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Cart is Empty</h2>
          <p className="text-gray-600 mb-6">Add items to cart before checkout</p>
          <button onClick={() => navigate('/menu')} className="btn-primary">
            Browse Menu
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 space-y-6 pb-32">
      <div>
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Checkout</h1>
        <p className="text-gray-600">Complete your order</p>
      </div>

      {/* Customer Information */}
      <div className="card">
        <div className="flex items-center space-x-2 mb-4">
          <User className="text-bercha-primary" size={20} />
          <h3 className="text-lg font-bold text-gray-900">Customer Info</h3>
        </div>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Full Name *</label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleInputChange}
              className={`w-full px-4 py-3 border-2 rounded-xl focus:outline-none focus:ring-2 focus:ring-bercha-primary ${
                errors.name ? 'border-red-500' : 'border-gray-200'
              }`}
              placeholder="Enter your name"
            />
            {errors.name && <p className="text-red-600 text-sm mt-1">{errors.name}</p>}
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Phone Number *</label>
            <div className="relative">
              <Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
              <input
                type="tel"
                name="phone"
                value={formData.phone}
                onChange={handleInputChange}
                className={`w-full pl-10 pr-4 py-3 border-2 rounded-xl focus:outline-none focus:ring-2 focus:ring-bercha-primary ${
                  errors.phone ? 'border-red-500' : 'border-gray-200'
                }`}
                placeholder="+251 9XX XXX XXX"
              />
            </div>
            {errors.phone && <p className="text-red-600 text-sm mt-1">{errors.phone}</p>}
          </div>
        </div>
      </div>

      {/* Delivery Address */}
      <div className="card">
        <div className="flex items-center space-x-2 mb-4">
          <MapPin className="text-bercha-primary" size={20} />
          <h3 className="text-lg font-bold text-gray-900">Delivery Address</h3>
        </div>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">City</label>
            <select
              name="city"
              value={formData.city}
              onChange={handleInputChange}
              className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-bercha-primary"
            >
              <option value="Addis Ababa">Addis Ababa</option>
              <option value="Dire Dawa">Dire Dawa</option>
              <option value="Mekelle">Mekelle</option>
              <option value="Gondar">Gondar</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Street Address *</label>
            <textarea
              name="address"
              value={formData.address}
              onChange={handleInputChange}
              className={`w-full px-4 py-3 border-2 rounded-xl focus:outline-none focus:ring-2 focus:ring-bercha-primary ${
                errors.address ? 'border-red-500' : 'border-gray-200'
              }`}
              rows="3"
              placeholder="Enter your delivery address"
            />
            {errors.address && <p className="text-red-600 text-sm mt-1">{errors.address}</p>}
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Delivery Notes (Optional)</label>
            <input
              type="text"
              name="notes"
              value={formData.notes}
              onChange={handleInputChange}
              className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-bercha-primary"
              placeholder="Building, floor, landmarks"
            />
          </div>
        </div>
      </div>

      {/* Payment Method */}
      <div className="card">
        <div className="flex items-center space-x-2 mb-4">
          <CreditCard className="text-bercha-primary" size={20} />
          <h3 className="text-lg font-bold text-gray-900">Payment Method</h3>
        </div>

        <div className="space-y-3">
          <label className="flex items-center space-x-3 p-4 border-2 border-gray-200 rounded-xl cursor-pointer hover:border-bercha-primary transition-colors">
            <input
              type="radio"
              name="paymentMethod"
              value="cash"
              checked={formData.paymentMethod === 'cash'}
              onChange={handleInputChange}
              className="w-5 h-5 text-bercha-primary"
            />
            <span className="font-semibold">Cash on Delivery</span>
          </label>
        </div>
      </div>

      {/* Order Summary */}
      <div className="card bg-bercha-light border-2 border-bercha-primary">
        <h3 className="text-lg font-bold text-gray-900 mb-4">Order Summary</h3>

        <div className="space-y-3">
          {cart.map(item => (
            <div key={item._id || item.id} className="flex justify-between text-sm">
              <span className="text-gray-700">{item.name} x{item.quantity}</span>
              <span className="font-semibold">{(item.price * item.quantity).toFixed(2)} ብር</span>
            </div>
          ))}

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

      {/* Place Order Button */}
      <div className="fixed bottom-20 left-0 right-0 p-4 bg-white border-t border-gray-200">
        <div className="max-w-lg mx-auto">
          <button
            onClick={handlePlaceOrder}
            disabled={loading}
            className={`w-full font-bold py-4 rounded-xl transition-all flex items-center justify-center space-x-2 ${
              loading
                ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                : 'bg-bercha-primary hover:bg-bercha-secondary text-white shadow-lg'
            }`}
          >
            {loading ? (
              <>
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                <span>Processing...</span>
              </>
            ) : (
              <>
                <CheckCircle size={20} />
                <span>Place Order - {getTotalPrice().toFixed(2)} ብር</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default Checkout;
