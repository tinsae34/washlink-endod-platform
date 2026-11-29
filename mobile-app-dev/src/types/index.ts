// Re-export types and constants from the API module to avoid duplication
export type {
  User,
  LoginRequest,
  OTPRequest,
  AuthResponse,
  Item,
  OrderItem,
  Order,
  CreateOrderRequest,
  APIResponse,
} from '../services/api';

export { OrderStatus } from '../services/api';