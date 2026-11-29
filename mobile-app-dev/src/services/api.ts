import axios from 'axios';
import type { AxiosInstance, AxiosResponse } from 'axios';

// Define all types locally to avoid import issues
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
  ACCEPTED: "accepted", 
  PICKED_UP: "picked_up",
  IN_PROGRESS: "in_progress",
  COMPLETED: "completed",
  CANCELLED: "cancelled"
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
  // Additional fields from backend
  payment_method?: string;
  cash_on_delivery?: boolean;
  pickup_lat?: number;
  pickup_lng?: number;
  delivery_lat?: number;
  delivery_lng?: number;
}

interface CreateOrderRequest {
  user_id?: string;  // Optional - backend will set from current user  
  pickup_address: string;
  delivery_address: string;
  delivery?: boolean;
  total_amount: number;  // Required by backend
  items: OrderItem[];
  notes?: string;
  // Optional location fields  
  pickup_lat?: number;
  pickup_lng?: number;
  delivery_lat?: number;
  delivery_lng?: number;
  // Payment fields
  payment_method?: string;
  cash_on_delivery?: boolean;
}

interface APIResponse<T> {
  data?: T;
  message?: string;
  error?: string;
}

// Export types for use in other files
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
};
export { OrderStatus };

class ApiService {
  private api: AxiosInstance;

  constructor() {
    this.api = axios.create({
      baseURL: 'https://api.washlinnk.com/api/v1',
      headers: {
        'Content-Type': 'application/json',
      },
    });

    // Request interceptor to add auth token
    this.api.interceptors.request.use(
      (config) => {
        const token = localStorage.getItem('auth_token') || localStorage.getItem('washlink-auth-token');
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
      },
      (error) => {
        return Promise.reject(error);
      }
    );

    // Response interceptor to handle errors
    this.api.interceptors.response.use(
      (response) => response,
      (error) => {
        if (error.response?.status === 401) {
          // Only redirect to login if explicitly accessing protected routes
          // Don't auto-logout on every 401 to prevent frequent logouts
          const url = error.config?.url || '';
          
          // Only auto-logout for specific sensitive endpoints
          if (url.includes('/users/me') || url.includes('/logout')) {
            console.log('Token expired, logging out...');
            localStorage.removeItem('auth_token');
            localStorage.removeItem('washlink-auth-token');
            localStorage.removeItem('user');
            window.location.href = '/login';
          } else {
            console.warn('401 error but not redirecting:', url);
          }
        }
        return Promise.reject(error);
      }
    );
  }

  // Auth endpoints
  async requestOTP(data: OTPRequest): Promise<APIResponse<{ otp: string }>> {
    try {
      const response: AxiosResponse = await this.api.post('/auth/request-otp', data);
      return { data: response.data };
    } catch (error: any) {
      return { error: error.response?.data?.detail || 'Failed to send OTP' };
    }
  }

  async verifyOTP(data: LoginRequest): Promise<APIResponse<AuthResponse>> {
    try {
      const response: AxiosResponse = await this.api.post('/auth/verify-otp', data);
      if (response.data.access_token) {
        localStorage.setItem('auth_token', response.data.access_token);
        localStorage.setItem('washlink-auth-token', response.data.access_token);
        localStorage.setItem('user', JSON.stringify(response.data.user));
        localStorage.setItem('washlink-user', JSON.stringify(response.data.user));
      }
      return { data: response.data };
    } catch (error: any) {
      return { error: error.response?.data?.detail || 'Invalid OTP' };
    }
  }

  async logout(): Promise<APIResponse<{ message: string }>> {
    try {
      const response: AxiosResponse = await this.api.post('/auth/logout');
      localStorage.removeItem('auth_token');
      localStorage.removeItem('washlink-auth-token');
      localStorage.removeItem('user');
      localStorage.removeItem('washlink-user');
      return { data: response.data };
    } catch (error: any) {
      localStorage.removeItem('auth_token');
      localStorage.removeItem('washlink-auth-token');
      localStorage.removeItem('user');
      localStorage.removeItem('washlink-user');
      return { error: error.response?.data?.detail || 'Logout failed' };
    }
  }

  async getCurrentUser(): Promise<APIResponse<User>> {
    try {
      const response: AxiosResponse = await this.api.get('/users/me');
      return { data: response.data };
    } catch (error: any) {
      return { error: error.response?.data?.detail || 'Failed to get user info' };
    }
  }

  // Items endpoints
  async getItems(category?: string): Promise<APIResponse<Item[]>> {
    try {
      const params = category ? { category } : {};
      const response: AxiosResponse = await this.api.get('/items/public', { params });
      return { data: response.data };
    } catch (error: any) {
      // If backend is not available, return demo data
      if (this.isAuthenticated() && (localStorage.getItem('washlink-auth-token') === 'demo-token')) {
        return { 
          data: [
            {
              id: 1,
              name: "Iron & Press",
              description: "Professional ironing and pressing service",
              price: 200.00,
              currency: "ETB",
              category: "Basic",
              is_active: true,
              estimated_time: "2-3 days",
              created_at: new Date().toISOString(),
              updated_at: new Date().toISOString()
            },
            {
              id: 2,
              name: "Wash & Fold",
              description: "Complete washing and folding service",
              price: 150.00,
              currency: "ETB",
              category: "Basic",
              is_active: true,
              estimated_time: "1-2 days",
              created_at: new Date().toISOString(),
              updated_at: new Date().toISOString()
            },
            {
              id: 3,
              name: "Dry Cleaning",
              description: "Professional dry cleaning for delicate items",
              price: 350.00,
              currency: "ETB",
              category: "Premium",
              is_active: true,
              estimated_time: "3-4 days",
              created_at: new Date().toISOString(),
              updated_at: new Date().toISOString()
            },
            {
              id: 4,
              name: "Express Service",
              description: "Same day laundry service",
              price: 400.00,
              currency: "ETB",
              category: "Express",
              is_active: true,
              estimated_time: "24 hours",
              created_at: new Date().toISOString(),
              updated_at: new Date().toISOString()
            }
          ]
        };
      }
      return { error: error.response?.data?.detail || 'Failed to fetch items' };
    }
  }

