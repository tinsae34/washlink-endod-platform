import React, { useState, useRef, useCallback, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { RotateCcw, ArrowDown, Check } from 'lucide-react';

interface PullToRefreshProps {
  onRefresh: () => Promise<void>;
  children: React.ReactNode;
  threshold?: number;
  className?: string;
}

const PullToRefresh: React.FC<PullToRefreshProps> = ({
  onRefresh,
  children,
  threshold = 80,
  className = ''
}) => {
  const [isPulling, setIsPulling] = useState(false);
  const [pullDistance, setPullDistance] = useState(0);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const startY = useRef(0);
  const currentY = useRef(0);
  const containerRef = useRef<HTMLDivElement>(null);
  const isScrollable = useRef(false);

  const checkScrollable = useCallback(() => {
    if (containerRef.current) {
      const { scrollTop, scrollHeight, clientHeight } = containerRef.current;
      isScrollable.current = scrollHeight > clientHeight && scrollTop === 0;
    }
  }, []);

  useEffect(() => {
    checkScrollable();
    window.addEventListener('resize', checkScrollable);
    return () => window.removeEventListener('resize', checkScrollable);
  }, [checkScrollable]);

  const handleTouchStart = useCallback((e: React.TouchEvent) => {
    if (!isScrollable.current || isRefreshing) return;
    
    startY.current = e.touches[0].clientY;
    currentY.current = startY.current;
    setIsPulling(true);
  }, [isRefreshing]);

  const handleTouchMove = useCallback((e: React.TouchEvent) => {
    if (!isPulling || !isScrollable.current || isRefreshing) return;

    currentY.current = e.touches[0].clientY;
    const distance = Math.max(0, currentY.current - startY.current);
    
    if (distance > 0) {
      // Prevent default scrolling when pulling down
      e.preventDefault();
      
      // Apply easing for more natural feel
      const easedDistance = Math.pow(distance, 0.8);
      setPullDistance(Math.min(easedDistance, threshold * 1.5));
      
      // Haptic feedback at threshold
      if (distance > threshold && navigator.vibrate) {
        navigator.vibrate(10);
      }
    }
  }, [isPulling, threshold, isRefreshing]);

  const handleTouchEnd = useCallback(async () => {
    if (!isPulling || isRefreshing) return;

    setIsPulling(false);

    if (pullDistance > threshold) {
      setIsRefreshing(true);
      
      try {
        // Haptic feedback for refresh start
        if (navigator.vibrate) {
          navigator.vibrate([20, 10, 20]);
        }
        
        await onRefresh();
        
        // Show success state briefly
        setShowSuccess(true);
        setTimeout(() => setShowSuccess(false), 1000);
        
      } catch (error) {
        console.error('Refresh failed:', error);
      } finally {
        setTimeout(() => {
          setIsRefreshing(false);
          setPullDistance(0);
        }, 500);
      }
    } else {
      // Animate back to start
      setPullDistance(0);
    }
  }, [isPulling, pullDistance, threshold, onRefresh, isRefreshing]);

  const getIndicatorState = () => {
    if (showSuccess) return 'success';
    if (isRefreshing) return 'refreshing';
    if (pullDistance > threshold) return 'ready';
    if (pullDistance > 0) return 'pulling';
    return 'idle';
  };

  const getIndicatorIcon = () => {
    const state = getIndicatorState();
    switch (state) {
      case 'success':
        return <Check className="w-5 h-5 text-green-600" />;
      case 'refreshing':
        return <RotateCcw className="w-5 h-5 text-blue-600 animate-spin" />;
      case 'ready':
        return <ArrowDown className="w-5 h-5 text-green-600" />;
      case 'pulling':
        return <ArrowDown className="w-5 h-5 text-gray-600" />;
      default:
        return <ArrowDown className="w-5 h-5 text-gray-400" />;
    }
  };

  const getIndicatorText = () => {
    const state = getIndicatorState();
    switch (state) {
      case 'success':
        return 'Refreshed!';
      case 'refreshing':
        return 'Refreshing...';
      case 'ready':
        return 'Release to refresh';
      case 'pulling':
        return 'Pull to refresh';
      default:
        return '';
    }
  };

  const progress = Math.min((pullDistance / threshold) * 100, 100);

  return (
    <div 
      ref={containerRef}
      className={`pull-to-refresh-container ${className}`}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
      onScroll={checkScrollable}
    >
      {/* Pull Indicator */}
      <AnimatePresence>
        {(pullDistance > 0 || isRefreshing) && (
          <motion.div
            initial={{ opacity: 0, y: -60 }}
            animate={{ 
              opacity: 1, 
              y: 0,
              height: Math.min(pullDistance, 80)
            }}
            exit={{ opacity: 0, y: -60 }}
            className="pull-indicator pull-indicator-visible"
            style={{
              height: `${Math.min(pullDistance, 80)}px`
            }}
          >
            <div className="pull-indicator-content">
              <div className="pull-icon-container">
                <motion.div
                  animate={{ 
                    rotate: pullDistance > threshold ? 180 : 0,
                    scale: pullDistance > threshold ? 1.1 : 1
                  }}
                  transition={{ type: 'spring', stiffness: 300, damping: 20 }}
                >
                  {getIndicatorIcon()}
                </motion.div>
                
                {/* Progress Ring */}
                <svg 
                  className="pull-progress-ring"
                  width="40" 
                  height="40"
                >
                  <circle
                    className="pull-progress-bg"
                    cx="20"
                    cy="20"
                    r="18"
                  />
                  <motion.circle
                    className="pull-progress-fill"
                    cx="20"
                    cy="20"
                    r="18"
                    initial={{ strokeDashoffset: '100%' }}
                    animate={{ 
                      strokeDashoffset: `${100 - progress}%`
                    }}
                    transition={{ type: 'spring', stiffness: 100 }}
                  />
                </svg>
              </div>
              
              <motion.div
                className="pull-text"
                animate={{ 
                  opacity: pullDistance > 20 ? 1 : 0,
                  y: pullDistance > 20 ? 0 : 10
                }}
              >
                {getIndicatorText()}
              </motion.div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Content */}
      <motion.div
        className="pull-content"
        style={{
          transform: `translateY(${Math.min(pullDistance * 0.5, 40)}px)`
        }}
        transition={{ type: 'spring', stiffness: 300, damping: 30 }}
      >
        {children}
      </motion.div>
    </div>
  );
};

export default PullToRefresh;