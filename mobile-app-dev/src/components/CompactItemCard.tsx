import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ShoppingCart, Clock, Droplets, Sparkles, Zap } from 'lucide-react';
import { useCart } from '../context/CartContext';
import type { Item } from '../services/api';

interface CompactItemCardProps {
  item: Item;
  index: number;
}

const CompactItemCard: React.FC<CompactItemCardProps> = ({ item, index }) => {
  const { addItem } = useCart();
  const [adding, setAdding] = useState(false);

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('en-ET', {
      style: 'currency',
      currency: 'ETB'
    }).format(price);
  };

  const getCategoryIcon = () => {
    switch (item.category) {
      case 'Basic': return Droplets;
      case 'Premium': return Sparkles;
      case 'Express': return Zap;
      default: return ShoppingCart;
    }
  };

  const CategoryIcon = getCategoryIcon();

  const handleQuickAdd = async () => {
    if (adding) return;
    setAdding(true);
    await new Promise(r => setTimeout(r, 150));
    addItem(item, 'Standard');
    if (navigator.vibrate) navigator.vibrate(20);
    setAdding(false);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
      className="flex items-center gap-3 p-3 bg-white rounded-xl border border-gray-100 shadow-sm"
    >
      {/* Icon */}
      <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-emerald-50 to-blue-50 flex items-center justify-center flex-shrink-0">
        <CategoryIcon className="w-5 h-5 text-emerald-600" />
      </div>

      {/* Content */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-sm font-semibold text-gray-900 truncate">{item.name}</h3>
          <div className="text-sm font-bold text-emerald-600 whitespace-nowrap">
            {formatPrice(item.price)}
          </div>
        </div>
        <div className="mt-0.5 text-xs text-gray-500 line-clamp-1">{item.description}</div>
        <div className="mt-1 flex items-center gap-2 text-[11px] text-gray-500">
          <Clock className="w-3 h-3" />
          <span>{item.estimated_time}</span>
          <span className="px-2 py-0.5 bg-gray-50 border border-gray-100 rounded-full text-[10px] text-gray-600">
            {item.category}
          </span>
        </div>
      </div>

      {/* Quick Add */}
      <motion.button
        whileTap={{ scale: 0.95 }}
        onClick={handleQuickAdd}
        disabled={adding}
        aria-label="Add to cart"
        className={`w-9 h-9 rounded-lg flex items-center justify-center ${
          adding
            ? 'bg-gray-200 text-gray-500'
            : 'bg-gradient-to-r from-emerald-500 to-blue-500 text-white shadow-md'
        }`}
      >
        {adding ? (
          <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
        ) : (
          <ShoppingCart className="w-4 h-4" />
        )}
      </motion.button>
    </motion.div>
  );
};

export default CompactItemCard;


