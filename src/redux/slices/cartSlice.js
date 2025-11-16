import { createSlice } from '@reduxjs/toolkit';
import { cartAPI, cartItemsAPI } from '../../services/api';
import { showToast } from './toastSlice';

// Helper functions for user-specific storage
const getUserId = () => {
  try {
    const userStr = localStorage.getItem('user');
    if (!userStr || userStr === 'undefined') {
      return 'guest';
    }
    const user = JSON.parse(userStr);
    return user && user.id ? `user_${user.id}` : 'guest';
  } catch (error) {
    console.error('Error parsing user from localStorage:', error);
    return 'guest';
  }
};
const getCartKey = (key) => {
  const userId = getUserId();
  return `${userId}_${key}`;
};
// Safe localStorage getter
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
// Clear all cart-related localStorage for current user
const clearUserCartStorage = () => {
  const keys = ['cartItems', 'cartTotalAmount', 'cartTotalQuantity', 'cartId'];
  keys.forEach(key => {
    localStorage.removeItem(getCartKey(key));
  });
};
const initialState = {
  items: [],
  totalAmount: 0,
  totalQuantity: 0,
  cartId: null,
  loading: false,
  error: null
};
const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {
    // In cartSlice.js - Update the setCartItems reducer:
    setCartItems: (state, action) => {
      state.items = action.payload.items || [];
      state.totalAmount = action.payload.totalAmount || 0;
      state.totalQuantity = action.payload.totalQuantity || 0;
      state.cartId = action.payload.cartId || null;

      // Save to localStorage for BOTH guest and authenticated users
      // This provides backup and quick access
      localStorage.setItem(getCartKey('cartItems'), JSON.stringify(state.items));
      localStorage.setItem(getCartKey('cartTotalAmount'), state.totalAmount.toString());
      localStorage.setItem(getCartKey('cartTotalQuantity'), state.totalQuantity.toString());
      if (state.cartId) {
        localStorage.setItem(getCartKey('cartId'), state.cartId.toString());
      }
    },

    // In cartSlice.js - Update the addToCart reducer:
    addToCart: (state, action) => {
      const product = action.payload;
      const existingItem = state.items.find(item => item.id === product.id);

      if (existingItem) {
        existingItem.quantity += 1;
      } else {
        state.items.push({
          id: product.id,
          productName: product.productName,
          brandName: product.brandName,
          category: product.category,
          price: product.price,
          specialPrice: product.specialPrice,
          image: product.image,
          quantity: 1
        });
      }

      // Recalculate totals
      state.totalQuantity = state.items.reduce((total, item) => total + item.quantity, 0);
      state.totalAmount = state.items.reduce((total, item) => {
        const itemPrice = item.specialPrice || item.price;
        return total + (itemPrice * item.quantity);
      }, 0);

      // Save to localStorage for BOTH guest and authenticated users
      localStorage.setItem(getCartKey('cartItems'), JSON.stringify(state.items));
      localStorage.setItem(getCartKey('cartTotalAmount'), state.totalAmount.toString());
      localStorage.setItem(getCartKey('cartTotalQuantity'), state.totalQuantity.toString());
    },
    addToCartWithQuantityLocal: (state, action) => {
  const { product, quantity } = action.payload;
  const existingItem = state.items.find(item => item.id === product.id);

  if (existingItem) {
    // If item already exists, add the new quantity to existing quantity
    existingItem.quantity += quantity;
  } else {
    // Add new item with the specific quantity
    state.items.push({
      id: product.id,
      productName: product.productName,
      brandName: product.brandName,
      category: product.category,
      price: product.price,
      specialPrice: product.specialPrice,
      image: product.image,
      quantity: quantity
    });
  }

  // Recalculate totals
  state.totalQuantity = state.items.reduce((total, item) => total + item.quantity, 0);
  state.totalAmount = state.items.reduce((total, item) => {
    const itemPrice = item.specialPrice || item.price;
    return total + (itemPrice * item.quantity);
  }, 0);

  // Save to localStorage
  localStorage.setItem(getCartKey('cartItems'), JSON.stringify(state.items));
  localStorage.setItem(getCartKey('cartTotalAmount'), state.totalAmount.toString());
  localStorage.setItem(getCartKey('cartTotalQuantity'), state.totalQuantity.toString());
},

    removeFromCart: (state, action) => {
      const productId = action.payload;
      const existingItem = state.items.find(item => item.id === productId);

      if (existingItem) {
        if (existingItem.quantity > 1) {
          existingItem.quantity -= 1;
        } else {
          state.items = state.items.filter(item => item.id !== productId);
        }

        // Recalculate totals
        state.totalQuantity = state.items.reduce((total, item) => total + item.quantity, 0);
        state.totalAmount = state.items.reduce((total, item) => {
          const itemPrice = item.specialPrice || item.price;
          return total + (itemPrice * item.quantity);
        }, 0);
      }

      // Only save to localStorage if user is guest
      const isGuest = getUserId() === 'guest';
      if (isGuest) {
        localStorage.setItem(getCartKey('cartItems'), JSON.stringify(state.items));
        localStorage.setItem(getCartKey('cartTotalAmount'), state.totalAmount.toString());
        localStorage.setItem(getCartKey('cartTotalQuantity'), state.totalQuantity.toString());
      }
    },

    removeItemCompletely: (state, action) => {
      const productId = action.payload;
      state.items = state.items.filter(item => item.id !== productId);

      // Recalculate totals
      state.totalQuantity = state.items.reduce((total, item) => total + item.quantity, 0);
      state.totalAmount = state.items.reduce((total, item) => {
        const itemPrice = item.specialPrice || item.price;
        return total + (itemPrice * item.quantity);
      }, 0);

      // Only save to localStorage if user is guest
      const isGuest = getUserId() === 'guest';
      if (isGuest) {
        localStorage.setItem(getCartKey('cartItems'), JSON.stringify(state.items));
        localStorage.setItem(getCartKey('cartTotalAmount'), state.totalAmount.toString());
        localStorage.setItem(getCartKey('cartTotalQuantity'), state.totalQuantity.toString());
      }
    },

    clearCart: (state) => {
      state.items = [];
      state.totalAmount = 0;
      state.totalQuantity = 0;
      state.cartId = null;

      // Clear user-specific cart from localStorage
      clearUserCartStorage();
    },

    setLoading: (state, action) => {
      state.loading = action.payload;
    },

    setError: (state, action) => {
      state.error = action.payload;
    },

    setCartId: (state, action) => {
      state.cartId = action.payload;
      // Only save to localStorage if user is guest
      const isGuest = getUserId() === 'guest';
      if (isGuest) {
        localStorage.setItem(getCartKey('cartId'), action.payload.toString());
      }
    },

    // Clear local storage and reset state when user logs out
    clearLocalCart: (state) => {
      localStorage.removeItem(getCartKey('cartItems'));
      localStorage.removeItem(getCartKey('cartTotalAmount'));
      localStorage.removeItem(getCartKey('cartTotalQuantity'));
    },

    recalculateTotals: (state) => {
      state.totalQuantity = state.items.reduce((total, item) => total + item.quantity, 0);
      state.totalAmount = state.items.reduce((total, item) => {
        const itemPrice = item.specialPrice || item.price;
        return total + (itemPrice * item.quantity);
      }, 0);

      // Only save to localStorage if user is guest
      const isGuest = getUserId() === 'guest';
      if (isGuest) {
        localStorage.setItem(getCartKey('cartItems'), JSON.stringify(state.items));
        localStorage.setItem(getCartKey('cartTotalAmount'), state.totalAmount.toString());
        localStorage.setItem(getCartKey('cartTotalQuantity'), state.totalQuantity.toString());
      }
    },
    setCartItemQuantity: (state, action) => {
      const { productId, quantity } = action.payload;
      const existingItem = state.items.find(item => item.id === productId);

      if (existingItem) {
        existingItem.quantity = quantity;

        // Recalculate totals
        state.totalQuantity = state.items.reduce((total, item) => total + item.quantity, 0);
        state.totalAmount = state.items.reduce((total, item) => {
          const itemPrice = item.specialPrice || item.price;
          return total + (itemPrice * item.quantity);
        }, 0);

        // Save to localStorage
        localStorage.setItem(getCartKey('cartItems'), JSON.stringify(state.items));
        localStorage.setItem(getCartKey('cartTotalAmount'), state.totalAmount.toString());
        localStorage.setItem(getCartKey('cartTotalQuantity'), state.totalQuantity.toString());
      }
    }
  },
});
// Async Thunks
// In cartSlice.js - Update loadCartFromBackend
// In cartSlice.js - Update the loadCartFromBackend thunk
// In cartSlice.js - Update the loadCartFromBackend thunk
// In cartSlice.js - Replace the entire loadCartFromBackend function with this:
export const loadCartFromBackend = () => async (dispatch, getState) => {
  const { auth } = getState();

  if (!auth.isAuthenticated || !auth.user) {
    console.log('👤 User not authenticated, loading guest cart from localStorage');

    // Load guest cart from localStorage
    const guestItems = getSafeLocalStorage(getCartKey('cartItems')) || [];
    const guestTotalAmount = parseFloat(localStorage.getItem(getCartKey('cartTotalAmount'))) || 0;
    const guestTotalQuantity = parseInt(localStorage.getItem(getCartKey('cartTotalQuantity'))) || 0;

    dispatch(setCartItems({
      items: guestItems,
      totalAmount: guestTotalAmount,
      totalQuantity: guestTotalQuantity,
      cartId: null
    }));

    return;
  }

  try {
    dispatch(setLoading(true));
    dispatch(setError(null));

    console.log('🛒 Loading cart from backend for user ID:', auth.user.id);

    // Clear any previous local storage when user authenticates
    clearUserCartStorage();

    // USE THE NEW API: Get user's cart by user ID
    const userCart = await cartAPI.getCartByUserId(auth.user.id);
    console.log('📦 User cart from backend:', userCart);

    if (userCart && userCart.id) {
      // Get the detailed cart items for this cart
      let cartItems = [];
      try {
        cartItems = await cartItemsAPI.getCartItems(userCart.id);
        console.log('🛍️ Cart items from backend:', cartItems);
      } catch (error) {
        console.log('❌ Could not fetch cart items, using empty array');
      }

      // Convert backend cart items to frontend format
      const backendItems = cartItems.map(item => ({
        id: item.product?.id || item.productId,
        productName: item.product?.productName,
        brandName: item.product?.brandName,
        category: item.product?.category,
        price: item.product?.price,
        specialPrice: item.product?.specialPrice,
        image: item.product?.image,
        quantity: item.quantity
      })).filter(item => item.id); // Filter out invalid items

      console.log('🔄 Converted cart items:', backendItems);

      dispatch(setCartItems({
        items: backendItems,
        totalAmount: userCart.totalPrice || 0,
        totalQuantity: backendItems.reduce((sum, item) => sum + item.quantity, 0),
        cartId: userCart.id
      }));

      console.log('✅ Cart loaded from backend successfully');
    } else {
      console.log('❌ No cart found for user in backend');
      // Set empty cart state
      dispatch(setCartItems({
        items: [],
        totalAmount: 0,
        totalQuantity: 0,
        cartId: null
      }));
    }

    dispatch(setLoading(false));
  } catch (error) {
    console.error('❌ Failed to load cart from backend:', error);

    // If error is 404, that means no cart found, which is fine for new users
    if (error.response && error.response.status === 404) {
      console.log('🛒 No cart found for user, starting with empty cart');
      dispatch(setCartItems({
        items: [],
        totalAmount: 0,
        totalQuantity: 0,
        cartId: null
      }));
    } else {
      dispatch(setError('Failed to load cart from server'));
    }
    dispatch(setLoading(false));
  }
};
export const syncCartWithBackend = () => async (dispatch, getState) => {
  const { auth, cart } = getState();

  if (!auth.isAuthenticated || !auth.user) {
    console.log('User not authenticated, skipping backend sync');
    return;
  }

  try {
    console.log('Syncing cart with backend...');

    // If no cart ID, create a new cart first
    let cartId = cart.cartId;
    if (!cartId) {
      const newCart = await cartAPI.createCart({ userId: auth.user.id });
      cartId = newCart.id;
      dispatch(setCartId(cartId));
    }

    // Get current backend cart items
    let backendItems = [];
    try {
      backendItems = await cartItemsAPI.getCartItems(cartId);
    } catch (error) {
      console.log('No existing items in backend cart');
    }

    // Sync each item
    for (const item of cart.items) {
      const existingBackendItem = backendItems.find(backendItem =>
        backendItem.product?.id === item.id
      );

      if (existingBackendItem) {
        // Update quantity if different
        if (existingBackendItem.quantity !== item.quantity) {
          await cartItemsAPI.updateCartItemQuantity(cartId, item.id, item.quantity);
        }
      } else {
        // Add new item
        await cartItemsAPI.addCartItem(cartId, {
          productId: item.id,
          quantity: item.quantity
        });
      }
    }

    // Remove items from backend that are not in local cart
    for (const backendItem of backendItems) {
      const existsInLocal = cart.items.find(item => item.id === backendItem.product?.id);
      if (!existsInLocal) {
        await cartItemsAPI.removeFromCart(cartId, backendItem.product?.id);
      }
    }

    console.log('Cart synced successfully with backend');
  } catch (error) {
    console.error('Failed to sync cart with backend:', error);
  }
};
// In cartSlice.js - Update addToCartWithSync
// In cartSlice.js - Replace the entire addToCartWithSync function with this:
export const addToCartWithSync = (product) => async (dispatch, getState) => {
  const { auth, cart } = getState();

  // Add to local cart first
  dispatch(addToCart(product));

  // If user is authenticated, sync with backend
  if (auth.isAuthenticated && auth.user) {
    try {
      // Use existing cart ID or get user's cart first
      let cartId = cart.cartId;

      if (!cartId) {
        console.log('🛒 No cart ID found, getting user cart from backend...');
        try {
          const userCart = await cartAPI.getCartByUserId(auth.user.id);
          cartId = userCart.id;
          dispatch(setCartId(cartId)); // Save cart ID to state
          console.log('✅ Found user cart ID:', cartId);
        } catch (error) {
          console.error('❌ Failed to get user cart:', error);
          return; // Can't sync without cart ID
        }
      }

      // Check if item already exists in backend cart
      let backendItems = [];
      try {
        backendItems = await cartItemsAPI.getCartItems(cartId);
      } catch (error) {
        console.error('❌ Failed to get backend cart items:', error);
      }

      const existingBackendItem = backendItems.find(item =>
        item.product?.id === product.id || item.productId === product.id
      );

      // Get current quantity from local state after adding
      const currentItem = cart.items.find(item => item.id === product.id);
      const quantity = currentItem ? currentItem.quantity : 1;

      if (existingBackendItem) {
        // Update quantity in backend
        await cartItemsAPI.updateCartItemQuantity(cartId, product.id, quantity);
        console.log('✅ Item quantity updated in backend');
      } else {
        // Add new item to backend
        await cartItemsAPI.addCartItem(cartId, {
          productId: product.id,
          quantity: quantity
        });
        console.log('✅ New item added to backend cart');
      }

    } catch (error) {
      console.error('❌ Failed to sync item with backend cart:', error);
    }
  }
};
export const removeFromCartWithSync = (productId) => async (dispatch, getState) => {
  const { auth, cart } = getState();

  // Remove from local cart
  dispatch(removeFromCart(productId));

  // If user is authenticated, sync with backend
  if (auth.isAuthenticated && auth.user && cart.cartId) {
    try {
      const item = cart.items.find(item => item.id === productId);

      if (item && item.quantity > 0) {
        // Update quantity in backend
        await cartItemsAPI.updateCartItemQuantity(cart.cartId, productId, item.quantity);
      } else {
        // Remove completely from backend
        await cartItemsAPI.removeFromCart(cart.cartId, productId);
      }

      console.log('Cart updated in backend');
    } catch (error) {
      console.error('Failed to update backend cart:', error);
    }
  }
};


