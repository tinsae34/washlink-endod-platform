import React from 'react';
import { motion } from 'framer-motion';

interface ScrollingTickerProps {
  messages: string[];
  durationSec?: number; // total scroll duration for one loop
}

const ScrollingTicker: React.FC<ScrollingTickerProps> = ({ messages, durationSec = 14 }) => {
  const content = messages.join('   •   ');

  return (
    <div className="bg-white/90 backdrop-blur-sm border-b border-gray-200 shadow-sm overflow-hidden">
      <div className="container py-2">
        <div className="relative overflow-hidden">
          <motion.div
            className="whitespace-nowrap text-xs text-gray-700 font-medium"
            initial={{ x: '100%' }}
            animate={{ x: '-100%' }}
            transition={{ duration: durationSec, ease: 'linear', repeat: Infinity }}
          >
            {content}
            <span className="mx-6" />
            {content}
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default ScrollingTicker;


