import { createSlice } from '@reduxjs/toolkit';
import { authAPI } from '../../services/api';
import { clearLocalCart } from './cartSlice';

// Safe localStorage functions
const getSafeLocalStorage = (key, defaultValue = null) => {
  try {
    const item = localStorage.getItem(key);
    if (item === 'undefined' || item === null) {
      return defaultValue;
    }
    return JSON.parse(item);
  } catch (error) {
    console.error(`Error reading ${key} from localStorage:`, error);
    return defaultValue;
  }
};

const setSafeLocalStorage = (key, value) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    console.error(`Error setting ${key} in localStorage:`, error);
  }
};

const initialState = {
  user: getSafeLocalStorage('user') || null,
  isAuthenticated: !!localStorage.getItem('authToken'),
  isAdmin: getSafeLocalStorage('user')?.roles?.includes('ROLE_ADMIN') || false,
  loading: false,
  error: null,
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    loginStart: (state) => {
      state.loading = true;
      state.error = null;
      console.log('🔄 loginStart - Setting loading to true');
    },
    loginSuccess: (state, action) => {
      console.log('✅ loginSuccess - Payload:', action.payload);
      state.loading = false;
      state.isAuthenticated = true;
      state.user = action.payload.user;
      state.isAdmin = action.payload.isAdmin;
      state.error = null;

      // Store in localStorage safely
      if (action.payload.token) {
        localStorage.setItem('authToken', action.payload.token);
        console.log('🔐 Token stored in localStorage');
      }
      setSafeLocalStorage('user', action.payload.user);
      console.log('👤 User data stored in localStorage');
      console.log('🎭 Is Admin:', action.payload.isAdmin);
      console.log('🔑 User roles:', action.payload.user?.roles);
    },
    loginFailure: (state, action) => {
      console.log('❌ loginFailure - Error:', action.payload);
      state.loading = false;
      state.error = action.payload;
      state.isAuthenticated = false;
      state.user = null;
      state.isAdmin = false;

      // Clear localStorage on failure
      localStorage.removeItem('authToken');
      localStorage.removeItem('user');
      console.log('🗑️ Cleared localStorage on failure');
    },
    // In authSlice.js - Update the logout action
    logout: (state) => {
      console.log('🚪 logout - Clearing auth state and cart');
      state.user = null;
      state.isAuthenticated = false;
      state.isAdmin = false;
      state.error = null;

      // Clear localStorage completely
      localStorage.removeItem('authToken');
      localStorage.removeItem('user');

      // Clear ALL cart-related localStorage (for all users)
      const keysToRemove = [];
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key && (key.includes('cartItems') || key.includes('cartTotalAmount') ||
          key.includes('cartTotalQuantity') || key.includes('cartId'))) {
          keysToRemove.push(key);
        }
      }
      keysToRemove.forEach(key => localStorage.removeItem(key));

      console.log('🗑️ Cleared all auth and cart data from localStorage');
    },
    clearError: (state) => {
      state.error = null;
    },
    updateUser: (state, action) => {
      state.user = { ...state.user, ...action.payload };
      setSafeLocalStorage('user', state.user);
    },
  },
});

export const {
  loginStart,
  loginSuccess,
  loginFailure,
  logout,
  clearError,
  updateUser
} = authSlice.actions;

// Async thunk for login
export const loginUser = (credentials) => async (dispatch) => {
  dispatch(loginStart());
  try {
    console.log('📤 Making API call with credentials:', {
      username: credentials.username,
      password: '***'
    });

    const userData = await authAPI.signIn(credentials);

    console.log('✅ API Response:', userData);

    // Your backend returns user data directly, not nested
    const isAdmin = userData.roles?.includes('ROLE_ADMIN');

    console.log('🎭 Detected admin role:', isAdmin);
    console.log('📋 User roles array:', userData.roles);

    dispatch(loginSuccess({
      user: {
        id: userData.id,
        username: userData.username,
        roles: userData.roles,
        jwtToken: userData.jwtToken
      },
      isAdmin: isAdmin,
      token: userData.jwtToken
    }));

    console.log('✅ loginSuccess dispatched');
    return userData;
  } catch (error) {
    console.error('❌ API Error:', error);
    const errorMessage = error.response?.data?.message || 'Login failed. Please try again.';
    dispatch(loginFailure(errorMessage));
    throw error;
  }
};

// ADD THIS LOGOUTUSER THUNK - IT WAS MISSING
export const logoutUser = () => async (dispatch) => {
  try {
    console.log('🚪 logoutUser - Starting logout process');

    // Optional: Call backend logout API if you have one
    // await authAPI.signOut();

  } catch (error) {
    console.error('❌ Logout API error:', error);
  } finally {
    // Always dispatch logout to clear local state
    console.log('🗑️ Clearing auth state and localStorage');
    dispatch(logout());
  }
};

export default authSlice.reducer;