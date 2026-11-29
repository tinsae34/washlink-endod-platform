// useOrders.tsx
import React, { createContext, useContext, useState, useEffect } from "react";
import { apiService, Order } from "./api";

type OrdersContextType = {
  orders: Order[];
  loading: boolean;
  error: string | null;
  fetchOrders: () => Promise<void>;
  updateOrderStatus: (orderId: string, status: "picked_up" | "confirmed") => Promise<void>;
};

const OrdersContext = createContext<OrdersContextType>({
  orders: [],
  loading: false,
  error: null,
  fetchOrders: async () => {},
  updateOrderStatus: async () => {},
});

export const OrdersProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchOrders = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await apiService.getProviderOrders();
      setOrders(data);
    } catch (err: any) {
      console.error("Failed to fetch provider orders:", err);
      setError(err.message || "Failed to fetch orders");
    } finally {
      setLoading(false);
    }
  };

  const updateOrderStatus = async (orderId: string, status: "picked_up" | "confirmed") => {
    try {
      const updatedOrder = await apiService.updateOrderStatus(orderId, status);
      // Update local state
      setOrders((prev) =>
        prev.map((o) => (o.id === orderId ? { ...o, status: updatedOrder.status } : o))
      );
    } catch (err: any) {
      console.error("Failed to update order status:", err);
      setError(err.message || "Failed to update order status");
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  return (
    <OrdersContext.Provider value={{ orders, loading, error, fetchOrders, updateOrderStatus }}>
      {children}
    </OrdersContext.Provider>
  );
};

export const useOrders = () => useContext(OrdersContext);
