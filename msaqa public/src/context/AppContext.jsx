import React, { createContext, useContext, useReducer, useEffect } from 'react';
import telegramAuth from '../services/telegramAuth';
import { userAPI } from '../services/api';

const AppContext = createContext();

const initialState = {
  user: null,
  isAuthenticated: false,
  isFromTelegram: false,
  telegramUser: null,
  cart: [],
  categories: [],
  menu: [],
  paymentMethods: [],
  loading: false,
  error: null,
  toasts: [],
};

function appReducer(state, action) {
  switch (action.type) {
    case 'SET_LOADING':
      return { ...state, loading: action.payload };
    case 'SET_ERROR':
      return { ...state, error: action.payload, loading: false };
    case 'CLEAR_ERROR':
      return { ...state, error: null };
    case 'SET_USER':
      return { ...state, user: action.payload, isAuthenticated: !!action.payload };
    case 'SET_TELEGRAM_USER':
      return {
        ...state,
        telegramUser: action.payload,
        isFromTelegram: !!action.payload,
        // Auto-authenticate Telegram users
        user: action.payload ? {
          _id: `tg_${action.payload.id}`,
          name: `${action.payload.first_name} ${action.payload.last_name || ''}`.trim(),
          phone: action.payload.phone || `tg_${action.payload.id}`,
          telegramId: action.payload.id,
          isFromTelegram: true
        } : null,
        isAuthenticated: !!action.payload
      };
    case 'LOGOUT':
      return { ...state, user: null, isAuthenticated: false, cart: [], telegramUser: null, isFromTelegram: false };
    case 'SET_CATEGORIES':
      return { ...state, categories: action.payload };
    case 'SET_MENU':
      return { ...state, menu: action.payload };
    case 'SET_PAYMENT_METHODS':
      return { ...state, paymentMethods: action.payload };
    case 'ADD_TO_CART':
      const existingItem = state.cart.find(item => item._id === action.payload._id);
      if (existingItem) {
        return {
          ...state,
          cart: state.cart.map(item =>
            item._id === action.payload._id
              ? { ...item, quantity: item.quantity + 1 }
              : item
          )
        };
      }
      return {
        ...state,
        cart: [...state.cart, { ...action.payload, quantity: 1 }]
      };
    case 'REMOVE_FROM_CART':
      return {
        ...state,
        cart: state.cart.filter(item => item._id !== action.payload)
      };
    case 'UPDATE_CART_QUANTITY':
      return {
        ...state,
        cart: state.cart.map(item =>
          item._id === action.payload.id
            ? { ...item, quantity: action.payload.quantity }
            : item
        )
      };
    case 'CLEAR_CART':
      return { ...state, cart: [] };
    case 'ADD_TOAST':
      return {
        ...state,
        toasts: [...state.toasts, action.payload]
      };
    case 'REMOVE_TOAST':
      return {
        ...state,
        toasts: state.toasts.filter(toast => toast.id !== action.payload)
      };
    case 'CLEAR_TOASTS':
      return { ...state, toasts: [] };
    default:
      return state;
  }
}

export function AppProvider({ children }) {
  const [state, dispatch] = useReducer(appReducer, initialState);

  // Initialize Telegram authentication
  useEffect(() => {
    // Configure Telegram Web App
    telegramAuth.configureTelegramApp();

    // Check if user is coming from Telegram
    if (telegramAuth.isFromTelegramApp()) {
      const telegramUser = telegramAuth.getTelegramUser();
      if (telegramUser) {
        console.log('✅ Telegram user detected:', telegramUser);
        dispatch({ type: 'SET_TELEGRAM_USER', payload: telegramUser });

        // Optionally register/sync with backend
        syncTelegramUserWithBackend(telegramUser);
      }
    } else {
      // Load user from localStorage for non-Telegram users
      const savedUser = localStorage.getItem('msaqa_user');
      if (savedUser) {
        dispatch({ type: 'SET_USER', payload: JSON.parse(savedUser) });
      }
    }
  }, []);

  // Sync Telegram user with backend
  const syncTelegramUserWithBackend = async (telegramUser) => {
    try {
      // Check if we have enough data to register user
      let phone = telegramUser.phone_number;
      if (!phone) {
        // If no phone number, try to get existing user by Telegram ID
        try {
          const existingUser = await userAPI.getTelegramUser(telegramUser.id);
          if (existingUser.data) {
            // User exists, set them as current user
            dispatch({ type: 'SET_USER', payload: existingUser.data });
            console.log('✅ Existing Telegram user found and set');
            return;
          }
        } catch (error) {
          // User doesn't exist, we need phone number for registration
          console.log('ℹ️ New Telegram user needs registration with phone number');
          return;
        }
      }

      // Try to register/update user in backend
      const userData = {
        phone: phone,
        name: `${telegramUser.first_name} ${telegramUser.last_name || ''}`.trim(),
        telegramId: telegramUser.id.toString(),
        telegramUsername: telegramUser.username
      };

      const response = await userAPI.register(userData);

      // Set the returned user object (with MongoDB _id) as current user
      if (response.data) {
        dispatch({ type: 'SET_USER', payload: response.data });
        console.log('✅ Telegram user registered/updated and set as current user:', response.data);
      }

    } catch (error) {
      console.error('❌ Failed to sync Telegram user:', error);

      // Try to get existing user by Telegram ID as fallback
      try {
        const existingUser = await userAPI.getTelegramUser(telegramUser.id);
        if (existingUser.data) {
          dispatch({ type: 'SET_USER', payload: existingUser.data });
          console.log('✅ Fallback: Found existing Telegram user');
        }
      } catch (fallbackError) {
        console.log('ℹ️ Telegram user needs to complete registration');
      }
    }
  };

  // Save user to localStorage when user changes (but not for Telegram users)
  useEffect(() => {
    if (state.user && !state.isFromTelegram) {
      localStorage.setItem('msaqa_user', JSON.stringify(state.user));
    } else if (!state.user) {
      localStorage.removeItem('msaqa_user');
    }
  }, [state.user, state.isFromTelegram]);

  const value = {
    ...state,
    dispatch,
    telegramAuth // Expose telegram auth methods
  };

  return (
    <AppContext.Provider value={value}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
} 