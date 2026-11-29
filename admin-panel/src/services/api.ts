// Use the correct API base URL based on environment
export const getApiBaseUrl = (): string => {
  if (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') {
    return 'http://localhost:8000/api/v1';
  }
  return 'https://api.washlinnk.com/api/v1';
};

const API_BASE_URL = getApiBaseUrl();

// Generic API request function
const apiRequest = async (
  endpoint: string,
  options: RequestInit = {}
): Promise<any> => {
  // Remove any double slashes and ensure clean URL
  const cleanEndpoint = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;
  const url = `${API_BASE_URL}${cleanEndpoint}`;

  const isFormData = options.body instanceof FormData;
  const baseHeaders: Record<string, string> = {
    Accept: 'application/json',
    ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
    ...((options.headers as Record<string, string> | undefined) || {}),
  };

  const config: RequestInit = {
    ...options,
    credentials: 'include', // Always send cookies
    headers: baseHeaders,
  };

  try {
    const response = await fetch(url, config);
    if (response.status === 401) {
      throw new Error('Authentication failed. Please log in again.');
    }
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({
        message: `Request failed with status ${response.status}`
      }));

      let errorMessage = `HTTP error! status: ${response.status}`;

      // Handle complex validation errors (often in `detail` array)
      if (errorData.detail && Array.isArray(errorData.detail)) {
        errorMessage = errorData.detail
          .map((err: any) => `${err.loc ? err.loc[err.loc.length - 1] : 'Error'}: ${err.msg}`)
          .join('; ');
      }
      // Handle simpler string detail
      else if (typeof errorData.detail === 'string') {
        errorMessage = errorData.detail;
      }
      // Fallback for other common error shapes
      else if (errorData.message) {
        errorMessage = errorData.message;
      }

      throw new Error(errorMessage);
    }
    return await response.json();
  } catch (error) {
    console.error('API request failed:', error);
    throw error;
  }
};

