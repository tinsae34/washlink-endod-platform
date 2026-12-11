import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { MapPin, Phone, User, CreditCard, Wallet, Building2, ChevronRight, AlertCircle } from 'lucide-react';
import { useApp } from '../context/AppContext';
import Button from '../components/Button';

const Checkout = () => {
  const navigate = useNavigate();
  const { cart, user, dispatch } = useApp();
  const [loading, setLoading] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState('cash');

  const [formData, setFormData] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
    address: '',
    city: 'Addis Ababa',
    deliveryNote: ''
  });

  const [errors, setErrors] = useState({});

  // Calculate totals
  const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const deliveryFee = 50; // Fixed delivery fee
  const tax = subtotal * 0.15; // 15% tax
  const total = subtotal + deliveryFee + tax;

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    // Clear error when user types
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.name.trim()) {
      newErrors.name = 'Name is required / ስም ያስፈልጋል';
    }

    if (!formData.phone.trim()) {
      newErrors.phone = 'Phone number is required / ስልክ ቁጥር ያስፈልጋል';
    } else if (!/^(\+251|0)[97]\d{8}$/.test(formData.phone.replace(/\s/g, ''))) {
      newErrors.phone = 'Invalid Ethiopian phone number / የተሳሳተ ስልክ ቁጥር';
    }

    if (!formData.address.trim()) {
      newErrors.address = 'Delivery address is required / አድራሻ ያስፈልጋል';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handlePlaceOrder = async () => {
    if (!validateForm()) {
      return;
    }

    setLoading(true);

    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1500));

      // Create order object
      const order = {
        id: `ORD${Date.now()}`,
        items: cart,
        customer: formData,
        paymentMethod,
        subtotal,
        deliveryFee,
        tax,
        total,
        status: 'pending',
        createdAt: new Date().toISOString()
      };

      console.log('Order placed:', order);

      // Clear cart
      dispatch({ type: 'CLEAR_CART' });

      // Navigate to success page
      navigate('/order-success', { state: { order } });

    } catch (error) {
      console.error('Order failed:', error);
      alert('Failed to place order. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (cart.length === 0) {
    return (
      <div className="p-4 min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="w-24 h-24 bg-mesaqa-cream rounded-full flex items-center justify-center mx-auto mb-4 border-4 border-mesaqa-orange/20">
            <AlertCircle className="text-mesaqa-orange" size={48} />
          </div>
          <h2 className="text-2xl font-bold text-mesaqa-brown mb-2">
            Cart is Empty / ጋሪው ባዶ ነው
          </h2>
          <p className="text-mesaqa-brown/60 mb-6">
            Add items to cart before checkout
          </p>
          <Button
            onClick={() => navigate('/menu')}
            variant="primary"
          >
            Browse Menu / ምግብ ይመልከቱ
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 space-y-6 pb-24">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-mesaqa-brown mb-1">
          Checkout / ክፍያ
        </h1>
        <p className="text-mesaqa-brown/60">
          Complete your order / ትዕዛዝዎን ያጠናቅቁ
        </p>
      </div>

      {/* Customer Information */}
      <div className="card">
        <div className="flex items-center space-x-2 mb-4">
          <User className="text-mesaqa-orange" size={20} />
          <h3 className="text-lg font-bold text-mesaqa-brown">
            Customer Info / የደንበኛ መረጃ
          </h3>
        </div>

        <div className="space-y-4">
          {/* Name */}
          <div>
            <label className="block text-sm font-semibold text-mesaqa-brown mb-2">
              Full Name / ሙሉ ስም *
            </label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleInputChange}
              className={`input-field ${errors.name ? 'border-red-500' : ''}`}
              placeholder="Enter your name / ስምዎን ያስገቡ"
            />
            {errors.name && (
              <p className="text-red-600 text-sm mt-1">{errors.name}</p>
            )}
          </div>

          {/* Phone */}
          <div>
            <label className="block text-sm font-semibold text-mesaqa-brown mb-2">
              Phone Number / ስልክ ቁጥር *
            </label>
            <div className="relative">
              <Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 text-mesaqa-orange" size={18} />
              <input
                type="tel"
                name="phone"
                value={formData.phone}
                onChange={handleInputChange}
                className={`input-field pl-10 ${errors.phone ? 'border-red-500' : ''}`}
                placeholder="+251 9XX XXX XXX"
              />
            </div>
            {errors.phone && (
              <p className="text-red-600 text-sm mt-1">{errors.phone}</p>
            )}
          </div>
        </div>
      </div>

      {/* Delivery Address */}
      <div className="card">
        <div className="flex items-center space-x-2 mb-4">
          <MapPin className="text-mesaqa-orange" size={20} />
          <h3 className="text-lg font-bold text-mesaqa-brown">
            Delivery Address / አድራሻ
          </h3>
        </div>

        <div className="space-y-4">
          {/* City */}
          <div>
            <label className="block text-sm font-semibold text-mesaqa-brown mb-2">
              City / ከተማ
            </label>
            <select
              name="city"
              value={formData.city}
              onChange={handleInputChange}
              className="input-field"
            >
              <option value="Addis Ababa">Addis Ababa / አዲስ አበባ</option>
              <option value="Dire Dawa">Dire Dawa / ድሬዳዋ</option>
              <option value="Mekelle">Mekelle / መቐለ</option>
              <option value="Gondar">Gondar / ጎንደር</option>
            </select>
          </div>

          {/* Address */}
          <div>
            <label className="block text-sm font-semibold text-mesaqa-brown mb-2">
              Street Address / ጎዳና አድራሻ *
            </label>
            <textarea
              name="address"
              value={formData.address}
              onChange={handleInputChange}
              className={`input-field ${errors.address ? 'border-red-500' : ''}`}
              rows="3"
              placeholder="Enter your delivery address / የመላኪያ አድራሻዎን ያስገቡ"
            />
            {errors.address && (
              <p className="text-red-600 text-sm mt-1">{errors.address}</p>
            )}
          </div>

          {/* Delivery Note */}
          <div>
            <label className="block text-sm font-semibold text-mesaqa-brown mb-2">
              Delivery Note (Optional) / ማስታወሻ
            </label>
            <input
              type="text"
              name="deliveryNote"
              value={formData.deliveryNote}
              onChange={handleInputChange}
              className="input-field"
              placeholder="Building, floor, landmarks / ህንፃ፣ ፎቅ፣ ምልክት"
            />
          </div>
        </div>
      </div>

      {/* Payment Method */}
      <div className="card">
        <div className="flex items-center space-x-2 mb-4">
          <Wallet className="text-mesaqa-orange" size={20} />
          <h3 className="text-lg font-bold text-mesaqa-brown">
            Payment Method / የክፍያ መንገድ
          </h3>
        </div>

        <div className="space-y-3">
          {/* Cash on Delivery */}
          <button
            onClick={() => setPaymentMethod('cash')}
            className={`w-full flex items-center justify-between p-4 rounded-xl border-2 transition-all ${paymentMethod === 'cash'
                ? 'border-mesaqa-orange bg-mesaqa-orange/5'
                : 'border-mesaqa-orange/20 hover:border-mesaqa-orange/50'
              }`}
          >
            <div className="flex items-center space-x-3">
              <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${paymentMethod === 'cash' ? 'bg-mesaqa-orange' : 'bg-mesaqa-cream'
                }`}>
                <Wallet className={paymentMethod === 'cash' ? 'text-white' : 'text-mesaqa-orange'} size={20} />
              </div>
              <div className="text-left">
                <p className="font-bold text-mesaqa-brown">Cash on Delivery</p>
                <p className="text-sm text-mesaqa-brown/60">በእጅ ክፍያ</p>
              </div>
            </div>
            <ChevronRight className="text-mesaqa-orange" />
          </button>

          {/* Mobile Money */}
          <button
            onClick={() => setPaymentMethod('mobile')}
            className={`w-full flex items-center justify-between p-4 rounded-xl border-2 transition-all ${paymentMethod === 'mobile'
                ? 'border-mesaqa-orange bg-mesaqa-orange/5'
                : 'border-mesaqa-orange/20 hover:border-mesaqa-orange/50'
              }`}
          >
            <div className="flex items-center space-x-3">
              <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${paymentMethod === 'mobile' ? 'bg-mesaqa-orange' : 'bg-mesaqa-cream'
                }`}>
                <Phone className={paymentMethod === 'mobile' ? 'text-white' : 'text-mesaqa-orange'} size={20} />
              </div>
              <div className="text-left">
                <p className="font-bold text-mesaqa-brown">Mobile Money</p>
                <p className="text-sm text-mesaqa-brown/60">CBE Birr, Telebirr</p>
              </div>
            </div>
            <ChevronRight className="text-mesaqa-orange" />
          </button>

          {/* Bank Transfer */}
          <button
            onClick={() => setPaymentMethod('bank')}
            className={`w-full flex items-center justify-between p-4 rounded-xl border-2 transition-all ${paymentMethod === 'bank'
                ? 'border-mesaqa-orange bg-mesaqa-orange/5'
                : 'border-mesaqa-orange/20 hover:border-mesaqa-orange/50'
              }`}
          >
            <div className="flex items-center space-x-3">
              <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${paymentMethod === 'bank' ? 'bg-mesaqa-orange' : 'bg-mesaqa-cream'
                }`}>
                <Building2 className={paymentMethod === 'bank' ? 'text-white' : 'text-mesaqa-orange'} size={20} />
              </div>
              <div className="text-left">
                <p className="font-bold text-mesaqa-brown">Bank Transfer</p>
                <p className="text-sm text-mesaqa-brown/60">የባንክ ዝውውር</p>
              </div>
            </div>
            <ChevronRight className="text-mesaqa-orange" />
          </button>
        </div>
      </div>

      {/* Order Summary */}
      <div className="card">
        <h3 className="text-lg font-bold text-mesaqa-brown mb-4">
          Order Summary / የትዕዛዝ ማጠቃለያ
        </h3>

        <div className="space-y-3">
          {/* Items */}
          {cart.map(item => (
            <div key={item._id} className="flex justify-between text-sm">
              <span className="text-mesaqa-brown">
                {item.name} x{item.quantity}
              </span>
              <span className="font-semibold text-mesaqa-brown">
                {(item.price * item.quantity).toFixed(2)} ብር
              </span>
            </div>
          ))}

          <div className="border-t-2 border-mesaqa-orange/20 pt-3 space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-mesaqa-brown/60">Subtotal / ድምር</span>
              <span className="text-mesaqa-brown">{subtotal.toFixed(2)} ብር</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-mesaqa-brown/60">Delivery / መላኪያ</span>
              <span className="text-mesaqa-brown">{deliveryFee.toFixed(2)} ብር</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-mesaqa-brown/60">Tax (15%) / ታክስ</span>
              <span className="text-mesaqa-brown">{tax.toFixed(2)} ብር</span>
            </div>
          </div>

          <div className="border-t-2 border-mesaqa-orange pt-3">
            <div className="flex justify-between items-center">
              <span className="text-lg font-bold text-mesaqa-brown">
                Total / ጠቅላላ
              </span>
              <span className="text-2xl font-bold text-mesaqa-orange">
                {total.toFixed(2)} ብር
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Place Order Button */}
      <div className="fixed bottom-20 left-0 right-0 p-4 bg-mesaqa-cream border-t-2 border-mesaqa-orange/20">
        <div className="max-w-lg mx-auto">
          <Button
            onClick={handlePlaceOrder}
            loading={loading}
            fullWidth
            className="text-lg py-4"
          >
            {loading ? 'Processing... / በሂደት ላይ...' : `Place Order / ትዕዛዝ ስጥ - ${total.toFixed(2)} ብር`}
          </Button>
        </div>
      </div>
    </div>
  );
};

export default Checkout;
