// API Configuration
const API_BASE_URL = 'https://api.msaqa.com/api';

// Types
export interface Shop {
  _id: string;
  name: string;
  location: {
    address: string;
    city: string;
    coordinates: {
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
  createdAt: string;
}

export interface MenuItem {
  _id: string;
  name: string;
  description: string;
  price: number;
  category: {
    _id: string;
    name: string;
  };
  image: string;
  available: boolean;
}

export interface ShopStock {
  _id: string;
  shop: string;
  menu: MenuItem;
  inStock: boolean;
  quantity: number;
  lastUpdated: string;
  updatedBy: string;
}

export interface LoginResponse {
  token: string;
  shop: Shop;
}

// API Functions
class ShopAPI {
  private token: string | null = null;

  setToken(token: string) {
    this.token = token;
  }

  clearToken() {
    this.token = null;
  }

  private async request(endpoint: string, options: RequestInit = {}) {
    const headers: HeadersInit = {
      'Content-Type': 'application/json',
      ...options.headers,
    };

    if (this.token) {
      headers['Authorization'] = `Bearer ${this.token}`;
    }

    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      headers,
    });

    if (!response.ok) {
      const error = await response.json().catch(() => ({ message: 'Request failed' }));
      throw new Error(error.message || `HTTP ${response.status}`);
    }

    return response.json();
  }

  // Authentication
  async login(username: string, password: string): Promise<LoginResponse> {
    const data = await this.request('/shops/login', {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    });
    this.setToken(data.token);
    return data;
  }

  // Menu Items
  async getMenuItems(): Promise<MenuItem[]> {
    return this.request('/menu');
  }

  // Shop Stock Management
  async getMyInventory(): Promise<ShopStock[]> {
    return this.request('/shops/inventory/my-stock');
  }

  async updateStock(menuId: string, inStock: boolean, quantity: number): Promise<ShopStock> {
    return this.request(`/shops/stock/${menuId}`, {
      method: 'PUT',
      body: JSON.stringify({ inStock, quantity }),
    });
  }

  async bulkUpdateStock(updates: Array<{ menuId: string; inStock: boolean; quantity: number }>) {
    return this.request('/shops/stock/bulk-update', {
      method: 'POST',
      body: JSON.stringify({ updates }),
    });
  }

  // Get shops that have a specific menu item
  async getAvailableShops(menuId: string): Promise<ShopStock[]> {
    return this.request(`/shops/menu/${menuId}/available-shops`);
  }

  // Search shops by location
  async searchShopsByLocation(city?: string, menuId?: string) {
    const params = new URLSearchParams();
    if (city) params.append('city', city);
    if (menuId) params.append('menuId', menuId);
    
    return this.request(`/shops/search/by-location?${params.toString()}`);
  }

  // Get image URL
  getImageUrl(path: string): string {
    if (!path) return '';
    if (path.startsWith('http')) return path;
    return `https://api.msaqa.com${path}`;
  }
}

export const shopAPI = new ShopAPI();
