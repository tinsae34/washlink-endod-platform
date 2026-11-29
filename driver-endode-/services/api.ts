import axios, { AxiosInstance } from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';

const IS_DEVELOPMENT = true;

// Configure API base URL
const getApiBaseUrl = () => {
  if (!IS_DEVELOPMENT) {
    return 'https://api.washlinnk.com/api/v1';
  }

  if (Platform.OS === 'android') return 'https://api.washlinnk.com/api/v1';
  return 'https://api.washlinnk.com/api/v1';
};

const API_BASE_URL = getApiBaseUrl();

console.log('🌐 API running on:', API_BASE_URL);
console.log('📱 Platform:', Platform.OS);

// --- Interfaces ---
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
  driver: User;
}

// --- ApiService ---
export class ApiService {
  private api: AxiosInstance;

  constructor() {
    this.api = axios.create({
      baseURL: API_BASE_URL,
      headers: { 'Content-Type': 'application/json' },
      timeout: 10000,
    });

    // Request interceptor to attach JWT token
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

    // Response interceptor to clear token if 401
    this.api.interceptors.response.use(
      (response) => response,
      async (error) => {
        if (error.response?.status === 401) {
          await AsyncStorage.multiRemove(['user', 'userToken']);
          console.log('Token expired or invalid, cleared storage');
        }
        return Promise.reject(error);
      }
    );
  }

  // --- Auth ---
  async requestOtp(data: { phone_number: string }): Promise<{ message: string }> {
    const requestData = { phone_number: data.phone_number.replace(/\D/g, '') };
    const response = await this.api.post('/drivers/request-otp', requestData);
    return response.data;
  }

  async login(data: LoginRequest): Promise<LoginResponse> {
    const requestData = {
      phone_number: data.phone_number.replace(/\D/g, ''),
      otp: data.otp,
    };

    const response = await this.api.post('/drivers/login', requestData);
    const { driver, access_token } = response.data;

    console.log('Login response data:', response.data);
    console.log('Driver data:', driver);
    console.log('Access token:', access_token);

    // Store user data and JWT token
    await AsyncStorage.multiSet([
      ['user', JSON.stringify(driver)],
      ['userToken', access_token], // Store the JWT token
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

  // --- Orders ---
  async getDriverOrders(skip = 0, limit = 100): Promise<Order[]> {
    const response = await this.api.get<Order[]>('/drivers/driver-orders', { params: { skip, limit } });
    return response.data;
  }

  async updateOrderStatus(orderId: string, status: string): Promise<{ message: string }> {
    const response = await this.api.put(`/drivers/driver-orders/${orderId}/status`, { status });
    return response.data;
  }
}

export const apiService = new ApiService();
