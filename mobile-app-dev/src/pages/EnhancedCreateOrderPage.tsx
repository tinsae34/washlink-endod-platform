import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  ArrowLeft, 
  MapPin, 
  CreditCard, 
  Truck, 
  CheckCircle,
  AlertCircle,
  
  
  Phone,
  
  
  Shield,
  Zap,
  Clock,
  Star,
  Sparkles,
  Target,
  Home,
  
  Package
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { apiService } from '../services/api';
import AddressSelector from '../components/AddressSelector';

interface OrderForm {
  pickup_address: string;
  delivery_address: string;
  delivery: boolean;
  phone_number: string;
  special_instructions: string;
  payment_method: 'chapa' | 'telebirr' | 'cash_on_delivery';
  pickup_latitude?: number;
  pickup_longitude?: number;
  delivery_latitude?: number;
  delivery_longitude?: number;
}

const EnhancedCreateOrderPage: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { items, total, clearCart } = useCart();
  
  const [currentStep, setCurrentStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [keyboardHeight, setKeyboardHeight] = useState(0);
  const [focusedField, setFocusedField] = useState<string | null>(null);
  
  // Refs for form inputs
  // const deliveryAddressRef = useRef<HTMLTextAreaElement>(null);
  const phoneRef = useRef<HTMLInputElement>(null);
  // const instructionsRef = useRef<HTMLTextAreaElement>(null);
  
  const [orderForm, setOrderForm] = useState<OrderForm>({
    pickup_address: '',
    delivery_address: '',
    delivery: true,
    phone_number: user?.phone || '',
    special_instructions: '',
    payment_method: 'cash_on_delivery',
    pickup_latitude: undefined,
    pickup_longitude: undefined,
    delivery_latitude: undefined,
    delivery_longitude: undefined
  });

  const deliveryFee = orderForm.delivery ? 50 : 0;
  const totalWithDelivery = total + deliveryFee;

  useEffect(() => {
    if (items.length === 0) {
      navigate('/');
    }
  }, [items, navigate]);

  // Handle mobile keyboard
  useEffect(() => {
    const handleResize = () => {
      const viewportHeight = window.visualViewport?.height || window.innerHeight;
      const windowHeight = window.innerHeight;
      const keyboardHeight = windowHeight - viewportHeight;
      setKeyboardHeight(keyboardHeight > 0 ? keyboardHeight : 0);
    };

    if (window.visualViewport) {
      window.visualViewport.addEventListener('resize', handleResize);
      return () => window.visualViewport?.removeEventListener('resize', handleResize);
    }
    
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Auto-focus next field (removed unused function)

  const handleFieldFocus = (fieldName: string) => {
    setFocusedField(fieldName);
    
    // Haptic feedback
    if (navigator.vibrate) {
      navigator.vibrate(10);
    }
  };

  const handleFieldBlur = () => {
    setFocusedField(null);
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('en-ET', {
      style: 'currency',
      currency: 'ETB'
    }).format(price);
  };

  const handleInputChange = (field: keyof OrderForm, value: string | boolean) => {
    setOrderForm(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const validateStep = (step: number): boolean => {
    switch (step) {
      case 1:
        return orderForm.pickup_address.trim() !== '' && 
               (!orderForm.delivery || orderForm.delivery_address.trim() !== '');
      case 2:
        return orderForm.phone_number.trim() !== '';
      case 3:
        return true; // Payment method is always selected by default
      case 4:
        return true; // Final review step is always valid if we got here
      default:
        return true;
    }
  };

  const nextStep = () => {
    if (validateStep(currentStep) && currentStep < 4) {
      // Haptic feedback
      if (navigator.vibrate) {
        navigator.vibrate(30);
      }
      
      setCurrentStep(currentStep + 1);
      
      // Auto-focus first field of next step
      setTimeout(() => {
        switch (currentStep + 1) {
          case 2:
            // Focus on pickup date
            break;
          case 3:
            phoneRef.current?.focus();
            break;
        }
      }, 300);
    }
  };

  const prevStep = () => {
    if (currentStep > 1) {
      // Haptic feedback
      if (navigator.vibrate) {
        navigator.vibrate(20);
      }
      
      setCurrentStep(currentStep - 1);
    }
  };

  const submitOrder = async () => {
    try {
      setLoading(true);
      
      const orderData = {
        pickup_address: orderForm.pickup_address,
        delivery_address: orderForm.delivery ? orderForm.delivery_address : orderForm.pickup_address,
        pickup_lat: orderForm.pickup_latitude,
        pickup_lng: orderForm.pickup_longitude,
        delivery_lat: orderForm.delivery ? orderForm.delivery_latitude : orderForm.pickup_latitude,
        delivery_lng: orderForm.delivery ? orderForm.delivery_longitude : orderForm.pickup_longitude,
        delivery: orderForm.delivery,
        total_amount: total,
        payment_method: orderForm.payment_method,
        cash_on_delivery: orderForm.payment_method === 'cash_on_delivery',
        items: items.map(item => ({
          product_id: item.id.toString(),  // Convert to string for ObjectId compatibility
          category_id: 1, // Default category
          quantity: item.quantity,
          price: item.price,
          service_type: item.selectedService || 'Standard'
        })),
        notes: orderForm.special_instructions
      };

      const response = await apiService.createOrder(orderData);
      
      if (response.data) {
        setSuccess(true);
        clearCart();
        
        // Show success notification
        if (typeof window !== 'undefined' && 'Notification' in window) {
          if (Notification.permission === 'granted') {
            new Notification('Order Created!', {
              body: `Your order #${response.data.id.slice(-6)} has been submitted successfully.`,
              icon: '/favicon.ico'
            });
          }
        }
        
        setTimeout(() => {
          navigate('/orders');
        }, 2000);
      } else {
        throw new Error(response.error || 'Failed to create order');
      }
    } catch (error) {
      console.error('Order creation failed:', error);
      alert('Failed to create order. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const stepVariants = {
    hidden: { opacity: 0, x: 50 },
    visible: { opacity: 1, x: 0 },
    exit: { opacity: 0, x: -50 }
  };

  if (success) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="min-h-screen bg-gradient-to-br from-green-50 via-blue-50 to-purple-50 flex items-center justify-center p-4"
      >
        <motion.div
          initial={{ y: 20 }}
          animate={{ y: 0 }}
          className="bg-white rounded-3xl p-8 text-center shadow-2xl max-w-md w-full relative overflow-hidden"
        >
          {/* Background decoration */}
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-green-400 via-blue-500 to-purple-600" />
          <div className="absolute -top-10 -right-10 w-20 h-20 bg-green-100 rounded-full opacity-50" />
          <div className="absolute -bottom-10 -left-10 w-16 h-16 bg-blue-100 rounded-full opacity-50" />
          
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.2, type: 'spring', stiffness: 200 }}
            className="w-24 h-24 bg-gradient-to-br from-green-400 to-blue-500 rounded-full flex items-center justify-center mx-auto mb-6 relative"
          >
            <CheckCircle className="w-12 h-12 text-white" />
            <motion.div
              animate={{ scale: [1, 1.2, 1] }}
              transition={{ duration: 2, repeat: Infinity }}
              className="absolute inset-0 bg-green-400 rounded-full opacity-20"
            />
          </motion.div>
          
          <motion.h2
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="text-3xl font-bold text-gray-900 mb-4"
          >
            Order Placed Successfully! 🎉
          </motion.h2>
          
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
            className="text-gray-600 mb-6"
          >
            Your laundry order has been confirmed. We'll pick up your items soon!
          </motion.p>
          
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.8 }}
            className="space-y-3"
          >
            <div className="text-sm text-gray-500">Total Amount</div>
            <div className="text-4xl font-bold bg-gradient-to-r from-green-600 to-blue-600 bg-clip-text text-transparent">
              {formatPrice(totalWithDelivery)}
            </div>
            <div className="flex items-center justify-center space-x-2 text-sm text-gray-500">
              <Clock className="w-4 h-4" />
              <span>Estimated pickup: 2-4 hours</span>
            </div>
          </motion.div>
        </motion.div>
      </motion.div>
    );
  }

  return (
    <div 
      className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50 to-purple-50"
      style={{ 
        paddingBottom: keyboardHeight > 0 ? `${keyboardHeight + 140}px` : '140px',
        transition: 'padding-bottom 0.3s ease-out'
      }}
    >
      {/* Status Bar */}
      <div className="status-bar-spacer" />
      
      {/* Header */}
      <motion.div
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="bg-white/95 backdrop-blur-md shadow-lg sticky top-0 z-20 border-b border-gray-100"
      >
        <div className="container py-6">
          <div className="flex items-center space-x-4">
            <motion.button
              whileTap={{ scale: 0.95 }}
              onClick={() => navigate(-1)}
              className="p-3 rounded-full bg-gray-100 hover:bg-gray-200 transition-colors"
            >
              <ArrowLeft className="w-6 h-6" />
            </motion.button>
            
            <div className="flex-1">
              <h1 className="text-2xl font-bold text-gray-900">Create Order</h1>
              <p className="text-sm text-gray-500">Step {currentStep} of 4</p>
            </div>
            
            <div className="flex items-center space-x-2">
              <Star className="w-5 h-5 text-yellow-500 fill-current" />
              <span className="text-sm font-medium text-gray-700">Premium</span>
            </div>
          </div>
          
          {/* Enhanced Progress Bar */}
          <motion.div className="mt-6 relative">
            <div className="bg-gray-200 rounded-full h-3 overflow-hidden">
              <motion.div
                className="bg-gradient-to-r from-blue-600 via-purple-600 to-indigo-600 h-3 rounded-full relative"
                initial={{ width: '25%' }}
                animate={{ width: `${(currentStep / 4) * 100}%` }}
                transition={{ duration: 0.5, ease: "easeOut" }}
              >
                <motion.div
                  className="absolute inset-0 bg-white opacity-30"
                  animate={{ x: ['-100%', '100%'] }}
                  transition={{ duration: 2, repeat: Infinity }}
                />
              </motion.div>
            </div>
            <div className="flex justify-between mt-2 text-xs text-gray-500">
              <span>Address</span>
              <span>Contact</span>
              <span>Payment</span>
              <span>Review</span>
            </div>
          </motion.div>
        </div>
      </motion.div>

      {/* Content */}
      <div className="container py-8">
        <AnimatePresence mode="wait">
          {/* Step 1: Address */}
          {currentStep === 1 && (
            <motion.div
              key="step1"
              variants={stepVariants}
              initial="hidden"
              animate="visible"
              exit="exit"
              className="space-y-8"
            >
              {/* Pickup Address Section */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white rounded-3xl p-8 shadow-xl border border-gray-100 relative overflow-hidden"
              >
                {/* Decorative elements */}
                <div className="absolute top-0 right-0 w-20 h-20 bg-blue-50 rounded-full -mr-10 -mt-10" />
                <div className="absolute bottom-0 left-0 w-16 h-16 bg-purple-50 rounded-full -ml-8 -mb-8" />
                
                <div className="relative z-10">
                  <div className="flex items-center mb-6">
                    <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl flex items-center justify-center mr-4">
                      <Target className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <h2 className="text-xl font-bold text-gray-900">Pickup Address</h2>
                      <p className="text-sm text-gray-500">Where should we collect your items?</p>
                    </div>
                  </div>

                  <AddressSelector
                    value={orderForm.pickup_address}
                    onChange={(address, lat, lng) => {
                      setOrderForm(prev => ({
                        ...prev,
                        pickup_address: address,
                        pickup_latitude: lat,
                        pickup_longitude: lng
                      }));
                    }}
                    label="Pickup Address *"
                    placeholder="Enter your pickup address..."
                    type="pickup"
                    id="pickup-address"
                  />
                </div>
              </motion.div>

              {/* Delivery Service Toggle */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="bg-white rounded-3xl p-6 shadow-xl border border-gray-100"
              >
                <motion.div
                  className="flex items-center p-4 bg-gradient-to-r from-blue-50 to-purple-50 rounded-2xl border border-blue-100"
                  whileTap={{ scale: 0.98 }}
                >
                  <input
                    type="checkbox"
                    id="delivery"
                    checked={orderForm.delivery}
                    onChange={(e) => handleInputChange('delivery', e.target.checked)}
                    className="mr-4 w-6 h-6 text-blue-600 rounded-lg focus:ring-blue-500 focus:ring-2"
                  />
                  <label htmlFor="delivery" className="flex-1 cursor-pointer">
                    <div className="font-bold text-gray-900 text-lg">Delivery Service</div>
                    <div className="text-sm text-gray-600 mt-1">
                      We'll deliver your clean clothes back to you
                    </div>
                    <div className="flex items-center mt-2 space-x-4">
                      <div className="flex items-center space-x-1 text-blue-600">
                        <Truck className="w-4 h-4" />
                        <span className="text-sm font-medium">+{formatPrice(deliveryFee)}</span>
                      </div>
                      <div className="flex items-center space-x-1 text-green-600">
                        <Clock className="w-4 h-4" />
                        <span className="text-sm">Same day delivery</span>
                      </div>
                    </div>
                  </label>
                  <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl flex items-center justify-center">
                    <Truck className="w-6 h-6 text-white" />
                  </div>
                </motion.div>
              </motion.div>

              {/* Delivery Address Section */}
              <AnimatePresence>
                {orderForm.delivery && (
                  <motion.div
                    initial={{ opacity: 0, height: 0, y: 20 }}
                    animate={{ opacity: 1, height: 'auto', y: 0 }}
                    exit={{ opacity: 0, height: 0, y: 20 }}
                    transition={{ duration: 0.4, ease: "easeInOut" }}
                    className="bg-white rounded-3xl p-6 shadow-xl border border-gray-100 relative overflow-hidden"
                  >
                    {/* Decorative elements */}
                    <div className="absolute top-0 left-0 w-24 h-24 bg-green-50 rounded-full -ml-12 -mt-12" />
                    <div className="absolute bottom-0 right-0 w-20 h-20 bg-blue-50 rounded-full -mr-10 -mb-10" />
                    
                    <div className="relative z-10">
                      <div className="flex items-center mb-6">
                        <div className="w-12 h-12 bg-gradient-to-br from-green-500 to-blue-600 rounded-xl flex items-center justify-center mr-4">
                          <Home className="w-6 h-6 text-white" />
                        </div>
                        <div>
                          <h2 className="text-xl font-bold text-gray-900">Delivery Address</h2>
                          <p className="text-sm text-gray-500">Where should we deliver your clean items?</p>
                        </div>
                      </div>

                      <AddressSelector
                        value={orderForm.delivery_address}
                        onChange={(address, lat, lng) => {
                          setOrderForm(prev => ({
                            ...prev,
                            delivery_address: address,
                            delivery_latitude: lat,
                            delivery_longitude: lng
                          }));
                        }}
                        label="Delivery Address *"
                        placeholder="Enter your delivery address..."
                        type="delivery"
                        id="delivery-address"
                      />
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          )}



          {/* Step 2: Contact & Payment */}
          {currentStep === 2 && (
            <motion.div
              key="step2"
              variants={stepVariants}
              initial="hidden"
              animate="visible"
              exit="exit"
              className="space-y-6"
            >
              {/* Contact Information Section */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white rounded-3xl p-6 shadow-xl border border-gray-100 relative overflow-hidden"
              >
                {/* Decorative elements */}
                <div className="absolute top-0 right-0 w-24 h-24 bg-blue-50 rounded-full -mr-12 -mt-12" />
                <div className="absolute bottom-0 left-0 w-20 h-20 bg-purple-50 rounded-full -ml-10 -mb-10" />
                
                <div className="relative z-10">
                  <div className="flex items-center mb-6">
                    <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl flex items-center justify-center mr-4">
                      <Phone className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <h2 className="text-xl font-bold text-gray-900">Contact Information</h2>
                      <p className="text-sm text-gray-500">How can we reach you?</p>
                    </div>
                  </div>

                  <div className="space-y-6">
                    <div>
                      <label className="block text-sm font-bold text-gray-700 mb-3">
                        Phone Number *
                      </label>
                      <div className="relative">
                        <input
                          ref={phoneRef}
                          type="tel"
                          inputMode="tel"
                          autoComplete="tel"
                          value={orderForm.phone_number}
                          onChange={(e) => handleInputChange('phone_number', e.target.value)}
                          onFocus={() => handleFieldFocus('phone_number')}
                          onBlur={handleFieldBlur}
                          placeholder="+251 9XX XXX XXX"
                          className={`w-full p-4 pl-14 border-2 border-gray-200 rounded-2xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all ${
                            focusedField === 'phone_number' ? 'transform scale-[1.02] shadow-lg' : ''
                          }`}
                          style={{ paddingBottom: keyboardHeight > 0 ? '20px' : '16px' }}
                        />
                        <div className="absolute left-4 top-1/2 transform -translate-y-1/2">
                          <Phone className="w-6 h-6 text-blue-500" />
                        </div>
                      </div>
                    </div>

                    <div className="p-4 bg-gradient-to-r from-blue-50 to-purple-50 rounded-2xl border border-blue-100">
                      <div className="flex items-start">
                        <div className="w-10 h-10 bg-blue-500 rounded-full flex items-center justify-center mr-3 flex-shrink-0">
                          <AlertCircle className="w-5 h-5 text-white" />
                        </div>
                        <div>
                          <div className="font-bold text-blue-900">Important Note</div>
                          <div className="text-sm text-blue-700 mt-1">
                            We'll use this number to coordinate pickup and delivery with you. Make sure it's active!
                          </div>
                        </div>
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-bold text-gray-700 mb-3">
                        Special Instructions (Optional)
                      </label>
                      <textarea
                        value={orderForm.special_instructions}
                        onChange={(e) => handleInputChange('special_instructions', e.target.value)}
                        placeholder="Any special care instructions for your laundry... (e.g., delicate items, stain treatment, etc.)"
                        className="w-full p-4 border-2 border-gray-200 rounded-2xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-none transition-all"
                        rows={4}
                      />
                      <div className="flex items-center mt-2 text-xs text-gray-500">
                        <Sparkles className="w-3 h-3 mr-1" />
                        <span>We'll take extra care with your special instructions</span>
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            </motion.div>
          )}

          {/* Step 3: Payment Method */}
          {currentStep === 3 && (
            <motion.div
              key="step3"
              variants={stepVariants}
              initial="hidden"
              animate="visible"
              exit="exit"
              className="space-y-6"
            >
              {/* Payment Method */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white rounded-3xl p-6 shadow-xl border border-gray-100 relative overflow-hidden"
              >
                {/* Decorative elements */}
                <div className="absolute top-0 left-0 w-20 h-20 bg-green-50 rounded-full -ml-10 -mt-10" />
                <div className="absolute bottom-0 right-0 w-24 h-24 bg-blue-50 rounded-full -mr-12 -mb-12" />
                
                <div className="relative z-10">
                  <div className="flex items-center mb-6">
                    <div className="w-12 h-12 bg-gradient-to-br from-green-500 to-blue-600 rounded-xl flex items-center justify-center mr-4">
                      <CreditCard className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <h2 className="text-xl font-bold text-gray-900">Payment Method</h2>
                      <p className="text-sm text-gray-500">Choose how you'd like to pay</p>
                    </div>
                  </div>

                  <div className="space-y-4">
                    {[
                      { 
                        id: 'cash_on_delivery', 
                        name: 'Cash on Delivery', 
                        description: 'Pay when we deliver your clean clothes',
                        icon: '💵',
                        available: true,
                        badge: 'Recommended'
                      },
                      { 
                        id: 'chapa', 
                        name: 'Chapa', 
                        description: 'Secure online payment gateway',
                        icon: '💳',
                        available: false,
                        badge: 'Coming Soon'
                      },
                      { 
                        id: 'telebirr', 
                        name: 'TeleBirr', 
                        description: 'Mobile money payment',
                        icon: '📱',
                        available: false,
                        badge: 'Coming Soon'
                      }
                    ].map((method) => (
                      <motion.div
                        key={method.id}
                        whileTap={method.available ? { scale: 0.98 } : {}}
                        className={`p-5 border-2 rounded-2xl transition-all ${
                          method.available 
                            ? `cursor-pointer ${
                                orderForm.payment_method === method.id
                                  ? 'border-green-500 bg-gradient-to-r from-green-50 to-blue-50 shadow-lg'
                                  : 'border-gray-200 hover:border-gray-300 hover:shadow-md'
                              }`
                            : 'border-gray-100 bg-gray-50 cursor-not-allowed opacity-60'
                        }`}
                        onClick={() => method.available && handleInputChange('payment_method', method.id)}
                      >
                        <div className="flex items-center">
                          <div className={`w-6 h-6 rounded-full border-2 mr-4 ${
                            method.available && orderForm.payment_method === method.id
                              ? 'border-green-500 bg-green-500'
                              : 'border-gray-300'
                          }`}>
                            {method.available && orderForm.payment_method === method.id && (
                              <div className="w-full h-full rounded-full bg-green-500 flex items-center justify-center">
                                <div className="w-2 h-2 bg-white rounded-full" />
                              </div>
                            )}
                          </div>
                          <div className="flex-1">
                            <div className="flex items-center space-x-2">
                              <span className="text-2xl">{method.icon}</span>
                              <div className="flex-1">
                                <div className={`font-bold text-lg ${method.available ? 'text-gray-900' : 'text-gray-400'}`}>
                                  {method.name}
                                </div>
                                <div className={`text-sm ${method.available ? 'text-gray-600' : 'text-gray-400'}`}>
                                  {method.description}
                                </div>
                              </div>
                              {method.badge && (
                                <span className={`px-3 py-1 text-xs font-medium rounded-full ${
                                  method.available 
                                    ? 'bg-green-100 text-green-700' 
                                    : 'bg-yellow-100 text-yellow-700'
                                }`}>
                                  {method.badge}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      </motion.div>
                    ))}
                  </div>

                  {/* Security Note */}
                  <div className="mt-6 p-4 bg-gradient-to-r from-green-50 to-blue-50 rounded-2xl border border-green-100">
                    <div className="flex items-start">
                      <div className="w-10 h-10 bg-green-500 rounded-full flex items-center justify-center mr-3 flex-shrink-0">
                        <Shield className="w-5 h-5 text-white" />
                      </div>
                      <div>
                        <div className="font-bold text-green-900">Secure Payment</div>
                        <div className="text-sm text-green-700 mt-1">
                          All payment methods are secure and encrypted. Your financial information is protected.
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            </motion.div>
          )}

          {/* Step 4: Order Review */}
          {currentStep === 4 && (
            <motion.div
              key="step4"
              variants={stepVariants}
              initial="hidden"
              animate="visible"
              exit="exit"
              className="space-y-6"
            >
              {/* Order Summary */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white rounded-3xl p-6 shadow-xl border border-gray-100 relative overflow-hidden"
              >
                {/* Decorative elements */}
                <div className="absolute top-0 right-0 w-20 h-20 bg-purple-50 rounded-full -mr-10 -mt-10" />
                <div className="absolute bottom-0 left-0 w-16 h-16 bg-blue-50 rounded-full -ml-8 -mb-8" />
                
                <div className="relative z-10">
                  <div className="flex items-center mb-6">
                    <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-blue-600 rounded-xl flex items-center justify-center mr-4">
                      <Package className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <h2 className="text-xl font-bold text-gray-900">Order Summary</h2>
                      <p className="text-sm text-gray-500">Review your order details</p>
                    </div>
                  </div>
                  
                  <div className="space-y-4">
                    {items.map((item, index) => (
                      <motion.div
                        key={`${item.id}-${item.selectedService}`}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.1 }}
                        className="flex justify-between items-center py-4 px-4 bg-gray-50 rounded-2xl border border-gray-100"
                      >
                        <div className="flex-1">
                          <div className="font-bold text-gray-900">{item.name}</div>
                          <div className="text-sm text-gray-500 flex items-center space-x-2">
                            <span>{item.selectedService}</span>
                            <span>•</span>
                            <span>{item.quantity} items</span>
                          </div>
                        </div>
                        <div className="font-bold text-lg text-gray-900">
                          {formatPrice(item.price * item.quantity)}
                        </div>
                      </motion.div>
                    ))}
                    
                    <div className="border-t-2 border-gray-200 pt-4 space-y-3">
                      <div className="flex justify-between text-gray-600">
                        <span className="font-medium">Subtotal</span>
                        <span className="font-medium">{formatPrice(total)}</span>
                      </div>
                      {orderForm.delivery && (
                        <div className="flex justify-between text-gray-600">
                          <span className="font-medium">Delivery Fee</span>
                          <span className="font-medium">{formatPrice(deliveryFee)}</span>
                        </div>
                      )}
                      <div className="flex justify-between text-2xl font-bold text-gray-900 pt-3 border-t-2 border-gray-200">
                        <span>Total</span>
                        <span className="bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent">
                          {formatPrice(totalWithDelivery)}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>

              {/* Order Details Summary */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="bg-white rounded-3xl p-6 shadow-xl border border-gray-100 relative overflow-hidden"
              >
                {/* Decorative elements */}
                <div className="absolute top-0 left-0 w-24 h-24 bg-green-50 rounded-full -ml-12 -mt-12" />
                <div className="absolute bottom-0 right-0 w-20 h-20 bg-blue-50 rounded-full -mr-10 -mb-10" />
                
                <div className="relative z-10">
                  <div className="flex items-center mb-6">
                    <div className="w-12 h-12 bg-gradient-to-br from-green-500 to-blue-600 rounded-xl flex items-center justify-center mr-4">
                      <MapPin className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <h2 className="text-xl font-bold text-gray-900">Order Details</h2>
                      <p className="text-sm text-gray-500">Delivery & contact information</p>
                    </div>
                  </div>
                  
                  <div className="space-y-4">
                    <div className="p-4 bg-blue-50 rounded-2xl border border-blue-100">
                      <div className="flex items-start">
                        <div className="w-10 h-10 bg-blue-500 rounded-full flex items-center justify-center mr-3 flex-shrink-0">
                          <Target className="w-5 h-5 text-white" />
                        </div>
                        <div className="flex-1">
                          <div className="font-bold text-blue-900 mb-1">Pickup Address</div>
                          <div className="text-blue-700">{orderForm.pickup_address}</div>
                        </div>
                      </div>
                    </div>
                    
                    {orderForm.delivery && (
                      <div className="p-4 bg-green-50 rounded-2xl border border-green-100">
                        <div className="flex items-start">
                          <div className="w-10 h-10 bg-green-500 rounded-full flex items-center justify-center mr-3 flex-shrink-0">
                            <Home className="w-5 h-5 text-white" />
                          </div>
                          <div className="flex-1">
                            <div className="font-bold text-green-900 mb-1">Delivery Address</div>
                            <div className="text-green-700">{orderForm.delivery_address}</div>
                          </div>
                        </div>
                      </div>
                    )}
                    
                    <div className="p-4 bg-purple-50 rounded-2xl border border-purple-100">
                      <div className="flex items-start">
                        <div className="w-10 h-10 bg-purple-500 rounded-full flex items-center justify-center mr-3 flex-shrink-0">
                          <Phone className="w-5 h-5 text-white" />
                        </div>
                        <div className="flex-1">
                          <div className="font-bold text-purple-900 mb-1">Phone Number</div>
                          <div className="text-purple-700">{orderForm.phone_number}</div>
                        </div>
                      </div>
                    </div>
                    
                    <div className="p-4 bg-gray-50 rounded-2xl border border-gray-100">
                      <div className="flex items-start">
                        <div className="w-10 h-10 bg-gray-500 rounded-full flex items-center justify-center mr-3 flex-shrink-0">
                          <CreditCard className="w-5 h-5 text-white" />
                        </div>
                        <div className="flex-1">
                          <div className="font-bold text-gray-900 mb-1">Payment Method</div>
                          <div className="text-gray-700">Cash on Delivery</div>
                        </div>
                      </div>
                    </div>
                    
                    {orderForm.special_instructions && (
                      <div className="p-4 bg-yellow-50 rounded-2xl border border-yellow-100">
                        <div className="flex items-start">
                          <div className="w-10 h-10 bg-yellow-500 rounded-full flex items-center justify-center mr-3 flex-shrink-0">
                            <Sparkles className="w-5 h-5 text-white" />
                          </div>
                          <div className="flex-1">
                            <div className="font-bold text-yellow-900 mb-1">Special Instructions</div>
                            <div className="text-yellow-700">{orderForm.special_instructions}</div>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Enhanced Navigation Buttons */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className={`flex space-x-4 mt-8 ${keyboardHeight > 0 ? 'pb-4' : 'pb-8'}`}
          style={{
            position: keyboardHeight > 0 ? 'sticky' : 'static',
            bottom: keyboardHeight > 0 ? '10px' : 'auto',
            zIndex: keyboardHeight > 0 ? 30 : 'auto'
          }}
        >
          {currentStep > 1 && (
            <motion.button
              whileTap={{ scale: 0.98 }}
              onClick={prevStep}
              className="flex-1 py-4 border-2 border-gray-200 text-gray-700 rounded-xl font-medium hover:bg-gray-50 transition-colors bg-white shadow-lg haptic-light"
            >
              <div className="flex items-center justify-center space-x-2">
                <ArrowLeft className="w-5 h-5" />
                <span>Previous</span>
              </div>
            </motion.button>
          )}
          
          {currentStep < 4 ? (
            <motion.button
              whileTap={{ scale: 0.98 }}
              onClick={nextStep}
              disabled={!validateStep(currentStep)}
              className={`flex-1 py-4 rounded-xl font-medium transition-all shadow-lg ${
                validateStep(currentStep)
                  ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white hover:from-blue-700 hover:to-purple-700 haptic-medium'
                  : 'bg-gray-200 text-gray-400 cursor-not-allowed'
              }`}
            >
              <div className="flex items-center justify-center space-x-2">
                <span>Next</span>
                <motion.div
                  animate={{ x: validateStep(currentStep) ? [0, 5, 0] : 0 }}
                  transition={{ duration: 1, repeat: Infinity }}
                >
                  <ArrowLeft className="w-5 h-5 rotate-180" />
                </motion.div>
              </div>
            </motion.button>
          ) : (
            <motion.button
              whileTap={{ scale: 0.98 }}
              onClick={submitOrder}
              disabled={loading || !validateStep(currentStep)}
              className={`flex-1 py-4 rounded-xl font-medium transition-all shadow-lg ${
                loading || !validateStep(currentStep)
                  ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
                  : 'bg-gradient-to-r from-green-600 to-blue-600 text-white hover:from-green-700 hover:to-blue-700 haptic-heavy'
              }`}
            >
              {loading ? (
                <div className="flex items-center justify-center space-x-2">
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                    className="w-5 h-5 border-2 border-white border-t-transparent rounded-full"
                  />
                  <span>Processing...</span>
                </div>
              ) : (
                <div className="flex items-center justify-center space-x-2">
                  <Shield className="w-5 h-5" />
                  <span>Place Order</span>
                  <Zap className="w-5 h-5" />
                </div>
              )}
            </motion.button>
          )}
        </motion.div>
      </div>
    </div>
  );
};

export default EnhancedCreateOrderPage;