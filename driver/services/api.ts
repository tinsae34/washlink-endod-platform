import axios, { AxiosInstance } from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';

const IS_DEVELOPMENT = true;

// Configure API base URL based on platform and environment
// For Android Emulator: use 10.0.2.2 (maps to host machine's localhost)
// For iOS Simulator: use localhost
// For Physical Device: use your computer's LAN IP (e.g., 192.168.1.50)
const getApiBaseUrl = () => {
  if (!IS_DEVELOPMENT) {
    return 'https://api.washlinnk.com/api/v1';
  }
  
  // Development mode
  if (Platform.OS === 'android') {
    // Android emulator - 10.0.2.2 maps to host's localhost
    return 'http://10.0.2.2:8000/api/v1';
  } else {
    // iOS simulator or web - use localhost
    return 'http://localhost:8000/api/v1';
  }
  
  // For physical device testing, uncomment and set your LAN IP:
  // return 'http://192.168.1.50:8000/api/v1';
};

const API_BASE_URL = getApiBaseUrl();

console.log('🌐 API running on:', API_BASE_URL);
console.log('📱 Platform:', Platform.OS);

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
  // Send phone_number as string to preserve leading zeros
  const requestData = {
    phone_number: data.phone_number.replace(/\D/g, '')
  };
  const response = await this.api.post('/drivers/request-otp', requestData);
  return response.data;
}
  async login(data: LoginRequest): Promise<LoginResponse> {
    // Send phone_number as string to preserve leading zeros
    const requestData = {
      phone_number: data.phone_number.replace(/\D/g, ''),
      otp: data.otp
    };
    
    const response = await this.api.post('/drivers/login', requestData);
    const { driver, access_token } = response.data;
    
    console.log('Login response data:', response.data);
    console.log('Driver data:', driver);
    console.log('Access token:', access_token);
    
    // Store user data and real JWT token
    await AsyncStorage.multiSet([
      ['user', JSON.stringify(driver)],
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

  // --- Orders for Driver ---
  async getDriverOrders(skip = 0, limit = 100): Promise<Order[]> {
    const response = await this.api.get<Order[]>('/drivers/driver-orders', {
      params: { skip, limit },
    });
    return response.data;
  }

  async updateOrderStatus(orderId: string, status: string): Promise<{ message: string }> {
    const response = await this.api.put(`/drivers/driver-orders/${orderId}/status`, { status });
    return response.data;
  }
}

export const apiService = new ApiService();