// Auth API
export const authAPI = {
  login: async (email: string, password: string) => {
    const response = await apiRequest('/auth/admin/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    return response;
  },
  logout: async () => {
    await apiRequest('/auth/logout', { method: 'POST' });
  },
  getCurrentUser: () => {
    return apiRequest('/auth/me');
  },
};

// Users API
export const usersAPI = {
  getAll: (params?: { role?: string; skip?: number; limit?: number }) => {
    const searchParams = new URLSearchParams();
    if (params?.role) searchParams.append('role', params.role);
    if (params?.skip) searchParams.append('skip', params.skip.toString());
    if (params?.limit) searchParams.append('limit', params.limit.toString());

    return apiRequest(`/users${params ? `?${searchParams}` : ''}`);
  },

  getById: (id: number) => {
    return apiRequest(`/users/${id}`);
  },

  updateRole: (id: number | string, role: string) => {
    return apiRequest(`/users/${id}/role`, {
      method: 'PUT',
      body: JSON.stringify({ new_role: role }),
    });
  },

  delete: (id: number | string) => {
    return apiRequest(`/users/${id}`, {
      method: 'DELETE',
    });
  },

  create: (data: any) => {
    return apiRequest('/users', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  getSalesStats: (id: string | number) => {
    return apiRequest(`/users/${id}/sales-stats`);
  },
};

// Service Providers API
export const providersAPI = {
  getAll: (params?: { status?: string; approval_status?: string; skip?: number; limit?: number }) => {
    const searchParams = new URLSearchParams();
    if (params?.status) searchParams.append('status', params.status);
    if (params?.approval_status) searchParams.append('approval_status', params.approval_status);
    if (params?.skip) searchParams.append('skip', params.skip.toString());
    if (params?.limit) searchParams.append('limit', params.limit.toString());

    return apiRequest(`/providers${params ? `?${searchParams}` : ''}`);
  },

  getById: (id: number) => {
    return apiRequest(`/providers/${id}`);
  },

  create: async (data: FormData) => {
    return apiRequest('/providers', {
      method: 'POST',
      body: data,
    });
  },

  update: async (id: number, data: FormData) => {
    return apiRequest(`/providers/${id}`, {
      method: 'PUT',
      body: data,
    });
  },

  delete: (id: number) => {
    return apiRequest(`/providers/${id}`, {
      method: 'DELETE',
    });
  },

  getStats: () => {
    return apiRequest('/providers/stats/summary');
  },

  approve: (id: number, data: { approval_status: string; rejection_reason?: string }) => {
    return apiRequest(`/providers/${id}/approve`, {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },
};

// Drivers API
export const driversAPI = {
  getAll: () => {
    return apiRequest('/drivers');
  },

  create: (data: any) => {
    return apiRequest('/drivers', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  update: (id: string | number, data: any) => {
    return apiRequest(`/drivers/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  },

  approve: (id: string | number, data: { approval_status: string; rejection_reason?: string }) => {
    return apiRequest(`/drivers/${id}/approve`, {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  delete: (id: string | number) => {
    return apiRequest(`/drivers/${id}`, {
      method: 'DELETE',
    });
  },
};

// Items/Services API
export const itemsAPI = {
  getAll: (params?: { category?: string; is_active?: boolean; skip?: number; limit?: number }) => {
    const searchParams = new URLSearchParams();
    if (params?.category) searchParams.append('category', params.category);
    if (params?.is_active !== undefined) searchParams.append('is_active', params.is_active.toString());
    if (params?.skip) searchParams.append('skip', params.skip.toString());
    if (params?.limit) searchParams.append('limit', params.limit.toString());

    return apiRequest(`/items${params ? `?${searchParams}` : ''}`);
  },

  getById: (id: number) => {
    return apiRequest(`/items/${id}`);
  },

  create: async (data: FormData) => {
    return apiRequest('/items', {
      method: 'POST',
      body: data,
    });
  },

  update: async (id: number, data: FormData) => {
    return apiRequest(`/items/${id}`, {
      method: 'PUT',
      body: data,
    });
  },

  delete: (id: number) => {
    return apiRequest(`/items/${id}`, {
      method: 'DELETE',
    });
  },

  getCategories: () => {
    return apiRequest('/items/categories/list');
  },

  getStats: () => {
    return apiRequest('/items/stats/summary');
  },
};

// Orders API
export const ordersAPI = {
  getAll: (params?: { status?: string; skip?: number; limit?: number }) => {
    const searchParams = new URLSearchParams();
    if (params?.status) searchParams.append('status', params.status);
    if (params?.skip) searchParams.append('skip', params.skip.toString());
    if (params?.limit) searchParams.append('limit', params.limit.toString());

    return apiRequest(`/orders${params ? `?${searchParams}` : ''}`);
  },

  getById: (id: number) => {
    return apiRequest(`/orders/${id}`);
  },

  updateStatus: (id: number, status: string) => {
    return apiRequest(`/orders/${id}/status`, {
      method: 'PUT',
      body: JSON.stringify({ status }),
    });
  },

  // ADDED: Function to assign a provider and driver to an order
  assign: (id: number, providerId: string | number, driverId: string | number) => {
    return apiRequest(`/orders/${id}/assign`, {
      method: 'PUT',
      body: JSON.stringify({
        provider_id: providerId,
        driver_id: driverId,
      }),
    });
  },

  // ADDED: Function to create order for customer (admin only)
  createForCustomer: (orderData: any) => {
    return apiRequest('/orders/admin/create', {
      method: 'POST',
      body: JSON.stringify(orderData),
    });
  },
};

// Analytics API
export const analyticsAPI = {
  getDashboardStats: () => {
    return apiRequest('/analytics/dashboard');
  },

  getRevenueStats: (period: string) => {
    return apiRequest(`/analytics/revenue?period=${period}`);
  },

  getOrderStats: (period: string) => {
    return apiRequest(`/analytics/orders?period=${period}`);
  },
};

// Payments API
export const paymentsAPI = {
  getPaymentMethods: () => {
    return apiRequest('/payments/methods');
  },

  getTransactions: (params?: { status?: string; skip?: number; limit?: number }) => {
    const searchParams = new URLSearchParams();
    if (params?.status) searchParams.append('status', params.status);
    if (params?.skip) searchParams.append('skip', params.skip.toString());
    if (params?.limit) searchParams.append('limit', params.limit.toString());

    return apiRequest(`/payments/transactions${params ? `?${searchParams}` : ''}`);
  },

  initiatePayment: (paymentData: any) => {
    return apiRequest('/payments/initiate', {
      method: 'POST',
      body: JSON.stringify(paymentData),
    });
  },
};

// Notifications API
export const notificationsAPI = {
  getAll: (params?: { unread_only?: boolean; skip?: number; limit?: number }) => {
    const searchParams = new URLSearchParams();
    if (params?.unread_only !== undefined) searchParams.append('unread_only', params.unread_only.toString());
    if (params?.skip) searchParams.append('skip', params.skip.toString());
    if (params?.limit) searchParams.append('limit', params.limit.toString());

    return apiRequest(`/notifications${params ? `?${searchParams}` : ''}`);
  },

  getUnreadCount: () => {
    return apiRequest('/notifications/unread-count');
  },

  markAsRead: (id: number) => {
    return apiRequest(`/notifications/${id}/read`, {
      method: 'PUT'
    });
  },

  markAllAsRead: () => {
    return apiRequest('/notifications/mark-all-read', {
      method: 'PUT'
    });
  },

  delete: (id: number) => {
    return apiRequest(`/notifications/${id}`, {
      method: 'DELETE'
    });
  },
};

// Bulk Messages API
export const bulkMessagesAPI = {
  send: async (message: string, target: 'users' | 'service_providers' | 'all') => {
    return apiRequest('/bulk-messages/send', {
      method: 'POST',
      body: JSON.stringify({ message, target }),
    });
  },
};

// Subscription Packages API
export const subscriptionPackagesAPI = {
  getAll: () => {
    return apiRequest('/subscriptions/packages');
  },

  create: (data: any) => {
    const formData = new FormData();
    formData.append('name', data.name);
    formData.append('price', data.price.toString());
    if (data.description) formData.append('description', data.description);
    formData.append('currency', data.currency || 'ETB');
    formData.append('duration_days', data.duration_days.toString());
    formData.append('max_daily_orders', data.max_daily_posts.toString());
    formData.append('commission_rate', data.commission_rate.toString());
    if (data.is_popular !== undefined) formData.append('is_popular', data.is_popular.toString());

    return apiRequest('/subscriptions/packages', {
      method: 'POST',
      body: formData,
    });
  },

  update: (id: string, data: any) => {
    const formData = new FormData();
    if (data.name) formData.append('name', data.name);
    if (data.description) formData.append('description', data.description);
    if (data.price !== undefined) formData.append('price', data.price.toString());
    if (data.currency) formData.append('currency', data.currency);
    if (data.duration_days !== undefined) formData.append('duration_days', data.duration_days.toString());
    if (data.max_daily_posts !== undefined) formData.append('max_daily_orders', data.max_daily_posts.toString());
    if (data.commission_rate !== undefined) formData.append('commission_rate', data.commission_rate.toString());
    if (data.is_active !== undefined) formData.append('is_active', data.is_active.toString());
    if (data.is_popular !== undefined) formData.append('is_popular', data.is_popular.toString());

    return apiRequest(`/subscriptions/packages/${id}`, {
      method: 'PUT',
      body: formData,
    });
  },

  delete: (id: string) => {
    return apiRequest(`/subscriptions/packages/${id}`, {
      method: 'DELETE',
    });
  }
};

// Premium Providers API
export const premiumProvidersAPI = {
  getAll: (params?: { skip?: number; limit?: number; monetization_type?: string }) => {
    const searchParams = new URLSearchParams();
    if (params?.skip) searchParams.append('skip', params.skip.toString());
    if (params?.limit) searchParams.append('limit', params.limit.toString());
    if (params?.monetization_type) searchParams.append('monetization_type', params.monetization_type);
    return apiRequest(`/premium-providers${params ? `?${searchParams}` : ''}`);
  },

  getById: (id: string) => {
    return apiRequest(`/premium-providers/${id}`);
  },

  getMonetizationStatus: (id: string) => {
    return apiRequest(`/premium-providers/${id}/monetization-status`);
  },

  canPostServices: (id: string) => {
    return apiRequest(`/premium-providers/${id}/can-post-services`);
  },

  setMonetizationType: (id: string, monetizationType: 'subscription' | 'commission', commissionRate?: number) => {
    const formData = new FormData();
    formData.append('monetization_type', monetizationType);
    if (monetizationType === 'commission' && commissionRate !== undefined) {
      formData.append('commission_rate', (commissionRate / 100).toString()); // Convert percentage to decimal
    }
    return apiRequest(`/premium-providers/${id}/set-monetization`, {
      method: 'POST',
      body: formData,
    });
  },

  approve: (id: string, data: { approval_status: string; rejection_reason?: string }) => {
    return apiRequest(`/premium-providers/${id}/approve`, {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  create: (data: FormData) => {
    return apiRequest('/premium-providers/', {
      method: 'POST',
      body: data,
    });
  },

  update: (id: string, data: FormData) => {
    return apiRequest(`/premium-providers/${id}`, {
      method: 'PUT',
      body: data,
    });
  },

  /**
   * Same endpoint the mobile app uses: providers whose active services map to this category
   * (via subcategory → category). Public route; optional lat/lng apply radius_km filter.
   */
  getPublicNearbyByCategory: (params: {
    category_id: string;
    latitude?: number;
    longitude?: number;
    radius_km?: number;
    limit?: number;
  }) => {
    const searchParams = new URLSearchParams();
    searchParams.append('category_id', params.category_id);
    if (params.latitude != null && Number.isFinite(params.latitude)) {
      searchParams.append('latitude', String(params.latitude));
    }
    if (params.longitude != null && Number.isFinite(params.longitude)) {
      searchParams.append('longitude', String(params.longitude));
    }
    if (params.radius_km != null && params.radius_km > 0) {
      searchParams.append('radius_km', String(params.radius_km));
    }
    if (params.limit != null && params.limit > 0) {
      searchParams.append('limit', String(params.limit));
    }
    return apiRequest(`/premium-providers/public/nearby-services?${searchParams}`);
  },
};

// Service Categories API
export const serviceCategoriesAPI = {
  // Get all categories with subcategories (admin)
  getAll: (params?: { is_active?: boolean; skip?: number; limit?: number }) => {
    const searchParams = new URLSearchParams();
    if (params?.is_active !== undefined) searchParams.append('is_active', params.is_active.toString());
    if (params?.skip) searchParams.append('skip', params.skip.toString());
    if (params?.limit) searchParams.append('limit', params.limit.toString());
    return apiRequest(`/service-categories${params ? `?${searchParams}` : ''}`);
  },

  // Get public categories (for dropdown selection)
  getPublic: () => {
    return apiRequest('/service-categories/public');
  },

  // Get single category
  getById: (id: string) => {
    return apiRequest(`/service-categories/${id}`);
  },

  // Create category
  create: (data: { name: string; name_am?: string; description?: string; description_am?: string; icon?: string; color?: string; display_order?: number; is_active?: boolean }) => {
    const formData = new FormData();
    formData.append('name', data.name);
    if (data.name_am) formData.append('name_am', data.name_am);
    if (data.description) formData.append('description', data.description);
    if (data.description_am) formData.append('description_am', data.description_am);
    if (data.icon) formData.append('icon', data.icon);
    if (data.color) formData.append('color', data.color);
    if (data.display_order !== undefined) formData.append('display_order', data.display_order.toString());
    if (data.is_active !== undefined) formData.append('is_active', data.is_active.toString());

    return apiRequest('/service-categories', {
      method: 'POST',
      body: formData,
    });
  },

  // Update category
  update: (id: string, data: { name?: string; name_am?: string; description?: string; description_am?: string; icon?: string; color?: string; display_order?: number; is_active?: boolean }) => {
    const formData = new FormData();
    if (data.name) formData.append('name', data.name);
    if (data.name_am) formData.append('name_am', data.name_am);
    if (data.description) formData.append('description', data.description);
    if (data.description_am) formData.append('description_am', data.description_am);
    if (data.icon) formData.append('icon', data.icon);
    if (data.color) formData.append('color', data.color);
    if (data.display_order !== undefined) formData.append('display_order', data.display_order.toString());
    if (data.is_active !== undefined) formData.append('is_active', data.is_active.toString());

    return apiRequest(`/service-categories/${id}`, {
      method: 'PUT',
      body: formData,
    });
  },

  // Delete category
  delete: (id: string) => {
    return apiRequest(`/service-categories/${id}`, {
      method: 'DELETE',
    });
  },

  // --- Subcategories ---

  // Get all subcategories
  getAllSubcategories: (params?: { category_id?: string; is_active?: boolean; skip?: number; limit?: number }) => {
    const searchParams = new URLSearchParams();
    if (params?.category_id) searchParams.append('category_id', params.category_id);
    if (params?.is_active !== undefined) searchParams.append('is_active', params.is_active.toString());
    if (params?.skip) searchParams.append('skip', params.skip.toString());
    if (params?.limit) searchParams.append('limit', params.limit.toString());
    return apiRequest(`/service-categories/subcategories/all${params ? `?${searchParams}` : ''}`);
  },

  // Create subcategory
  createSubcategory: (data: { name: string; name_am?: string; description?: string; description_am?: string; category_id: string; icon?: string; display_order?: number; is_active?: boolean }) => {
    const formData = new FormData();
    formData.append('name', data.name);
    formData.append('category_id', data.category_id);
    if (data.name_am) formData.append('name_am', data.name_am);
    if (data.description) formData.append('description', data.description);
    if (data.description_am) formData.append('description_am', data.description_am);
    if (data.icon) formData.append('icon', data.icon);
    if (data.display_order !== undefined) formData.append('display_order', data.display_order.toString());
    if (data.is_active !== undefined) formData.append('is_active', data.is_active.toString());

    return apiRequest('/service-categories/subcategories', {
      method: 'POST',
      body: formData,
    });
  },

  // Update subcategory
  updateSubcategory: (id: string, data: { name?: string; name_am?: string; description?: string; description_am?: string; category_id?: string; icon?: string; display_order?: number; is_active?: boolean }) => {
    const formData = new FormData();
    if (data.name) formData.append('name', data.name);
    if (data.name_am) formData.append('name_am', data.name_am);
    if (data.description) formData.append('description', data.description);
    if (data.description_am) formData.append('description_am', data.description_am);
    if (data.category_id) formData.append('category_id', data.category_id);
    if (data.icon) formData.append('icon', data.icon);
    if (data.display_order !== undefined) formData.append('display_order', data.display_order.toString());
    if (data.is_active !== undefined) formData.append('is_active', data.is_active.toString());

    return apiRequest(`/service-categories/subcategories/${id}`, {
      method: 'PUT',
      body: formData,
    });
  },

  // Delete subcategory
  deleteSubcategory: (id: string) => {
    return apiRequest(`/service-categories/subcategories/${id}`, {
      method: 'DELETE',
    });
  },
};

// Provider Self-Service API (for premium_provider role)
export const providerSelfAPI = {
  _getProviderId: (): string => {
    const id = localStorage.getItem('provider_id');
    if (!id) throw new Error('Provider ID not found. Please log in again.');
    return id;
  },

  getMyProfile: () => {
    const id = providerSelfAPI._getProviderId();
    return apiRequest(`/premium-providers/${id}`);
  },

  updateMyProfile: (data: FormData) => {
    const id = providerSelfAPI._getProviderId();
    return apiRequest(`/premium-providers/${id}`, {
      method: 'PUT',
      body: data,
    });
  },

  getMonetizationStatus: () => {
    const id = providerSelfAPI._getProviderId();
    return apiRequest(`/premium-providers/${id}/monetization-status`);
  },

  getMyStaffMembers: () => {
    const id = providerSelfAPI._getProviderId();
    return apiRequest(`/premium-providers/${id}/staff-members`);
  },

  addMyStaffMember: (payload: { full_name: string; phone: string; role: string; is_active: boolean }) => {
    const id = providerSelfAPI._getProviderId();
    return apiRequest(`/premium-providers/${id}/staff-members`, {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  updateMyStaffMember: (staffId: string, payload: { full_name: string; phone: string; role: string; is_active: boolean }) => {
    const id = providerSelfAPI._getProviderId();
    return apiRequest(`/premium-providers/${id}/staff-members/${staffId}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
  },

  deleteMyStaffMember: (staffId: string) => {
    const id = providerSelfAPI._getProviderId();
    return apiRequest(`/premium-providers/${id}/staff-members/${staffId}`, {
      method: 'DELETE',
    });
  },

  canPostServices: () => {
    const id = providerSelfAPI._getProviderId();
    return apiRequest(`/premium-providers/${id}/can-post-services`);
  },

  // Get provider's orders
  getMyOrders: (params?: { status?: string; skip?: number; limit?: number }) => {
    const id = providerSelfAPI._getProviderId();
    const searchParams = new URLSearchParams();
    searchParams.append('service_provider_id', id);
    if (params?.status) searchParams.append('status', params.status);
    if (params?.skip) searchParams.append('skip', params.skip.toString());
    if (params?.limit) searchParams.append('limit', params.limit.toString());
    return apiRequest(`/orders?${searchParams}`);
  },

  // Update order status
  updateOrderStatus: (orderId: string, status: string) => {
    return apiRequest(`/orders/${orderId}/status`, {
      method: 'PUT',
      body: JSON.stringify({ status }),
    });
  },
};

// Staff Management API
export const staffAPI = {
  getAll: (params?: { status?: string; department_id?: string; store_id?: string; staff_role?: string; employment_type?: string; skip?: number; limit?: number }) => {
    const searchParams = new URLSearchParams();
    if (params?.status) searchParams.append('status', params.status);
    if (params?.department_id) searchParams.append('department_id', params.department_id);
    if (params?.store_id) searchParams.append('store_id', params.store_id);
    if (params?.staff_role) searchParams.append('staff_role', params.staff_role);
    if (params?.employment_type) searchParams.append('employment_type', params.employment_type);
    if (params?.skip) searchParams.append('skip', params.skip.toString());
    if (params?.limit) searchParams.append('limit', params.limit.toString());
    return apiRequest(`/staff?${searchParams}`);
  },
  getById: (id: string) => apiRequest(`/staff/${id}`),
  getStats: () => apiRequest('/staff/stats'),
  create: (data: FormData) => apiRequest('/staff', { method: 'POST', body: data }),
  update: (id: string, data: FormData) => apiRequest(`/staff/${id}`, { method: 'PUT', body: data }),
  delete: (id: string) => apiRequest(`/staff/${id}`, { method: 'DELETE' }),

  // Departments
  getDepartments: (params?: { is_active?: boolean; store_id?: string }) => {
    const searchParams = new URLSearchParams();
    if (params?.is_active !== undefined) searchParams.append('is_active', params.is_active.toString());
    if (params?.store_id) searchParams.append('store_id', params.store_id);
    return apiRequest(`/staff/departments?${searchParams}`);
  },
  createDepartment: (data: FormData) => apiRequest('/staff/departments', { method: 'POST', body: data }),
  updateDepartment: (id: string, data: FormData) => apiRequest(`/staff/departments/${id}`, { method: 'PUT', body: data }),
  deleteDepartment: (id: string) => apiRequest(`/staff/departments/${id}`, { method: 'DELETE' }),

  // Attendance
  getAttendance: (params?: { staff_id?: string; store_id?: string; status?: string; date_from?: string; date_to?: string }) => {
    const searchParams = new URLSearchParams();
    if (params?.staff_id) searchParams.append('staff_id', params.staff_id);
    if (params?.store_id) searchParams.append('store_id', params.store_id);
    if (params?.status) searchParams.append('status', params.status);
    if (params?.date_from) searchParams.append('date_from', params.date_from);
    if (params?.date_to) searchParams.append('date_to', params.date_to);
    return apiRequest(`/staff/attendance/list?${searchParams}`);
  },
  createAttendance: (data: FormData) => apiRequest('/staff/attendance', { method: 'POST', body: data }),

  // Payroll
  getPayroll: (params?: { staff_id?: string; store_id?: string; department_id?: string; status?: string }) => {
    const searchParams = new URLSearchParams();
    if (params?.staff_id) searchParams.append('staff_id', params.staff_id);
    if (params?.store_id) searchParams.append('store_id', params.store_id);
    if (params?.department_id) searchParams.append('department_id', params.department_id);
    if (params?.status) searchParams.append('status', params.status);
    return apiRequest(`/staff/payroll/list?${searchParams}`);
  },
  generatePayroll: (data: FormData) => apiRequest('/staff/payroll/generate', { method: 'POST', body: data }),
  updatePayrollStatus: (id: string, data: FormData) => apiRequest(`/staff/payroll/${id}/status`, { method: 'PUT', body: data }),
  getPayrollSummary: (params?: { period_start?: string; period_end?: string; store_id?: string }) => {
    const searchParams = new URLSearchParams();
    if (params?.period_start) searchParams.append('period_start', params.period_start);
    if (params?.period_end) searchParams.append('period_end', params.period_end);
    if (params?.store_id) searchParams.append('store_id', params.store_id);
    return apiRequest(`/staff/payroll/summary?${searchParams}`);
  },
};

// Store Management API
export const storesAPI = {
  getAll: (params?: { status?: string; city?: string; skip?: number; limit?: number }) => {
    const searchParams = new URLSearchParams();
    if (params?.status) searchParams.append('status', params.status);
    if (params?.city) searchParams.append('city', params.city);
    if (params?.skip) searchParams.append('skip', params.skip.toString());
    if (params?.limit) searchParams.append('limit', params.limit.toString());
    return apiRequest(`/stores?${searchParams}`);
  },
  getById: (id: string) => apiRequest(`/stores/${id}`),
  getStats: () => apiRequest('/stores/stats'),
  create: (data: FormData) => apiRequest('/stores', { method: 'POST', body: data }),
  update: (id: string, data: FormData) => apiRequest(`/stores/${id}`, { method: 'PUT', body: data }),
  delete: (id: string) => apiRequest(`/stores/${id}`, { method: 'DELETE' }),
};

// Financial Management API
export const financialAPI = {
  getDashboard: (params?: { store_id?: string; period?: string }) => {
    const searchParams = new URLSearchParams();
    if (params?.store_id) searchParams.append('store_id', params.store_id);
    if (params?.period) searchParams.append('period', params.period);
    return apiRequest(`/financial/dashboard?${searchParams}`);
  },

  // Expenses
  getExpenses: (params?: { store_id?: string; department_id?: string; category?: string; status?: string; date_from?: string; date_to?: string }) => {
    const searchParams = new URLSearchParams();
    if (params?.store_id) searchParams.append('store_id', params.store_id);
    if (params?.department_id) searchParams.append('department_id', params.department_id);
    if (params?.category) searchParams.append('category', params.category);
    if (params?.status) searchParams.append('status', params.status);
    if (params?.date_from) searchParams.append('date_from', params.date_from);
    if (params?.date_to) searchParams.append('date_to', params.date_to);
    return apiRequest(`/financial/expenses?${searchParams}`);
  },
  createExpense: (data: FormData) => apiRequest('/financial/expenses', { method: 'POST', body: data }),
  updateExpense: (id: string, data: FormData) => apiRequest(`/financial/expenses/${id}`, { method: 'PUT', body: data }),
  deleteExpense: (id: string) => apiRequest(`/financial/expenses/${id}`, { method: 'DELETE' }),

  // Revenues
  getRevenues: (params?: { store_id?: string; source?: string; date_from?: string; date_to?: string }) => {
    const searchParams = new URLSearchParams();
    if (params?.store_id) searchParams.append('store_id', params.store_id);
    if (params?.source) searchParams.append('source', params.source);
    if (params?.date_from) searchParams.append('date_from', params.date_from);
    if (params?.date_to) searchParams.append('date_to', params.date_to);
    return apiRequest(`/financial/revenues?${searchParams}`);
  },
  createRevenue: (data: FormData) => apiRequest('/financial/revenues', { method: 'POST', body: data }),
  deleteRevenue: (id: string) => apiRequest(`/financial/revenues/${id}`, { method: 'DELETE' }),
};

// ─── Asset Management ──────────────────────────────────────────
export const assetsAPI = {
  getAll: (params?: { category?: string; status?: string; condition?: string; store_id?: string; search?: string }) => {
    const searchParams = new URLSearchParams();
    if (params?.category) searchParams.append('category', params.category);
    if (params?.status) searchParams.append('status', params.status);
    if (params?.condition) searchParams.append('condition', params.condition);
    if (params?.store_id) searchParams.append('store_id', params.store_id);
    if (params?.search) searchParams.append('search', params.search);
    return apiRequest(`/assets?${searchParams}`);
  },
  getStats: () => apiRequest('/assets/stats'),
  getById: (id: string) => apiRequest(`/assets/${id}`),
  create: (data: any) => apiRequest('/assets', { method: 'POST', body: JSON.stringify(data) }),
  update: (id: string, data: any) => apiRequest(`/assets/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  delete: (id: string) => apiRequest(`/assets/${id}`, { method: 'DELETE' }),
  bulkUpdateStatus: (assetIds: string[], status: string) =>
    apiRequest('/assets/bulk-update-status', { method: 'POST', body: JSON.stringify({ asset_ids: assetIds, status }) }),
  getCategories: () => apiRequest('/assets/enums/categories'),
  getStatuses: () => apiRequest('/assets/enums/statuses'),
  getConditions: () => apiRequest('/assets/enums/conditions'),
};

export const blogAPI = {
  listAdmin: () => apiRequest('/blog/admin/posts'),
  create: (body: Record<string, unknown>) =>
    apiRequest('/blog/admin/posts', { method: 'POST', body: JSON.stringify(body) }),
  update: (id: string, body: Record<string, unknown>) =>
    apiRequest(`/blog/admin/posts/${id}`, { method: 'PATCH', body: JSON.stringify(body) }),
  delete: (id: string) => apiRequest(`/blog/admin/posts/${id}`, { method: 'DELETE' }),
  /** Multipart upload; returns `{ url: string }` absolute URL to stored file */
  uploadCover: (file: File) => {
    const fd = new FormData()
    fd.append('file', file)
    return apiRequest('/blog/admin/upload-cover', { method: 'POST', body: fd })
  },
};

export default {
  auth: authAPI,
  users: usersAPI,
  providers: providersAPI,
  premiumProviders: premiumProvidersAPI,
  drivers: driversAPI,
  items: itemsAPI,
  orders: ordersAPI,
  analytics: analyticsAPI,
  payments: paymentsAPI,
  notifications: notificationsAPI,
  bulkMessages: bulkMessagesAPI,
  subscriptionPackages: subscriptionPackagesAPI,
  serviceCategories: serviceCategoriesAPI,
  providerSelf: providerSelfAPI,
  staff: staffAPI,
  stores: storesAPI,
  financial: financialAPI,
  assets: assetsAPI,
  blog: blogAPI,
};