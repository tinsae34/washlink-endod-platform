import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Clock, Star, ShoppingCart, Check, Heart, Zap, Award, Sparkles, Droplets } from 'lucide-react';
import { useCart } from '../context/CartContext';
import type { Item } from '../services/api';

interface ProductCardProps {
  item: Item;
  index: number;
}

const ProductCard: React.FC<ProductCardProps> = ({ item, index }) => {
  const { addItem } = useCart();
  const [selectedService, setSelectedService] = useState('Standard');
  const [showServices, setShowServices] = useState(false);
  const [isFavorite, setIsFavorite] = useState(false);
  const [showAddedFeedback, setShowAddedFeedback] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);

  const services = [
    { 
      name: 'Standard', 
      price: item.price, 
      time: '2-3 days', 
      icon: Clock, 
      color: 'text-emerald-600',
      bgColor: 'from-emerald-50 to-emerald-100',
      borderColor: 'border-emerald-200',
      description: 'Quality wash & fold'
    },
    { 
      name: 'Express', 
      price: item.price * 1.5, 
      time: '24 hours', 
      icon: Zap, 
      color: 'text-amber-600',
      bgColor: 'from-amber-50 to-amber-100',
      borderColor: 'border-amber-200',
      description: 'Same day delivery'
    },
    { 
      name: 'Premium', 
      price: item.price * 2, 
      time: '12 hours', 
      icon: Award, 
      color: 'text-violet-600',
      bgColor: 'from-violet-50 to-violet-100',
      borderColor: 'border-violet-200',
      description: 'Luxury care & pressing'
    },
  ];

  const currentService = services.find(s => s.name === selectedService);

  const handleAddToCart = async () => {
    setIsLoading(true);
    
    // Simulate loading for better UX
    await new Promise(resolve => setTimeout(resolve, 300));
    
    addItem({ ...item, price: currentService?.price || item.price }, selectedService);
    
    // Enhanced haptic feedback
    if (navigator.vibrate) {
      navigator.vibrate([30, 10, 30]);
    }
    
    // Show success feedback
    setShowAddedFeedback(true);
    setIsLoading(false);
    
    // Hide feedback after delay
    setTimeout(() => setShowAddedFeedback(false), 2000);
  };

  const handleFavoriteToggle = () => {
    setIsFavorite(!isFavorite);
    
    // Haptic feedback
    if (navigator.vibrate) {
      navigator.vibrate(20);
    }
  };

  const handleServiceSelect = (serviceName: string) => {
    setSelectedService(serviceName);
    setShowServices(false);
    
    // Haptic feedback
    if (navigator.vibrate) {
      navigator.vibrate(10);
    }
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('en-ET', {
      style: 'currency',
      currency: 'ETB'
    }).format(price);
  };

  const getServiceIcon = () => {
    switch (item.category) {
      case 'Basic': return Droplets;
      case 'Premium': return Sparkles;
      case 'Express': return Zap;
      default: return ShoppingCart;
    }
  };

  const ServiceIcon = getServiceIcon();

  return (
    <motion.div
      ref={cardRef}
      initial={{ opacity: 0, y: 20, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ 
        delay: index * 0.1, 
        type: 'spring', 
        stiffness: 150,
        damping: 15
      }}
      whileHover={{ 
        y: -4,
        scale: 1.01,
        transition: { duration: 0.2 }
      }}
      onHoverStart={() => setIsHovered(true)}
      onHoverEnd={() => setIsHovered(false)}
      className="bg-white rounded-2xl shadow-lg overflow-hidden border border-gray-100 group"
      whileTap={{ scale: 0.98 }}
    >
      {/* Compact Header with Image and Actions */}
      <div className="relative h-32 bg-gradient-to-br from-emerald-400 to-blue-500 overflow-hidden">
        {/* Background pattern */}
        <motion.div
          className="absolute inset-0 opacity-20"
          style={{
            background: `
              radial-gradient(circle at 30% 70%, rgba(255,255,255,0.3) 0%, transparent 50%), 
              radial-gradient(circle at 70% 30%, rgba(255,255,255,0.2) 0%, transparent 50%)
            `
          }}
          animate={{
            scale: isHovered ? 1.1 : 1,
          }}
          transition={{ duration: 0.4 }}
        />
        
        {/* Service icon */}
        <motion.div
          className="absolute inset-0 flex items-center justify-center"
          animate={{
            scale: isHovered ? 1.1 : 1,
          }}
          transition={{ duration: 0.3 }}
        >
          <div className="w-12 h-12 bg-white/20 backdrop-blur-sm rounded-xl flex items-center justify-center">
            <ServiceIcon className="w-6 h-6 text-white" />
          </div>
        </motion.div>
        
        {/* Compact action buttons */}
        <div className="absolute top-2 right-2 flex items-center space-x-1">
          {/* Favorite button */}
          <motion.button
            onClick={handleFavoriteToggle}
            whileTap={{ scale: 0.8 }}
            className="w-8 h-8 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center"
          >
            <Heart 
              className={`w-4 h-4 transition-colors ${
                isFavorite ? 'text-red-400 fill-red-400' : 'text-white'
              }`} 
            />
          </motion.button>
        </div>

        {/* Category badge */}
        <div className="absolute top-2 left-2 px-2 py-1 bg-white/25 backdrop-blur-sm rounded-lg">
          <span className="text-white text-xs font-medium">
            {item.category}
          </span>
        </div>

        {/* Rating */}
        <div className="absolute bottom-2 left-2 flex items-center space-x-1">
          <Star className="w-3 h-3 text-yellow-300 fill-yellow-300" />
          <span className="text-white text-xs font-medium">4.9</span>
        </div>

        {/* Success feedback overlay */}
        <AnimatePresence>
          {showAddedFeedback && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-emerald-500/90 flex items-center justify-center"
            >
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                className="w-12 h-12 bg-white rounded-full flex items-center justify-center"
              >
                <Check className="w-6 h-6 text-emerald-500" />
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Compact Content */}
      <div className="p-4 space-y-3">
        {/* Title and Description */}
        <div className="space-y-1">
          <h3 className="font-bold text-lg text-gray-900 leading-tight line-clamp-1">
            {item.name}
          </h3>
          <p className="text-gray-600 text-sm leading-relaxed line-clamp-2">
            {item.description}
          </p>
        </div>

        {/* Service Selection - Compact */}
        <div className="space-y-2">
          <motion.button
            onClick={() => setShowServices(!showServices)}
            className="w-full flex items-center justify-between p-3 bg-gray-50 rounded-xl border border-gray-200 transition-all hover:bg-gray-100"
            whileTap={{ scale: 0.98 }}
          >
            <div className="flex items-center space-x-2">
              {currentService && (
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center bg-gradient-to-br ${currentService.bgColor}`}>
                  <currentService.icon className={`w-4 h-4 ${currentService.color}`} />
                </div>
              )}
              <div className="text-left">
                <span className="text-sm font-semibold text-gray-900">
                  {selectedService}
                </span>
                <div className="text-xs text-gray-500">
                  {currentService?.time}
                </div>
              </div>
            </div>
            <motion.div
              animate={{ rotate: showServices ? 180 : 0 }}
              className="text-gray-400"
            >
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" />
              </svg>
            </motion.div>
          </motion.button>

          {/* Service Options - Compact */}
          <AnimatePresence>
            {showServices && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.2 }}
                className="overflow-hidden"
              >
                <div className="space-y-2 pt-2">
                  {services.map((service, serviceIndex) => {
                    const ServiceIcon = service.icon;
                    return (
                      <motion.button
                        key={service.name}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: serviceIndex * 0.05 }}
                        whileTap={{ scale: 0.97 }}
                        onClick={() => handleServiceSelect(service.name)}
                        className={`w-full p-2 rounded-lg text-left transition-all ${
                          selectedService === service.name
                            ? `bg-gradient-to-r ${service.bgColor} ${service.borderColor} border shadow-sm`
                            : 'bg-white border border-gray-200 hover:bg-gray-50'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-2">
                            <div className={`w-6 h-6 rounded-md flex items-center justify-center ${
                              selectedService === service.name 
                                ? 'bg-white/60' 
                                : 'bg-gray-100'
                            }`}>
                              <ServiceIcon className={`w-3 h-3 ${service.color}`} />
                            </div>
                            <div>
                              <span className="text-xs font-semibold text-gray-900">{service.name}</span>
                              <div className="text-xs text-gray-500">{service.time}</div>
                            </div>
                          </div>
                          <div className="text-right">
                            <div className="text-sm font-bold text-gray-900">
                              {formatPrice(service.price)}
                            </div>
                          </div>
                        </div>
                      </motion.button>
                    );
                  })}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Price and Action - Compact */}
        <div className="flex items-center justify-between pt-2 border-t border-gray-100">
          <div className="space-y-1">
            <motion.div
              key={currentService?.price}
              initial={{ scale: 1.05 }}
              animate={{ scale: 1 }}
              className="text-xl font-bold text-gray-900"
            >
              {formatPrice(currentService?.price || item.price)}
            </motion.div>
            <div className="text-xs text-gray-500 flex items-center">
              <Clock className="w-3 h-3 mr-1" />
              <span>{currentService?.time}</span>
            </div>
          </div>
          
          {/* Action Button */}
          <motion.button
            whileTap={{ scale: 0.95 }}
            onClick={handleAddToCart}
            disabled={isLoading || showAddedFeedback}
            className={`px-4 py-2 rounded-lg font-semibold text-sm transition-all ${
              isLoading || showAddedFeedback
                ? 'bg-gray-200 text-gray-500 cursor-not-allowed'
                : 'bg-gradient-to-r from-emerald-500 to-blue-500 text-white hover:from-emerald-600 hover:to-blue-600 shadow-md'
            }`}
          >
            <AnimatePresence mode="wait">
              {isLoading ? (
                <motion.div
                  key="loading"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="flex items-center space-x-1"
                >
                  <div className="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  <span>Adding...</span>
                </motion.div>
              ) : showAddedFeedback ? (
                <motion.div
                  key="success"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="flex items-center space-x-1"
                >
                  <Check className="w-3 h-3" />
                  <span>Added!</span>
                </motion.div>
              ) : (
                <motion.span
                  key="book"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                >
                  Book Now
                </motion.span>
              )}
            </AnimatePresence>
          </motion.button>
        </div>
      </div>
    </motion.div>
  );
};

export default ProductCard;