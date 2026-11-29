import { useEffect, useCallback, useRef } from 'react';
import { apiService } from '../services/api';

interface UseRealTimeUpdatesProps {
  onOrderUpdate?: (orderId: string, newStatus: string) => void;
  userId?: string;
  enabled?: boolean;
}

export const useRealTimeUpdates = ({
  onOrderUpdate,
  userId,
  enabled = true
}: UseRealTimeUpdatesProps) => {
  const intervalRef = useRef<number | null>(null);
  const lastSyncRef = useRef<number>(Date.now());

  const syncData = useCallback(async () => {
    if (!enabled || !apiService.isAuthenticated()) return;

    try {
      // Check for order updates if callback provided
      if (onOrderUpdate && userId) {
        const response = await apiService.getMyOrders();
        if (response.data) {
          // Compare with stored orders to detect changes
          const storedOrders = localStorage.getItem('washlink-last-orders');
          if (storedOrders) {
            const lastOrders = JSON.parse(storedOrders);
            const currentOrders = response.data;
            
            // Find orders with status changes
            currentOrders.forEach(currentOrder => {
              const lastOrder = lastOrders.find((o: any) => o.id === currentOrder.id);
              if (lastOrder && lastOrder.status !== currentOrder.status) {
                onOrderUpdate(currentOrder.id, currentOrder.status);
              }
            });
          }
          
          // Store current orders for next comparison
          localStorage.setItem('washlink-last-orders', JSON.stringify(response.data));
        }
      }

      lastSyncRef.current = Date.now();
    } catch (error) {
      console.error('Real-time sync error:', error);
    }
  }, [enabled, onOrderUpdate, userId]);

  useEffect(() => {
    if (!enabled) return;

    // Initial sync
    syncData();

    // Set up interval for periodic updates
    intervalRef.current = window.setInterval(syncData, 30000); // 30 seconds

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [enabled, syncData]);

  // Manual sync function
  const manualSync = useCallback(() => {
    syncData();
  }, [syncData]);

  return {
    lastSync: lastSyncRef.current,
    manualSync
  };
};

export default useRealTimeUpdates;