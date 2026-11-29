import axios from 'axios';
import type { AxiosInstance, AxiosResponse } from 'axios';

// Define all types to match backend API structure
interface User {
  id: string;
  email?: string;
  phone?: string;
  phone_number?: string;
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

interface OrderItemResponse {
  id: number;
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
  driver_id?: string;
  provider_id?: string;
  status: OrderStatus;
  total_amount: number;
  pickup_address: string;
  delivery_address: string;
  pickup_lat?: number;
  pickup_lng?: number;
  delivery_lat?: number;
  delivery_lng?: number;
  notes?: string;
  payment_method?: string;
  cash_on_delivery?: boolean;
  created_at: string;
  updated_at: string;
  accepted_at?: string;
  picked_up_at?: string;
  completed_at?: string;
  cancelled_at?: string;
  cancellation_reason?: string;
  items: OrderItemResponse[];
}

interface CreateOrderRequest {
  user_id?: string;
  pickup_address: string;
  delivery_address: string;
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

// Export types for use in other files
export type { User, Item, Order, OrderItem, OrderItemResponse, CreateOrderRequest };
export { OrderStatus };

class ApiService {
  private api: AxiosInstance;
  private baseURL: string;

  constructor() {
    // Use localhost for development, but allow override
    this.baseURL = process.env.NODE_ENV === 'production' 
      ? 'https://api.washlinnk.com/api/v1'
      : 'http://localhost:8000/api/v1';
      
    this.api = axios.create({
      baseURL: this.baseURL,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    // Request interceptor to add auth token
    this.api.interceptors.request.use(
      (config) => {
        const token = this.getToken();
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
          // Only auto-logout for specific endpoints to prevent frequent logouts
          const url = error.config?.url || '';
          
          if (url.includes('/users/me') || url.includes('/logout')) {
            console.log('Token expired, clearing auth data...');
            this.clearAuthData();
            // Don't redirect here, let the app handle it
          }
        }
        return Promise.reject(error);
      }
    );
  }

  private getToken(): string | null {
    return localStorage.getItem('auth_token') || localStorage.getItem('washlink-auth-token');
  }

  private setToken(token: string): void {
    localStorage.setItem('auth_token', token);
    localStorage.setItem('washlink-auth-token', token);
  }

  private clearAuthData(): void {
    localStorage.removeItem('auth_token');
    localStorage.removeItem('washlink-auth-token');
    localStorage.removeItem('user');
    localStorage.removeItem('washlink-user');
  }

  // Auth endpoints
  async requestOTP(data: OTPRequest): Promise<APIResponse<{ otp: string }>> {
    try {
      const response: AxiosResponse = await this.api.post('/auth/request-otp', data);
      return { data: response.data };
    } catch (error: any) {
      console.error('OTP request error:', error);
      return { error: error.response?.data?.detail || 'Failed to send OTP' };
    }
  }

  async verifyOTP(data: LoginRequest): Promise<APIResponse<AuthResponse>> {
    try {
      const response: AxiosResponse = await this.api.post('/auth/verify-otp', data);
      if (response.data.access_token) {
        this.setToken(response.data.access_token);
        localStorage.setItem('user', JSON.stringify(response.data.user));
        localStorage.setItem('washlink-user', JSON.stringify(response.data.user));
      }
      return { data: response.data };
    } catch (error: any) {
      console.error('OTP verification error:', error);
      return { error: error.response?.data?.detail || 'Invalid OTP' };
    }
  }

  async logout(): Promise<APIResponse<{ message: string }>> {
    try {
      const response: AxiosResponse = await this.api.post('/auth/logout');
      this.clearAuthData();
      return { data: response.data };
    } catch (error: any) {
      console.error('Logout error:', error);
      this.clearAuthData();
      return { error: error.response?.data?.detail || 'Logout failed' };
    }
  }

  async getCurrentUser(): Promise<APIResponse<User>> {
    try {
      const response: AxiosResponse = await this.api.get('/users/me');
      return { data: response.data };
    } catch (error: any) {
      console.error('Get current user error:', error);
      return { error: error.response?.data?.detail || 'Failed to get user info' };
    }
  }

  // Items endpoints - using backend API
  async getItems(category?: string): Promise<APIResponse<Item[]>> {
    try {
      const params = category ? { category } : {};
      const response: AxiosResponse = await this.api.get('/items/public', { params });
      return { data: response.data };
    } catch (error: any) {
      console.error('Get items error:', error);
      
      // Fallback to demo data if backend is not available
      if (!this.isAuthenticated()) {
        return this.getDemoItems();
      }
      
      return { error: error.response?.data?.detail || 'Failed to fetch items' };
    }
  }

  private getDemoItems(): APIResponse<Item[]> {
    return { 
      data: [
        {
          id: 1,
          name: "Wash & Fold",
          description: "Basic washing and folding service",
          price: 150.0,
          currency: "ETB",
          category: "Basic",
          is_active: true,
          estimated_time: "24 hours",
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        },
        {
          id: 2,
          name: "Iron & Press",
          description: "Professional ironing and pressing service",
          price: 200.00,
          currency: "ETB",
          category: "Premium",
          is_active: true,
          estimated_time: "24 hours",
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        },
        {
          id: 3,
          name: "Dry Clean",
          description: "Professional dry cleaning service",
          price: 300.0,
          currency: "ETB",
          category: "Premium",
          is_active: true,
          estimated_time: "48 hours",
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        },
        {
          id: 4,
          name: "Express Service",
          description: "Same day service for urgent orders",
          price: 500.0,
          currency: "ETB",
          category: "Express",
          is_active: true,
          estimated_time: "6 hours",
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        }
      ]
    };
  }

  // Orders endpoints
  async createOrder(data: CreateOrderRequest): Promise<APIResponse<Order>> {
    try {
      // Ensure total_amount is calculated if not provided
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
      console.error('Get orders error:', error);
      
      // Fallback to demo data if backend is not available and user is authenticated
      if (this.isAuthenticated()) {
        return this.getDemoOrders();
      }
      
      return { error: error.response?.data?.detail || 'Failed to fetch orders' };
    }
  }

  private getDemoOrders(): APIResponse<Order[]> {
    return { 
      data: [
        {
          id: "demo-order-1",
          user_id: "demo-user",
          pickup_address: "Demo Pickup Address, Addis Ababa",
          delivery_address: "Demo Delivery Address, Addis Ababa",
          status: "pending" as OrderStatus,
          total_amount: 350.00,
          payment_method: "cash",
          cash_on_delivery: true,
          items: [
            {
              id: 1,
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
        }
      ]
    };
  }

  async getOrder(orderId: string): Promise<APIResponse<Order>> {
    try {
      const response: AxiosResponse = await this.api.get(`/orders/${orderId}`);
      return { data: response.data };
    } catch (error: any) {
      console.error('Get order error:', error);
      return { error: error.response?.data?.detail || 'Failed to fetch order' };
    }
  }

  async updateOrderStatus(orderId: string, status: OrderStatus): Promise<APIResponse<any>> {
    try {
      const response: AxiosResponse = await this.api.put(`/orders/${orderId}/status`, { status });
      return { data: response.data };
    } catch (error: any) {
      console.error('Update order status error:', error);
      return { error: error.response?.data?.detail || 'Failed to update order status' };
    }
  }

  async cancelOrder(orderId: string, reason?: string): Promise<APIResponse<Order>> {
    try {
      const response: AxiosResponse = await this.api.delete(`/orders/${orderId}`, { 
        data: { reason } 
      });
      return { data: response.data };
    } catch (error: any) {
      console.error('Cancel order error:', error);
      return { error: error.response?.data?.detail || 'Failed to cancel order' };
    }
  }

  // Enhanced items fetching
  async getItemsByCategory(category: string): Promise<APIResponse<Item[]>> {
    try {
      const response: AxiosResponse = await this.api.get('/items/public', { 
        params: { category } 
      });
      return { data: response.data };
    } catch (error: any) {
      console.error('Get items by category error:', error);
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
      console.error('Search items error:', error);
      return { error: error.response?.data?.detail || 'Failed to search items' };
    }
  }

  // Utility methods
  isAuthenticated(): boolean {
    return !!this.getToken();
  }

  getStoredUser(): User | null {
    try {
      const userStr = localStorage.getItem('user') || localStorage.getItem('washlink-user');
      return userStr ? JSON.parse(userStr) : null;
    } catch (error) {
      console.error('Error parsing stored user:', error);
      return null;
    }
  }

  // Network status
  async checkConnection(): Promise<boolean> {
    try {
      await this.api.get('/health', { timeout: 5000 });
      return true;
    } catch {
      return false;
    }
  }

  async getBlogPosts(): Promise<APIResponse<Record<string, unknown>[]>> {
    try {
      const response: AxiosResponse = await this.api.get('/blog/public/posts');
      return { data: response.data };
    } catch (error: any) {
      return { error: error.response?.data?.detail || 'Failed to load news' };
    }
  }

  async getBlogPostBySlug(slug: string): Promise<APIResponse<Record<string, unknown>>> {
    try {
      const safe = encodeURIComponent(slug);
      const response: AxiosResponse = await this.api.get(`/blog/public/posts/${safe}`);
      return { data: response.data };
    } catch (error: any) {
      return { error: error.response?.data?.detail || 'Post not found' };
    }
  }

  async getPublicMeta(): Promise<APIResponse<{ telegram_bot_url?: string }>> {
    try {
      const response: AxiosResponse = await this.api.get('/meta/public');
      return { data: response.data };
    } catch {
      return { data: { telegram_bot_url: '' } };
    }
  }
}

export const apiService = new ApiService();
export default apiService;