// In cartSlice.js - Fix the removeItemCompletelyWithSync thunk
export const removeItemCompletelyWithSync = (productId) => async (dispatch, getState) => {
  const { auth, cart } = getState();

  try {
    // If user is authenticated, remove from backend FIRST
    if (auth.isAuthenticated && auth.user && cart.cartId) {
      console.log('🗑️ Removing item from backend:', { cartId: cart.cartId, productId });
      
      await cartItemsAPI.removeFromCart(cart.cartId, productId);
      console.log('✅ Item removed from backend cart');
    }

    // Then remove from local cart for UI update
    dispatch(removeItemCompletely(productId));
    
  } catch (error) {
    console.error('❌ Failed to remove item from backend cart:', error);
    // Even if backend fails, remove from local cart for better UX
    dispatch(removeItemCompletely(productId));
    
    // Show error toast
    dispatch(showToast({
      message: 'Failed to remove item from server. Please try again.',
      type: 'error'
    }));
  }
};

// Fix the clearCartWithSync thunk
export const clearCartWithSync = () => async (dispatch, getState) => {
  const { auth, cart } = getState();

  try {
    // If user is authenticated, clear backend cart FIRST
    if (auth.isAuthenticated && auth.user && cart.cartId) {
      console.log('🗑️ Clearing entire cart from backend:', cart.cartId);
      
      await cartItemsAPI.clearCart(cart.cartId);
      console.log('✅ Entire cart cleared from backend');
    }

    // Then clear local cart for UI update
    dispatch(clearCart());
    
  } catch (error) {
    console.error('❌ Failed to clear backend cart:', error);
    // Even if backend fails, clear local cart for better UX
    dispatch(clearCart());
    
    // Show error toast
    dispatch(showToast({
      message: 'Failed to clear cart from server. Please try again.',
      type: 'error'
    }));
  }
};

