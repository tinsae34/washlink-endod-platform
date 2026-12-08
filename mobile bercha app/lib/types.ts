// ─── Auth ───────────────────────────────────────────────────────────────────
export type UserRole = 'admin' | 'seller' | 'sales';

export interface AuthUser {
  role: UserRole;
  token: string;
  username?: string;
  shop?: Shop;
  salesUser?: SalesUser;
}

// ─── Shared ──────────────────────────────────────────────────────────────────
export interface Category {
  _id: string;
  name: string;
  description?: string;
  image?: string;
}

// ─── Admin types ─────────────────────────────────────────────────────────────
export interface AdminUser {
  token: string;
  username: string;
}

export interface AppUser {
  _id: string;
  phone: string;
  name: string;
  createdAt: string;
}

export interface MenuItem {
  _id: string;
  name: string;
  description?: string;
  price: number;
  category?: Category;
  image?: string;
  available: boolean;
  seller?: Shop;
}

export interface OrderItem {
  menu: MenuItem;
  quantity: number;
  price: number;
  seller?: string;
  sellerEarning?: number;
}

export interface Order {
  _id: string;
  user: AppUser;
  items: OrderItem[];
  address: string;
  totalAmount: number;
  currency?: string;
  status: string;
  payment: {
    payment_status: string;
    screenshot?: string;
    screenshotUploadedAt?: string;
    verifiedBy?: string;
    verifiedAt?: string;
    rejectionReason?: string;
  };
  assignedDriver?: string;
  createdAt: string;
}

export interface DeliveryDriver {
  _id: string;
  name: string;
  phone: string;
  status: string;
  createdAt: string;
}

export interface Ad {
  _id: string;
  title: string;
  description: string;
  images: string[];
  active: boolean;
  createdAt: string;
}

export interface Payout {
  _id: string;
  seller: Shop | string;
  amount: number;
  status: 'pending' | 'completed' | 'failed';
  processedAt?: string;
  reference?: string;
  notes?: string;
  processedBy?: string;
  createdAt: string;
}

// ─── Seller types ─────────────────────────────────────────────────────────────
export interface Seller {
  token: string;
  shop: Shop;
}

export interface Shop {
  _id: string;
  name: string;
  location: {
    address: string;
    city: string;
    coordinates?: {
      latitude: number;
      longitude: number;
    };
  };
  phone: string;
  email?: string;
  isActive: boolean;
  manager: {
    username: string;
    fullName: string;
  };
  bankAccount?: {
    holderName: string;
    bankName: string;
    accountNumber: string;
  };
  totalEarnings?: number;
  pendingPayout?: number;
  paidOut?: number;
  createdAt: string;
}

export interface Product {
  _id: string;
  name: string;
  description?: string;
  price: number;
  category?: Category;
  image?: string;
  available: boolean;
  seller: string;
  createdAt: string;
}

export interface StockItem {
  _id: string;
  shop: string;
  menu: {
    _id: string;
    name: string;
    price: number;
  };
  inStock: boolean;
  quantity: number;
  lastUpdated: string;
  updatedBy: string;
}

export interface Earnings {
  shopName: string;
  totalEarnings: number;
  pendingPayout: number;
  paidOut: number;
  hasBankAccount: boolean;
  bankAccount?: { holderName: string; bankName: string; accountNumber: string };
}

// ─── Sales types ──────────────────────────────────────────────────────────────
export interface SalesUser {
  _id: string;
  username: string;
  fullName: string;
  phone: string;
  email?: string;
  isActive: boolean;
  registrationCount: number;
  approvedCount: number;
  totalEarnings: number;
  pendingWithdrawal: number;
  paidOut: number;
  commissionPerSeller: number;
  createdAt: string;
}

export interface SellerRegistration {
  _id: string;
  salesUser: SalesUser | string;
  shopName: string;
  managerName: string;
  phone: string;
  email?: string;
  location: { city: string; address: string };
  notes?: string;
  status: 'pending' | 'approved' | 'rejected';
  approvedAt?: string;
  rejectionReason?: string;
  shopId?: string;
  createdAt: string;
}

export interface WithdrawalRequest {
  _id: string;
  salesUser: SalesUser | string;
  amount: number;
  reason?: string;
  status: 'pending' | 'approved' | 'rejected' | 'paid';
  approvedAt?: string;
  paidAt?: string;
  paymentFile?: string;
  rejectionReason?: string;
  reference?: string;
  createdAt: string;
}

export interface SalesDashboard {
  totalRegistrations: number;
  pendingRegistrations: number;
  approvedRegistrations: number;
  rejectedRegistrations: number;
  pendingWithdrawals: number;
  totalEarnings: number;
  pendingWithdrawal: number;
  paidOut: number;
}