  // Orders endpoints
  async createOrder(data: CreateOrderRequest): Promise<APIResponse<Order>> {
    try {
      // Calculate total_amount if not provided
      if (!data.total_amount) {
        data.total_amount = data.items.reduce((total, item) => total + (item.price * item.quantity), 0);
      }
      
      const response: AxiosResponse = await this.api.post('/orders', data);
      return { data: response.data };
    } catch (error: any) {
      console.error('Order creation error:', error.response?.data);
      return { error: error.response?.data?.detail || 'Failed to create order' };
    }
  }

  async getMyOrders(skip = 0, limit = 100): Promise<APIResponse<Order[]>> {
    try {
      const response: AxiosResponse = await this.api.get('/orders/my-orders', {
        params: { skip, limit }
      });
      return { data: response.data };
    } catch (error: any) {
      // If backend is not available, return demo orders
      if (this.isAuthenticated() && (localStorage.getItem('washlink-auth-token') === 'demo-token')) {
        return { 
          data: [
            {
              id: "demo-order-1",
              user_id: "demo-user",
              pickup_address: "Demo Pickup Address, Addis Ababa",
              delivery_address: "Demo Delivery Address, Addis Ababa",
              status: OrderStatus.PENDING,
              total_amount: 350.00,
              currency: "ETB",
              payment_status: "pending",
              items: [
                {
                  product_id: "1",
                  category_id: 1,
                  quantity: 2,
                  price: 200.00,
                  service_type: "Standard"
                }
              ],
              notes: "Demo order for testing",
              created_at: new Date().toISOString(),
              updated_at: new Date().toISOString()
            },
            {
              id: "demo-order-2",
              user_id: "demo-user",
              pickup_address: "Another Demo Address, Addis Ababa",
              delivery_address: "Another Demo Delivery, Addis Ababa",
              status: OrderStatus.COMPLETED,
              total_amount: 150.00,
              currency: "ETB",
              payment_status: "paid",
              items: [
                {
                  product_id: "2",
                  category_id: 1,
                  quantity: 1,
                  price: 150.00,
                  service_type: "Standard"
                }
              ],
              notes: "Completed demo order",
              created_at: new Date(Date.now() - 86400000).toISOString(), // 1 day ago
              updated_at: new Date(Date.now() - 86400000).toISOString()
            }
          ]
        };
      }
      return { error: error.response?.data?.detail || 'Failed to fetch orders' };
    }
  }

  async getOrder(orderId: string): Promise<APIResponse<Order>> {
    try {
      const response: AxiosResponse = await this.api.get(`/orders/${orderId}`);
      return { data: response.data };
    } catch (error: any) {
      return { error: error.response?.data?.detail || 'Failed to fetch order' };
    }
  }

  async updateOrderStatus(orderId: string, status: OrderStatus): Promise<APIResponse<Order>> {
    try {
      const response: AxiosResponse = await this.api.patch(`/orders/${orderId}/status`, { status });
      return { data: response.data };
    } catch (error: any) {
      return { error: error.response?.data?.detail || 'Failed to update order status' };
    }
  }

  async cancelOrder(orderId: string, reason?: string): Promise<APIResponse<Order>> {
    try {
      const response: AxiosResponse = await this.api.patch(`/orders/${orderId}/cancel`, { reason });
      return { data: response.data };
    } catch (error: any) {
      return { error: error.response?.data?.detail || 'Failed to cancel order' };
    }
  }

  // Enhanced items fetching with real-time updates
  async getItemsByCategory(category: string): Promise<APIResponse<Item[]>> {
    try {
      const response: AxiosResponse = await this.api.get(`/items/category/${category}`);
      return { data: response.data };
    } catch (error: any) {
      return { error: error.response?.data?.detail || 'Failed to fetch items by category' };
    }
  }

  async searchItems(query: string): Promise<APIResponse<Item[]>> {
    try {
      const response: AxiosResponse = await this.api.get('/items/search', { 
        params: { q: query } 
      });
      return { data: response.data };
    } catch (error: any) {
      return { error: error.response?.data?.detail || 'Failed to search items' };
    }
  }

  // Cart methods removed - using local storage only

  // Utility methods
  isAuthenticated(): boolean {
    return !!localStorage.getItem('auth_token') || !!localStorage.getItem('washlink-auth-token');
  }

  getStoredUser(): User | null {
    const userStr = localStorage.getItem('user') || localStorage.getItem('washlink-user');
    return userStr ? JSON.parse(userStr) : null;
  }
}

export const apiService = new ApiService();
export default apiService;