// Fix the updateCartItemQuantityWithSync thunk
export const updateCartItemQuantityWithSync = (productId, newQuantity) => async (dispatch, getState) => {
  const { auth, cart } = getState();

  try {
    // Update local cart first for immediate UI response
    dispatch(setCartItemQuantity({ productId, quantity: newQuantity }));

    // If user is authenticated, sync with backend
    if (auth.isAuthenticated && auth.user && cart.cartId) {
      console.log('🔄 Updating quantity in backend:', { 
        cartId: cart.cartId, 
        productId, 
        newQuantity 
      });
      
      await cartItemsAPI.updateCartItemQuantity(cart.cartId, productId, newQuantity);
      console.log('✅ Item quantity updated in backend to:', newQuantity);
    }
    
  } catch (error) {
    console.error('❌ Failed to sync item quantity with backend cart:', error);
    
    // Show error toast but keep local changes for better UX
    dispatch(showToast({
      message: 'Failed to update quantity on server. Please try again.',
      type: 'error'
    }));
  }
};

// Fix the addToCartWithQuantity thunk
export const addToCartWithQuantity = (product, quantity) => async (dispatch, getState) => {
  const { auth, cart } = getState();

  try {
    // Add to local cart first
    dispatch(addToCartWithQuantityLocal({ product, quantity }));

    // If user is authenticated, sync with backend
    if (auth.isAuthenticated && auth.user) {
      let cartId = cart.cartId;

      if (!cartId) {
        console.log('🛒 No cart ID found, getting user cart from backend...');
        try {
          const userCart = await cartAPI.getCartByUserId(auth.user.id);
          cartId = userCart.id;
          dispatch(setCartId(cartId));
          console.log('✅ Found user cart ID:', cartId);
        } catch (error) {
          console.error('❌ Failed to get user cart:', error);
          return;
        }
      }

      // Add to backend with proper error handling
      await cartItemsAPI.addCartItem(cartId, {
        productId: product.id,
        quantity: quantity
      });
      console.log('✅ New item added to backend cart with quantity:', quantity);

    }
  } catch (error) {
    console.error('❌ Failed to sync item with backend cart:', error);
    
    dispatch(showToast({
      message: 'Failed to add item to server cart. Please try again.',
      type: 'error'
    }));
  }
};
export const {
  setCartItems,
  setCartItemQuantity,
  addToCart,
  addToCartWithQuantityLocal,
  removeFromCart,
  removeItemCompletely,
  clearCart,
  setLoading,
  setError,
  setCartId,
  clearLocalCart,
  recalculateTotals
} = cartSlice.actions;
export default cartSlice.reducer;