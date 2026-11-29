import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ShoppingCart } from 'lucide-react';
import { useCart } from '../context/CartContext';

const CartIcon: React.FC = () => {
  const { itemCount, openCart } = useCart();

  return (
    <motion.div
      className="relative cursor-pointer"
      whileTap={{ scale: 0.95 }}
      onClick={openCart}
    >
      <motion.div
        className="p-3 bg-white rounded-full shadow-lg"
        whileHover={{ scale: 1.05 }}
        transition={{ type: "spring", stiffness: 400, damping: 17 }}
      >
        <ShoppingCart className="w-6 h-6 text-blue-600" />
      </motion.div>
      
      <AnimatePresence>
        {itemCount > 0 && (
          <motion.div
            key="cart-badge"
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0, opacity: 0 }}
            transition={{ type: "spring", stiffness: 500, damping: 15 }}
            className="absolute -top-2 -right-2 bg-red-500 text-white text-xs rounded-full w-6 h-6 flex items-center justify-center font-bold shadow-lg"
          >
            <motion.span
              key={itemCount}
              initial={{ scale: 1.5 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring", stiffness: 300, damping: 10 }}
            >
              {itemCount > 99 ? '99+' : itemCount}
            </motion.span>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

export default CartIcon;