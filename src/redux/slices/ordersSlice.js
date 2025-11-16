// In ordersSlice.js - Complete version with all async thunks
import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { ordersAPI } from '../../services/api';
import { showToast } from './toastSlice';
import { clearCartWithSync } from './cartSlice';
import { paymentsAPI } from '../../services/api';

const initialState = {
  orders: [],
  currentOrder: null,
  loading: false,
  error: null,
};

// Async thunk for creating order
export const placeOrder = createAsyncThunk(
  'orders/placeOrder',
  async (orderData, { dispatch, getState, rejectWithValue }) => {
    try {
      const { auth } = getState();
      const userId = auth.user?.id; // Use user ID
      
      if (!userId) {
        throw new Error('User ID not found');
      }

      console.log('📦 Placing order for email:', userId);
      console.log('📋 Order data:', orderData);

       const response = await ordersAPI.createOrder(userId, orderData);
      
      // Clear cart after successful order
      dispatch(clearCartWithSync());
      
      dispatch(showToast({
        message: 'Order placed successfully!',
        type: 'success'
      }));
      
      return response;
    } catch (error) {
      console.error('❌ Order placement failed:', error);
      const errorMessage = error.response?.data?.message || 'Failed to place order';
      
      dispatch(showToast({
        message: errorMessage,
        type: 'error'
      }));
      
      return rejectWithValue(errorMessage);
    }
  }
);

// Async thunk for fetching user orders
export const fetchUserOrders = createAsyncThunk(
  'orders/fetchUserOrders',
  async (_, { rejectWithValue }) => {
    try {
      const response = await ordersAPI.getUserOrders();
      return response;
    } catch (error) {
      console.error('❌ Failed to fetch user orders:', error);
      const errorMessage = error.response?.data?.message || 'Failed to fetch orders';
      return rejectWithValue(errorMessage);
    }
  }
);

// Async thunk for fetching all orders (admin)
export const fetchAllOrders = createAsyncThunk(
  'orders/fetchAllOrders',
  async (_, { rejectWithValue }) => {
    try {
      const response = await ordersAPI.getAllOrders();
      return response;
    } catch (error) {
      console.error('❌ Failed to fetch all orders:', error);
      const errorMessage = error.response?.data?.message || 'Failed to fetch orders';
      return rejectWithValue(errorMessage);
    }
  }
);

// Async thunk for updating order status (admin)
export const updateOrderStatus = createAsyncThunk(
  'orders/updateOrderStatus',
  async ({ orderId, status }, { rejectWithValue }) => {
    try {
      const response = await ordersAPI.updateOrderStatus(orderId, status);
      return { orderId, status, response };
    } catch (error) {
      console.error('❌ Failed to update order status:', error);
      const errorMessage = error.response?.data?.message || 'Failed to update order status';
      return rejectWithValue(errorMessage);
    }
  }
);

// In ordersSlice.js - Add this new thunk
// SIMPLIFIED - No Stripe redirect, just create order with payment
export const createOrderWithPayment = createAsyncThunk(
  'orders/createOrderWithPayment',
  async ({ orderData, paymentMethod }, { dispatch, getState, rejectWithValue }) => {
    try {
      const { auth } = getState();
      const userId = auth.user?.id;
      
      if (!userId) {
        throw new Error('User ID not found');
      }

      console.log('📦 Creating order with payment method:', paymentMethod);
      
      // Use the new endpoint that handles payment internally
      const orderResponse = await ordersAPI.createOrderWithPayment(paymentMethod, orderData);
      
      // Clear cart after successful order
      dispatch(clearCartWithSync());
      
      dispatch(showToast({
        message: `Order placed successfully! ${paymentMethod === 'CARD' ? 'Payment processed.' : ''}`,
        type: 'success'
      }));
      
      return {
        order: orderResponse,
        paymentMethod: paymentMethod
      };
      
    } catch (error) {
      console.error('❌ Order placement failed:', error);
      const errorMessage = error.response?.data?.message || 'Failed to place order';
      
      dispatch(showToast({
        message: errorMessage,
        type: 'error'
      }));
      
      return rejectWithValue(errorMessage);
    }
  }
);

const ordersSlice = createSlice({
  name: 'orders',
  initialState,
  reducers: {
    setCurrentOrder: (state, action) => {
      state.currentOrder = action.payload;
    },
    clearCurrentOrder: (state) => {
      state.currentOrder = null;
    },
    clearError: (state) => {
      state.error = null;
    }
  },
  extraReducers: (builder) => {
    builder
      // Place Order
      .addCase(placeOrder.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(placeOrder.fulfilled, (state, action) => {
        state.loading = false;
        state.currentOrder = action.payload;
        state.orders.unshift(action.payload);
      })
      .addCase(placeOrder.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Fetch User Orders
      .addCase(fetchUserOrders.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchUserOrders.fulfilled, (state, action) => {
        state.loading = false;
        state.orders = action.payload;
        console.log('✅ Redux: Orders set -', state.orders.length, 'orders');
      })
      .addCase(fetchUserOrders.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Fetch All Orders (admin)
      .addCase(fetchAllOrders.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchAllOrders.fulfilled, (state, action) => {
        state.loading = false;
        state.orders = action.payload;
      })
      .addCase(fetchAllOrders.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Update Order Status
      .addCase(updateOrderStatus.fulfilled, (state, action) => {
        const { orderId, status } = action.payload;
        const order = state.orders.find(order => order.orderId === orderId || order.id === orderId);
        if (order) {
          order.orderStatus = status;
        }
        if (state.currentOrder && (state.currentOrder.orderId === orderId || state.currentOrder.id === orderId)) {
          state.currentOrder.orderStatus = status;
        }
      });
  }
});

export const { 
  setCurrentOrder, 
  clearCurrentOrder,
  clearError 
} = ordersSlice.actions;

export default ordersSlice.reducer;