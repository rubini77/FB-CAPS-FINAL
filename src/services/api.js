import { createAsyncThunk } from '@reduxjs/toolkit';
import axios from 'axios';
// Create axios instance with default configuration
const api = axios.create({
  baseURL: process.env.REACT_APP_API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true, // Important for cookies/sessions
});
// Request interceptor to add auth token if available
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token') || sessionStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);
// Response interceptor to handle common errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      const url = error.config?.url || '';
      
      // Don't redirect for cart-related API calls
      const isCartCall = url.includes('/cart') || url.includes('/public/');
      const isPublicCall = url.includes('/public/');
      
      if (!isCartCall && !isPublicCall) {
        // Unauthorized - clear local storage and redirect to login
        localStorage.removeItem('authToken');
        localStorage.removeItem('user');
        window.location.href = '/signin';
      } else {
        console.log('Cart/public API call returned 401, not redirecting');
      }
    }
    return Promise.reject(error);
  }
);
// Auth API calls
// Auth API calls
export const authAPI = {
  signIn: async (credentials) => {
    console.log('🚀 Making signin request to:', '/auth/signin');
    console.log('📝 Credentials:', { 
      username: credentials.username, 
      password: '***' // Don't log actual password
    });
    
    try {
      const response = await api.post('/auth/signin', credentials);
      
      console.log('✅ Signin response status:', response.status);
      console.log('📦 Signin response data:', response.data);
      console.log('🔑 Response headers:', response.headers);
      
      return response.data;
    } catch (error) {
      console.error('❌ Signin API error:', error);
      console.error('🔍 Error details:', {
        response: error.response,
        message: error.message,
        status: error.response?.status
      });
      throw error;
    }
  },
  // ... rest of your API methods
};
// Products API calls
// Products API calls
export const productsAPI = {
  getAllProducts: async () => {
    const response = await api.get('/public/get-all-products');
    return response.data;
  },
  getProductById: async (id) => {
    const response = await api.get(`/public/get-product/${id}`);
    return response.data;
  },
  createProduct: async (productData) => {
    const response = await api.post('/admin/add-product', productData);
    return response.data;
  },
  updateProduct: async (id, productData) => {
    const response = await api.put(`/admin/update-product/${id}`, productData);
    return response.data;
  },
  deleteProduct: async (id) => {
    const response = await api.delete(`/admin/delete-product/${id}`);
    return response.data;
  },
  updateProductImage: async (id, imageFile) => {
    const formData = new FormData();
    formData.append('productImage', imageFile);
    const response = await api.put(`/admin/update-product-image/${id}`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },
  searchProducts: async (searchTerm) => {
    const response = await api.get(`/public/products/search?keyword=${encodeURIComponent(searchTerm)}`);
    return response.data;
  }
};
// Cart API calls
// In api.js - Update cart API calls
// Cart API calls
// export const cartAPI = {
//   // createCart: async (cartData) => {
//   //   const response = await api.post('/public/create-cart', cartData);
//   //   return response.data;
//   // },
//   getCart: async (cartId) => {
//     const response = await api.get(`/public/get-cart/${cartId}`);
//     return response.data;
//   },
//   getCartByUserId: async (userId) => {
//     try {
//       const response = await api.get('/public/get-all-carts');
//       const userCart = response.data.find(cart => cart.user?.id === userId);
//       return userCart;
//     } catch (error) {
//       console.error('Error getting cart by user ID:', error);
//       throw error;
//     }
//   },
//   getCartByEmail: async (email) => {
//     try {
//       const response = await api.get('/public/get-all-carts');
//       const userCart = response.data.find(cart => cart.user?.email === email);
//       return userCart;
//     } catch (error) {
//       console.error('Error getting cart by email:', error);
//       throw error;
//     }
//   },
//   getAllCarts: async () => {
//     const response = await api.get('/public/get-all-carts');
//     return response.data;
//   },
//   deleteCart: async (cartId) => {
//     const response = await api.delete(`/public/delete-cart/${cartId}`);
//     return response.data;
//   }
// };
//********* */
// In api.js - Fix the cartAPI
export const cartAPI = {
  createCart: async (cartData) => {
    const response = await api.post('/public/create-cart', cartData);
    return response.data;
  },
  getCart: async (cartId) => {
    const response = await api.get(`/public/get-cart/${cartId}`);
    return response.data;
  },
  getAllCarts: async () => {
    try {
      const response = await api.get('/public/get-all-carts');
      return response.data;
    } catch (error) {
      console.error('Error getting all carts:', error);
      throw error;
    }
  },
  // Add the new API call
getCartByUserId: async (userId) => {
  const response = await api.get(`/public/get-cart-by-user/${userId}`);
  return response.data;
},
  deleteCart: async (cartId) => {
    const response = await api.delete(`/public/delete-cart/${cartId}`);
    return response.data;
  }
};
//cartitem api

// In api.js - Fix the cartItemsAPI
export const cartItemsAPI = {
  addCartItem: async (cartId, itemData) => {
    const response = await api.post(`/public/add-cart-item/${cartId}`, itemData);
    return response.data;
  },
  
  clearCart: async (cartId) => {
    const response = await api.delete(`/public/clear-cart/${cartId}`);
    return response.data;
  },
  
  getCartItems: async (cartId) => {
    try {
      const response = await api.get(`/public/get-cart-items/${cartId}`);
      return response.data;
    } catch (error) {
      console.error(`Error getting cart items for cart ${cartId}:`, error);
      throw error;
    }
  },
  
  updateCartItemQuantity: async (cartId, productId, quantity) => {
    // FIXED: Use proper parameter format
    const response = await api.put(
      `/public/update-product-qty/${cartId}/product/${productId}/quantity?quantity=${quantity}`
    );
    return response.data;
  },
  
  updateProductInCart: async (cartId, productId) => {
    const response = await api.put(
      `/public/update-product/${cartId}/product/${productId}/update`
    );
    return response.data;
  },
  
  removeFromCart: async (cartId, productId) => {
    // FIXED: Use correct endpoint structure
    const response = await api.delete(
      `/public/delete-product/${cartId}/product/${productId}`
    );
    return response.data;
  }
};


// Orders API calls
// In api.js - Add the missing order API calls
// In api.js - Update ordersAPI
export const ordersAPI = {
 
   createOrder: async (userId, orderData) => {
    const response = await api.post(`/public/order/${userId}`, orderData); // Now matches backend
    return response.data;
  },
  
  getUserOrders: async () => {
    const response = await api.get('/public/orders/user');
    return response.data;
  },
  
  getAllOrders: async () => {
    const response = await api.get('/public/orders/all');
    return response.data;
  },
  
  getOrderById: async (orderId) => {
    const response = await api.get(`/public/orders/${orderId}`);
    return response.data;
  },
  
  updateOrderStatus: async (orderId, status) => {
    const response = await api.put(`/public/orders/${orderId}/status`, { status });
    return response.data;
  },
  createOrderWithPayment: async (paymentMethod, orderData) => {
    const response = await api.post(`/public/order-with-payment/${paymentMethod}`, orderData);
    return response.data;
  },
  
  cancelOrder: async (orderId) => {
    const response = await api.put(`/public/orders/${orderId}/cancel`);
    return response.data;
  }
};

// In api.js - Add payment API calls
export const paymentsAPI = {
  createCheckoutSession: async (orderId, stripePayload) => {
    const response = await api.post(`/payments/stripe/create-checkout-session/${orderId}`, stripePayload);
    return response.data;
  },
  
  createStripePayment: async (orderId, stripePayload) => {
    const response = await api.post(`/payments/stripe/create/${orderId}`, stripePayload);
    return response.data;
  },
  
  getAllPayments: async () => {
    const response = await api.get('/payments/admin/all');
    return response.data;
  }
};



// Admin API calls
export const adminAPI = {
  getDashboardStats: async () => {
    const response = await api.get('/admin/dashboard');
    return response.data;
  },
  getUsers: async () => {
    const response = await api.get('/admin/users');
    return response.data;
  },
  updateUserRole: async (userId, role) => {
    const response = await api.put(`/admin/users/${userId}/role`, { role });
    return response.data;
  }
};
export default api;