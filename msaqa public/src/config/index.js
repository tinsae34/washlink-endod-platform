/**
 * Application configuration
 * Uses environment variables with fallbacks
 */
const config = {
  api: {
    baseURL: import.meta.env.VITE_API_BASE_URL || 'https://api.msaqa.com/api',
    uploadsURL: import.meta.env.VITE_UPLOADS_BASE_URL || 'https://api.msaqa.com',
    timeout: 30000, // 30 seconds
  },
  
  features: {
    pwa: import.meta.env.VITE_ENABLE_PWA === 'true',
    notifications: import.meta.env.VITE_ENABLE_NOTIFICATIONS === 'true',
    analytics: import.meta.env.VITE_ENABLE_ANALYTICS === 'true',
  },

  pwa: {
    vapidPublicKey: import.meta.env.VITE_VAPID_PUBLIC_KEY || '',
  },

  app: {
    name: 'Mesaqa',
    version: '1.0.0',
    env: import.meta.env.MODE || 'development',
    isDev: import.meta.env.DEV,
    isProd: import.meta.env.PROD,
  },

  localStorage: {
    userKey: 'msaqa_user',
    cartKey: 'msaqa_cart',
    themeKey: 'msaqa_theme',
  },

  defaults: {
    language: 'en',
    currency: 'ETB',
    debounceMs: 300,
  },

  pagination: {
    defaultPageSize: 20,
    maxPageSize: 100,
  },

  toast: {
    duration: 5000,
    position: 'top-right',
  },

  cache: {
    menuTTL: 5 * 60 * 1000, // 5 minutes
    categoryTTL: 10 * 60 * 1000, // 10 minutes
  },
};

export default config;
