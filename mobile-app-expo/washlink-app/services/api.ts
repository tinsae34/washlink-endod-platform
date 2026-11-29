import axios from 'axios';
import type { AxiosInstance, AxiosResponse } from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

// --- Configuration ---

// __DEV__ is a global variable in React Native that is true in development mode
const IS_DEVELOPMENT = __DEV__;

// Automatically switch between local and production URLs
const API_BASE_URL = IS_DEVELOPMENT
  ? 'https://api.washlinnk.com/api/v1' // Your local backend with /v1
  : 'https://api.washlinnk.com/api/v1'; // Your production backend

console.log(`API running in ${IS_DEVELOPMENT ? 'Development' : 'Production'} mode, targeting: ${API_BASE_URL}`);

// --- Type Definitions (from your provided file) ---

interface User {
  id: string;
  email: string;
  phone?: string;
  full_name: string;
  role: string;
  is_active: boolean;
}

interface LoginRequest {
  phone_number: string;
  otp_code: string;
  full_name?: string;
}

interface OTPRequest {
  phone_number: string;
}

interface AuthResponse {
  message: string;
  user: User;
  access_token: string;
}

interface Item {
  id: number;
  name: string;
  description: string;
  price: number;
  currency: string;
  category: string;
  is_active: boolean;
  estimated_time: string;
  created_at: string;
  updated_at: string;
}

interface OrderItem {
  product_id: string;
  category_id: number;
  quantity: number;
  price: number;
  service_type: string;
}

const OrderStatus = {
  PENDING: "pending",
  ASSIGNED: "assigned",
  ACCEPTED: "accepted",
  REJECTED: "rejected",
  IN_PROGRESS: "in_progress",
  READY_FOR_PICKUP: "ready_for_pickup",
  OUT_FOR_DELIVERY: "out_for_delivery",
  DELIVERED: "delivered",
  COMPLETED: "completed",
  CANCELLED: "cancelled",
} as const;

type OrderStatus = typeof OrderStatus[keyof typeof OrderStatus];

interface Order {
  id: string;
  user_id: string;
  service_provider_id?: string;
  driver_id?: string;
  status: OrderStatus;
  service_type?: string;
  subtotal?: number;
  delivery?: boolean;
  delivery_charge?: number;
  pickup_address: string;
  delivery_address: string;
  total_amount: number;
  currency?: string;
  payment_status?: string;
  notes?: string;
  created_at: string;
  updated_at: string;
  items: OrderItem[];
  payment_method?: string;
  cash_on_delivery?: boolean;
  pickup_lat?: number;
  pickup_lng?: number;
  delivery_lat?: number;
  delivery_lng?: number;
}

interface CreateOrderRequest {
  user_id?: string;
  pickup_address: string;
  delivery_address: string;
  delivery?: boolean;
  total_amount: number;
  items: OrderItem[];
  notes?: string;
  pickup_lat?: number;
  pickup_lng?: number;
  delivery_lat?: number;
  delivery_lng?: number;
  payment_method?: string;
  cash_on_delivery?: boolean;
}

interface APIResponse<T> {
  data?: T;
  message?: string;
  error?: string;
}

// Payment Types
type PaymentMethod = 'chapa' | 'telebirr' | 'cash_on_delivery';
type PaymentStatus = 'pending' | 'completed' | 'failed' | 'cancelled';

interface PaymentInitiateRequest {
  order_id: string;
  payment_method: PaymentMethod;
  return_url?: string;
}

interface PaymentInitiateResponse {
  status: string;
  payment_url?: string;
  transaction_reference: string;
  message: string;
  payment_id: string;
}

interface Payment {
  id: string;
  order_id: string;
  user_id: string;
  amount: number;
  currency: string;
  payment_method: PaymentMethod;
  status: PaymentStatus;
  external_transaction_id?: string;
  gateway_reference?: string;
  created_at: string;
  updated_at: string;
  completed_at?: string;
}

interface PaymentVerifyResponse {
  status: string;
  message: string;
  amount?: number;
  reference?: string;
  payment_status?: string;
}

interface PaymentMethodInfo {
  id: string;
  name: string;
  type: PaymentMethod;
}

