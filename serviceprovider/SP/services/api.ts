import axios, { AxiosInstance } from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

const IS_DEVELOPMENT = true;
const API_BASE_URL = IS_DEVELOPMENT
  ? 'https://api.washlinnk.com/api/v1'
  : 'https://api.washlinnk.com/api/v1';

console.log('API running on', API_BASE_URL);

export interface OrderItem {
  id: number;
  product_id: string;
  category_id: number;
  quantity: number;
  price: number;
  service_type: string;
}

export interface Order {
  id: string;
  user_id: string;
  provider_id?: string;
  driver_id?: string;
  status: string;
  total_amount: number;
  pickup_address: string;
  delivery_address: string;
  pickup_lat?: number;
  pickup_lng?: number;
  delivery_lat?: number;
  delivery_lng?: number;
  notes?: string;
  payment_method?: string;
  cash_on_delivery: boolean;
  created_at: string;
  updated_at?: string;
  accepted_at?: string;
  picked_up_at?: string;
  completed_at?: string;
  cancelled_at?: string;
  cancellation_reason?: string;
  items: OrderItem[];
}

export interface LoginRequest {
  phone_number: string;
  otp: string;
}

export interface User {
  id: string;
  full_name: string;
  email: string;
  phone_number: number;
  status: string;
  is_verified: boolean;
  rating?: number;
  total_orders_completed?: number;
}

export interface LoginResponse {
  message: string;
  access_token: string;
  token_type: string;
  provider: User;
}

export class ApiService {
  private api: AxiosInstance;

  constructor() {
    this.api = axios.create({
      baseURL: API_BASE_URL,
      headers: {
        'Content-Type': 'application/json',
      },
      timeout: 10000,
    });

    // Add auth token automatically
    this.api.interceptors.request.use(async (config) => {
      const token = await AsyncStorage.getItem('userToken');
      console.log('🔑 API Request Interceptor:');
      console.log('   URL:', config.url);
      console.log('   Token exists:', !!token);
      console.log('   Token preview:', token ? token.substring(0, 50) + '...' : 'None');
      
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
        console.log('   Authorization header set');
      } else {
        console.log('   No token found, request will be unauthenticated');
      }
      return config;
    });

    // Handle responses and errors
    this.api.interceptors.response.use(
      (response) => response,
      async (error) => {
        if (error.response?.status === 401) {
          // Token expired or invalid, clear storage
          await AsyncStorage.multiRemove(['user', 'userToken']);
        }
        return Promise.reject(error);
      }
    );
  }
// -- getting  the items and  fetching //

  // --- Auth ---
  async requestOtp(data: { phone_number: string }): Promise<{ message: string }> {
  // IMPORTANT: Make sure this URL matches your backend endpoint for sending OTPs
  // Convert phone_number to integer as expected by backend
  const requestData = {
    phone_number: parseInt(data.phone_number.replace(/\D/g, ''), 10)
  };
  const response = await this.api.post('/providers/request-otp', requestData);
  return response.data;
}
  async login(data: LoginRequest): Promise<LoginResponse> {
    // Convert phone_number to integer as expected by backend
    const requestData = {
      phone_number: parseInt(data.phone_number.replace(/\D/g, ''), 10),
      otp: data.otp
    };
    
    const response = await this.api.post('/providers/login', requestData);
    const { provider, access_token } = response.data;
    
    console.log('Login response data:', response.data);
    console.log('Provider data:', provider);
    console.log('Access token:', access_token);
    
    // Store user data and real JWT token
    await AsyncStorage.multiSet([
      ['user', JSON.stringify(provider)],
      ['userToken', access_token], // Store the actual JWT token
    ]);
    
    // Verify storage
    const storedUser = await AsyncStorage.getItem('user');
    const storedToken = await AsyncStorage.getItem('userToken');
    console.log('Stored user:', storedUser);
    console.log('Stored token:', storedToken ? 'Token stored' : 'No token');
    
    return response.data;
  }

  async logout() {
    await AsyncStorage.multiRemove(['user', 'userToken']);
  }

  async getCurrentUser(): Promise<User | null> {
    const stored = await AsyncStorage.getItem('user');
    return stored ? JSON.parse(stored) : null;
  }

  // --- Orders for Service Provider ---
  async getProviderOrders(skip = 0, limit = 100): Promise<Order[]> {
    const response = await this.api.get<Order[]>('/orders/provider-orders', {
      params: { skip, limit },
    });
    return response.data;
  }

  async updateOrderStatus(orderId: string, status: string): Promise<{ message: string }> {
    const response = await this.api.put(`/orders/provider-orders/${orderId}/status`, { status });
    return response.data;
  }
}

export const apiService = new ApiService();