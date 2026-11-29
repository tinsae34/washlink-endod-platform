import React, { useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, X } from 'lucide-react';

interface MobileHeaderProps {
  title?: React.ReactNode;
  subtitle?: React.ReactNode;
  searchOpen?: boolean;
  onToggleSearch?: () => void;
  searchValue?: string;
  onSearchChange?: (value: string) => void;
  rightActions?: React.ReactNode;
}

const MobileHeader: React.FC<MobileHeaderProps> = ({
  title,
  subtitle,
  searchOpen = false,
  onToggleSearch,
  searchValue = '',
  onSearchChange,
  rightActions
}) => {
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (searchOpen && inputRef.current) {
      inputRef.current.focus();
    }
  }, [searchOpen]);

  return (
    <motion.div 
      className="safe-top relative overflow-hidden sticky top-0 z-30"
      initial={{ y: -60 }}
      animate={{ y: 0 }}
      transition={{ type: 'spring', stiffness: 140, damping: 18 }}
      style={{
        background: `linear-gradient(135deg,
          rgba(16,185,129,0.92) 0%,
          rgba(6,182,212,0.92) 60%,
          rgba(59,130,246,0.95) 100%)`,
        backdropFilter: 'blur(12px)'
      }}
    >
      {/* Subtle animated sheen */}
      <motion.div
        className="absolute inset-0"
        style={{
          background: `radial-gradient(circle at 20% 20%, rgba(255,255,255,0.18) 0%, transparent 45%),
                       radial-gradient(circle at 80% 80%, rgba(255,255,255,0.12) 0%, transparent 45%)`
        }}
        animate={{ opacity: [0.7, 1, 0.7] }}
        transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
      />

      <div className="container py-3 relative z-10 border-b border-white/15 shadow-[0_2px_10px_rgba(0,0,0,0.06)]">
        <div className="flex items-center justify-between min-h-[44px]">
          <div className="flex-1 pr-4">
            {title && (
              <motion.h1 
                className="text-lg font-semibold text-white leading-tight"
                initial={{ opacity: 0, x: -12 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.1 }}
              >
                {title}
              </motion.h1>
            )}
            {subtitle && (
              <motion.p 
                className="text-white/80 text-xs mt-0.5"
                initial={{ opacity: 0, x: -12 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.18 }}
              >
                {subtitle}
              </motion.p>
            )}
          </div>

          <div className="flex items-center space-x-2">
            {/* Search toggle */}
            {onToggleSearch && (
              <motion.button
                onClick={onToggleSearch}
                className="w-10 h-10 bg-white/25 backdrop-blur-md rounded-2xl flex items-center justify-center shadow-lg border border-white/20"
                whileHover={{ scale: 1.05, y: -1 }}
                whileTap={{ scale: 0.95 }}
                aria-label="Toggle search"
              >
                <AnimatePresence mode="wait">
                  {searchOpen ? (
                    <motion.div
                      key="close"
                      initial={{ rotate: -90, opacity: 0 }}
                      animate={{ rotate: 0, opacity: 1 }}
                      exit={{ rotate: 90, opacity: 0 }}
                    >
                      <X className="w-4 h-4 text-white" />
                    </motion.div>
                  ) : (
                    <motion.div
                      key="search"
                      initial={{ rotate: -90, opacity: 0 }}
                      animate={{ rotate: 0, opacity: 1 }}
                      exit={{ rotate: 90, opacity: 0 }}
                    >
                      <Search className="w-4 h-4 text-white" />
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.button>
            )}

            {/* Right actions slot (e.g., filter, bell) */}
            {rightActions}
          </div>
        </div>

        {/* Search bar */}
        <AnimatePresence>
          {searchOpen && (
            <motion.div 
              className="relative mt-2 mb-2"
              initial={{ opacity: 0, y: -12, height: 0 }}
              animate={{ opacity: 1, y: 0, height: 'auto' }}
              exit={{ opacity: 0, y: -12, height: 0 }}
              transition={{ type: 'spring', stiffness: 300, damping: 20 }}
            >
              <div className="absolute left-3 top-1/2 transform -translate-y-1/2 pointer-events-none">
                <Search className="text-gray-400 w-5 h-5" />
              </div>
              <motion.input
                ref={inputRef}
                type="text"
                placeholder="Search..."
                value={searchValue}
                onChange={(e) => onSearchChange && onSearchChange(e.target.value)}
                className="w-full pl-14 pr-4 py-3 bg-white/95 backdrop-blur-sm rounded-xl text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-white focus:bg-white shadow-xl transition-all duration-300"
                whileFocus={{ scale: 1.01 }}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
};

export default MobileHeader;