// Export types for use across the mobile app
export type {
  User,
  Item,
  Order,
  OrderItem,
  LoginRequest,
  OTPRequest,
  AuthResponse,
  CreateOrderRequest,
  APIResponse,
  PaymentMethod,
  PaymentStatus,
  PaymentInitiateRequest,
  PaymentInitiateResponse,
  Payment,
  PaymentVerifyResponse,
  PaymentMethodInfo,
};
export { OrderStatus };


// --- The Adapted ApiService Class for React Native ---

class ApiService {
  private api: AxiosInstance;

  constructor() {
    this.api = axios.create({
      baseURL: API_BASE_URL,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    // Request interceptor to add auth token from AsyncStorage
    this.api.interceptors.request.use(
      async (config) => {
        try {
          const token = await AsyncStorage.getItem('washlink-auth-token');
          if (token) {
            config.headers.Authorization = `Bearer ${token}`;
          }
        } catch (error) {
          console.error('Failed to get auth token from AsyncStorage:', error);
        }
        return config;
      },
      (error) => {
        return Promise.reject(error);
      }
    );

    // Response interceptor to handle 401 errors and network issues
    this.api.interceptors.response.use(
      (response) => response,
      async (error) => {
        if (error.response?.status === 401) {
          const url = error.config?.url || '';
          console.log('Token expired or invalid, clearing session...');
          await AsyncStorage.multiRemove(['washlink-auth-token', 'washlink-user']);
          
          // Emit a custom event to notify the auth context
          // This will be handled by the auth context to update the UI
          if (typeof window !== 'undefined') {
            window.dispatchEvent(new CustomEvent('auth-token-expired'));
          }
        } else if (!error.response) {
          // Network error - no response received
          console.log('Network error detected:', error.message);
          // Don't clear session on network errors, just log them
        }
        return Promise.reject(error);
      }
    );
  }

  // --- Auth Endpoints ---
  async requestOTP(data: OTPRequest): Promise<APIResponse<{ otp: string }>> {
    try {
      const response = await this.api.post('/auth/request-otp', data);
      return { data: response.data };
    } catch (error: any) {
      return { error: error.response?.data?.detail || 'Failed to send OTP' };
    }
  }

  async verifyOTP(data: LoginRequest): Promise<APIResponse<AuthResponse>> {
    try {
      const response = await this.api.post<AuthResponse>('/auth/verify-otp', data);
      if (response.data.access_token) {
        await AsyncStorage.multiSet([
          ['washlink-auth-token', response.data.access_token],
          ['washlink-user', JSON.stringify(response.data.user)],
        ]);
      }
      return { data: response.data };
    } catch (error: any) {
      return { error: error.response?.data?.detail || 'Invalid OTP' };
    }
  }

  async logout(): Promise<APIResponse<{ message: string }>> {
    try {
      await this.api.post('/auth/logout');
      await AsyncStorage.multiRemove(['washlink-auth-token', 'washlink-user']);
      return { data: { message: 'Logged out successfully' } };
    } catch (error: any) {
      // Clear storage even if logout fails
      await AsyncStorage.multiRemove(['washlink-auth-token', 'washlink-user']);
      return { error: error.response?.data?.detail || 'Logout failed' };
    }
  }

  async getCurrentUser(): Promise<APIResponse<User>> {
    try {
      const response = await this.api.get<User>('/auth/me');
      return { data: response.data };
    } catch (error: any) {
      return { error: error.response?.data?.detail || 'Failed to get user info' };
    }
  }

  // --- Items Endpoints ---
  async getItems(category?: string): Promise<APIResponse<Item[]>> {
    try {
      const params = category ? { category } : {};
      const response = await this.api.get<Item[]>('/items/public', { params });
      return { data: response.data };
    } catch (error: any) {
      return { error: error.response?.data?.detail || 'Failed to fetch items' };
    }
  }

  // --- Orders Endpoints ---
  async createOrder(data: CreateOrderRequest): Promise<APIResponse<Order>> {
    try {
      const response = await this.api.post<Order>('/orders', data);
      return { data: response.data };
    } catch (error: any) {
      console.error('Order creation error:', error.response?.data);
      return { error: error.response?.data?.detail || 'Failed to create order' };
    }
  }

  async getMyOrders(skip = 0, limit = 100): Promise<APIResponse<Order[]>> {
    try {
      const response = await this.api.get<Order[]>('/orders/my-orders', {
        params: { skip, limit }
      });
      return { data: response.data };
    } catch (error: any) {
      return { error: error.response?.data?.detail || 'Failed to fetch orders' };
    }
  }

  async getOrder(orderId: string): Promise<APIResponse<Order>> {
    try {
      const response = await this.api.get<Order>(`/orders/${orderId}`);
      return { data: response.data };
    } catch (error: any) {
      return { error: error.response?.data?.detail || 'Failed to fetch order' };
    }
  }

  async updateOrderStatus(orderId: string, status: OrderStatus): Promise<APIResponse<Order>> {
    try {
      const response = await this.api.patch<Order>(`/orders/${orderId}/status`, { status });
      return { data: response.data };
    } catch (error: any) {
      return { error: error.response?.data?.detail || 'Failed to update order status' };
    }
  }

  async cancelOrder(orderId: string, reason?: string): Promise<APIResponse<Order>> {
    try {
      const response = await this.api.patch<Order>(`/orders/${orderId}/cancel`, { reason });
      return { data: response.data };
    } catch (error: any) {
      return { error: error.response?.data?.detail || 'Failed to cancel order' };
    }
  }

  // Enhanced items fetching with real-time updates
  async getItemsByCategory(category: string): Promise<APIResponse<Item[]>> {
    try {
      const response = await this.api.get<Item[]>(`/items/category/${category}`);
      return { data: response.data };
    } catch (error: any) {
      return { error: error.response?.data?.detail || 'Failed to fetch items by category' };
    }
  }

  async searchItems(query: string): Promise<APIResponse<Item[]>> {
    try {
      const response = await this.api.get<Item[]>('/items/search', { 
        params: { q: query } 
      });
      return { data: response.data };
    } catch (error: any) {
      return { error: error.response?.data?.detail || 'Failed to search items' };
    }
  }

  // --- Payment Endpoints ---
  async initiatePayment(data: PaymentInitiateRequest): Promise<APIResponse<PaymentInitiateResponse>> {
    try {
      const response = await this.api.post<PaymentInitiateResponse>('/payments/initiate', data);
      return { data: response.data };
    } catch (error: any) {
      console.error('Payment initiation error:', error.response?.data);
      return { error: error.response?.data?.detail || 'Failed to initiate payment' };
    }
  }

  async verifyPayment(transactionId: string, paymentMethod: PaymentMethod): Promise<APIResponse<PaymentVerifyResponse>> {
    try {
      const response = await this.api.get<PaymentVerifyResponse>(
        `/payments/verify/${transactionId}`,
        { params: { payment_method: paymentMethod } }
      );
      return { data: response.data };
    } catch (error: any) {
      console.error('Payment verification error:', error.response?.data);
      return { error: error.response?.data?.detail || 'Failed to verify payment' };
    }
  }

  async getPaymentMethods(): Promise<APIResponse<{ payment_methods: PaymentMethodInfo[] }>> {
    try {
      const response = await this.api.get<{ payment_methods: PaymentMethodInfo[] }>('/payments/methods');
      return { data: response.data };
    } catch (error: any) {
      return { error: error.response?.data?.detail || 'Failed to fetch payment methods' };
    }
  }

  async getOrderPayment(orderId: string): Promise<APIResponse<Payment>> {
    try {
      const response = await this.api.get<Payment>(`/payments/order/${orderId}`);
      return { data: response.data };
    } catch (error: any) {
      return { error: error.response?.data?.detail || 'Failed to fetch payment' };
    }
  }

  async getMyPayments(): Promise<APIResponse<Payment[]>> {
    try {
      const response = await this.api.get<Payment[]>('/payments/my-payments');
      return { data: response.data };
    } catch (error: any) {
      return { error: error.response?.data?.detail || 'Failed to fetch payments' };
    }
  }
  
  // --- Utility Methods ---
  async isAuthenticated(): Promise<boolean> {
    const token = await AsyncStorage.getItem('washlink-auth-token');
    return !!token;
  }

  async getStoredUser(): Promise<User | null> {
    try {
      const userStr = await AsyncStorage.getItem('washlink-user');
      return userStr ? JSON.parse(userStr) : null;
    } catch (error) {
      console.error("Failed to parse stored user", error);
      return null;
    }
  }
}

// Export a singleton instance of the service
export const apiService = new ApiService();