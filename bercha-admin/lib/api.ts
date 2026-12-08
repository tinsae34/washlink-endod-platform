// API Configuration for Bercha Admin
// Update BASE_URL for production

export const API_CONFIG = {
    BASE_URL: 'https://api.bercha.msaqa.com/api',
    UPLOADS_URL: 'https://api.bercha.msaqa.com',
} as const;

export const api = {
    // Auth endpoints
    adminLogin: `${API_CONFIG.BASE_URL}/admin/login`,

    // Users
    users: `${API_CONFIG.BASE_URL}/users`,

    // Categories
    categories: `${API_CONFIG.BASE_URL}/categories`,
    category: (id: string) => `${API_CONFIG.BASE_URL}/categories/${id}`,

    // Menu
    menu: `${API_CONFIG.BASE_URL}/menu`,
    menuItem: (id: string) => `${API_CONFIG.BASE_URL}/menu/${id}`,
    menuUpload: `${API_CONFIG.BASE_URL}/menu/upload`,

    // Orders
    orders: `${API_CONFIG.BASE_URL}/orders`,
    orderStatus: (id: string) => `${API_CONFIG.BASE_URL}/orders/${id}/status`,
    assignOrder: (id: string) => `${API_CONFIG.BASE_URL}/orders/${id}/assign-driver`,

    // Screenshot Payment (NEW)
    pendingVerification: `${API_CONFIG.BASE_URL}/orders/admin/pending-verification`,
    uploadScreenshot: (id: string) => `${API_CONFIG.BASE_URL}/orders/${id}/upload-screenshot`,
    verifyScreenshot: (id: string) => `${API_CONFIG.BASE_URL}/orders/${id}/verify-screenshot`,
    orderScreenshot: (id: string) => `${API_CONFIG.BASE_URL}/orders/${id}/screenshot`,

    // Delivery
    delivery: `${API_CONFIG.BASE_URL}/delivery`,
    deliveryLogin: `${API_CONFIG.BASE_URL}/delivery/login`,
    deliveryOrders: (driverId: string) => `${API_CONFIG.BASE_URL}/orders/driver/${driverId}`,
    deliveryLocation: `${API_CONFIG.BASE_URL}/delivery/location`,
    deliveryDriver: (id: string) => `${API_CONFIG.BASE_URL}/delivery/${id}`,

    // Shops/Sellers
    shops: `${API_CONFIG.BASE_URL}/shops`,
    shopRegister: `${API_CONFIG.BASE_URL}/shops/register`,
    shopItem: (id: string) => `${API_CONFIG.BASE_URL}/shops/${id}`,

    // Payouts (NEW)
    payouts: `${API_CONFIG.BASE_URL}/payouts`,
    payoutsPending: `${API_CONFIG.BASE_URL}/payouts/pending`,
    payoutsProcess: `${API_CONFIG.BASE_URL}/payouts/process`,
    payoutStatus: (id: string) => `${API_CONFIG.BASE_URL}/payouts/${id}/status`,
    sellerPayouts: (sellerId: string) => `${API_CONFIG.BASE_URL}/payouts/seller/${sellerId}`,

    // Ads
    ads: `${API_CONFIG.BASE_URL}/ads`,
    adItem: (id: string) => `${API_CONFIG.BASE_URL}/ads/${id}`,

    // Food Stock
    foodStock: `${API_CONFIG.BASE_URL}/food-stock`,
    foodStockItem: (id: string) => `${API_CONFIG.BASE_URL}/food-stock/${id}`,

    // Image URL helper - ensures strict path matching
    image: (path: string) => {
        if (!path) return '';
        if (path.startsWith('http')) return path;
        // Ensure no /api prefix for images and handle slash
        const baseUrl = API_CONFIG.UPLOADS_URL.replace(/\/api$/, '');
        const cleanPath = path.startsWith('/') ? path : `/${path}`;
        return `${baseUrl}${cleanPath}`;
    },
};

export default api;
