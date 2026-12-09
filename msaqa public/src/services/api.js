import axios from 'axios';
import config from '../config';

const API_BASE_URL = config.api.baseURL;
const UPLOADS_BASE_URL = config.api.uploadsURL;

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: config.api.timeout,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor for adding auth token
api.interceptors.request.use(
  (config) => {
    const user = localStorage.getItem('msaqa_user');
    if (user) {
      try {
        const userData = JSON.parse(user);
        if (userData.token) {
          config.headers.Authorization = `Bearer ${userData.token}`;
        }
      } catch (error) {
        console.error('Error parsing user data:', error);
      }
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor for handling errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    // Handle 401 Unauthorized
    if (error.response?.status === 401) {
      localStorage.removeItem('msaqa_user');
      window.location.href = '/auth';
    }
    return Promise.reject(error);
  }
);

// Helper function to get correct image URL
export const getImageUrl = (imagePath) => {
  if (!imagePath) return null;

  // If path already starts with http, return as is
  if (imagePath.startsWith('http')) {
    return imagePath;
  }

  // If path starts with /uploads, append to base URL
  if (imagePath.startsWith('/uploads')) {
    return `${UPLOADS_BASE_URL}${imagePath}`;
  }

  // If path doesn't start with /, add it
  if (!imagePath.startsWith('/')) {
    return `${UPLOADS_BASE_URL}/uploads/menu/${imagePath}`;
  }

  return `${UPLOADS_BASE_URL}${imagePath}`;
};

// User APIs
export const userAPI = {
  register: (userData) => api.post('/users/register', userData),
  getUsers: () => api.get('/users'),
  getTelegramUser: (telegramId) => api.get(`/users/telegram/${telegramId}`),
};

// Category APIs
export const categoryAPI = {
  getCategories: () => api.get('/categories'),
  getCategory: (id) => api.get(`/categories/${id}`),
};

// Menu APIs
export const menuAPI = {
  getMenu: () => api.get('/menu'),
  getMenuItem: (id) => api.get(`/menu/${id}`),
  uploadImage: (formData) => {
    return api.post('/menu/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
  },
};

// Order APIs
export const orderAPI = {
  // Create order with automatic Chapa payment initialization
  createOrder: (orderData) => api.post('/orders', orderData),

  // Payment-related endpoints
  verifyPayment: (orderId) => api.get(`/orders/${orderId}/verify-payment`),
  getPaymentStatus: (orderId) => api.get(`/orders/${orderId}/payment-status`),

  // Order management
  getOrders: () => api.get('/orders'),
  getUserOrders: (userId) => api.get(`/orders/user/${userId}`),
  getUserOrdersByPhone: (phone) => api.get(`/orders/phone/${phone}`),
  updateOrderStatus: (orderId, status) => api.put(`/orders/${orderId}/status`, { status }),
};

// Payment APIs (Chapa integration)
export const paymentAPI = {
  // Initialize payment and get Chapa checkout URL
  initializePayment: (paymentData) => api.post('/orders', paymentData),

  // Verify payment status
  verifyPayment: (orderId) => api.get(`/orders/${orderId}/verify-payment`),

  // Get payment status
  getPaymentStatus: (orderId) => api.get(`/orders/${orderId}/payment-status`),
};

export default api; 