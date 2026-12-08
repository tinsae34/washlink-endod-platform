// Unified API Configuration for Bercha Platform

export const API_CONFIG = {
  BASE_URL: 'https://api.bercha.msaqa.com/api',
  UPLOADS_URL: 'https://api.bercha.msaqa.com',
} as const;

export const api = {
  // ─── Auth ─────────────────────────────────────────────────────────────────
  adminLogin: `${API_CONFIG.BASE_URL}/admin/login`,
  sellerLogin: `${API_CONFIG.BASE_URL}/shops/login`,

  // ─── Users ────────────────────────────────────────────────────────────────
  users: `${API_CONFIG.BASE_URL}/users`,

  // ─── Categories ───────────────────────────────────────────────────────────
  categories: `${API_CONFIG.BASE_URL}/categories`,
  category: (id: string) => `${API_CONFIG.BASE_URL}/categories/${id}`,

  // ─── Menu (Admin) ─────────────────────────────────────────────────────────
  menu: `${API_CONFIG.BASE_URL}/menu`,
  menuItem: (id: string) => `${API_CONFIG.BASE_URL}/menu/${id}`,
  menuUpload: `${API_CONFIG.BASE_URL}/menu/upload`,

  // ─── Orders (Admin) ───────────────────────────────────────────────────────
  orders: `${API_CONFIG.BASE_URL}/orders`,
  orderStatus: (id: string) => `${API_CONFIG.BASE_URL}/orders/${id}/status`,
  assignOrder: (id: string) => `${API_CONFIG.BASE_URL}/orders/${id}/assign-driver`,
  pendingVerification: `${API_CONFIG.BASE_URL}/orders/admin/pending-verification`,
  uploadScreenshot: (id: string) => `${API_CONFIG.BASE_URL}/orders/${id}/upload-screenshot`,
  verifyScreenshot: (id: string) => `${API_CONFIG.BASE_URL}/orders/${id}/verify-screenshot`,

  // ─── Delivery ─────────────────────────────────────────────────────────────
  delivery: `${API_CONFIG.BASE_URL}/delivery`,
  deliveryDriver: (id: string) => `${API_CONFIG.BASE_URL}/delivery/${id}`,

  // ─── Shops / Sellers ──────────────────────────────────────────────────────
  shops: `${API_CONFIG.BASE_URL}/shops`,
  shopRegister: `${API_CONFIG.BASE_URL}/shops/register`,
  shopItem: (id: string) => `${API_CONFIG.BASE_URL}/shops/${id}`,

  // ─── Payouts ──────────────────────────────────────────────────────────────
  payouts: `${API_CONFIG.BASE_URL}/payouts`,
  payoutsPending: `${API_CONFIG.BASE_URL}/payouts/pending`,
  payoutsProcess: `${API_CONFIG.BASE_URL}/payouts/process`,
  payoutStatus: (id: string) => `${API_CONFIG.BASE_URL}/payouts/${id}/status`,
  sellerPayouts: (sellerId: string) => `${API_CONFIG.BASE_URL}/payouts/seller/${sellerId}`,

  // ─── Ads ──────────────────────────────────────────────────────────────────
  ads: `${API_CONFIG.BASE_URL}/ads`,
  adItem: (id: string) => `${API_CONFIG.BASE_URL}/ads/${id}`,

  // ─── Seller: Products ─────────────────────────────────────────────────────
  myProducts: `${API_CONFIG.BASE_URL}/shops/my-products`,
  addProduct: `${API_CONFIG.BASE_URL}/shops/add-product`,
  updateProduct: (id: string) => `${API_CONFIG.BASE_URL}/shops/my-products/${id}`,
  deleteProduct: (id: string) => `${API_CONFIG.BASE_URL}/shops/my-products/${id}`,

  // ─── Seller: Stock ────────────────────────────────────────────────────────
  myStock: `${API_CONFIG.BASE_URL}/shops/inventory/my-stock`,
  updateStock: (menuId: string) => `${API_CONFIG.BASE_URL}/shops/stock/${menuId}`,
  bulkUpdateStock: `${API_CONFIG.BASE_URL}/shops/stock/bulk-update`,

  // ─── Seller: Orders ──────────────────────────────────────────────────────
  sellerOrders: `${API_CONFIG.BASE_URL}/shops/my-orders`,

  // ─── Seller: Earnings ─────────────────────────────────────────────────────
  earnings: `${API_CONFIG.BASE_URL}/shops/earnings`,
  bankAccount: `${API_CONFIG.BASE_URL}/shops/bank-account`,
  sellerPayoutList: `${API_CONFIG.BASE_URL}/shops/payouts`,

  // ─── Sales User ───────────────────────────────────────────────────────────
  salesLogin: `${API_CONFIG.BASE_URL}/sales/login`,
  salesMe: `${API_CONFIG.BASE_URL}/sales/me`,
  salesDashboard: `${API_CONFIG.BASE_URL}/sales/dashboard`,
  salesRegisterSeller: `${API_CONFIG.BASE_URL}/sales/register-seller`,
  salesMyRegistrations: `${API_CONFIG.BASE_URL}/sales/my-registrations`,
  salesMyWithdrawals: `${API_CONFIG.BASE_URL}/sales/my-withdrawals`,
  salesRequestWithdrawal: `${API_CONFIG.BASE_URL}/sales/withdrawal-requests`,

  // ─── Admin: Sales Management ──────────────────────────────────────────────
  adminSalesDashboard: `${API_CONFIG.BASE_URL}/admin/sales/sales-dashboard`,
  adminSalesUsers: `${API_CONFIG.BASE_URL}/admin/sales/sales-users`,
  adminSalesUserToggle: (id: string) => `${API_CONFIG.BASE_URL}/admin/sales/sales-users/${id}/toggle`,
  adminSalesRegistrations: `${API_CONFIG.BASE_URL}/admin/sales/registrations`,
  adminSalesApproveReg: (id: string) => `${API_CONFIG.BASE_URL}/admin/sales/registrations/${id}/approve`,
  adminSalesRejectReg: (id: string) => `${API_CONFIG.BASE_URL}/admin/sales/registrations/${id}/reject`,
  adminSalesWithdrawals: `${API_CONFIG.BASE_URL}/admin/sales/withdrawals`,
  adminSalesApproveW: (id: string) => `${API_CONFIG.BASE_URL}/admin/sales/withdrawals/${id}/approve`,
  adminSalesRejectW: (id: string) => `${API_CONFIG.BASE_URL}/admin/sales/withdrawals/${id}/reject`,
  adminSalesMarkPaid: (id: string) => `${API_CONFIG.BASE_URL}/admin/sales/withdrawals/${id}/mark-paid`,

  // ─── Image helper ─────────────────────────────────────────────────────────
  image: (path: string) => {
    if (!path) return '';
    if (path.startsWith('http')) return path;
    const baseUrl = API_CONFIG.UPLOADS_URL.replace(/\/api$/, '');
    const cleanPath = path.startsWith('/') ? path : `/${path}`;
    return `${baseUrl}${cleanPath}`;
  },
};

export default api;
