import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Provider, useSelector, useDispatch } from 'react-redux';
import { store } from './redux/store';
import 'bootstrap/dist/css/bootstrap.min.css';
// Components
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import ToastNotification from './components/ToastNotification';
// Pages
import Home from './pages/Home';
import Test from './pages/Test';
import SignUp from './pages/SignUp';
import SignIn from './pages/SignIn';
import Cart from './pages/Cart';
import ProductDetails from './pages/ProductDetails';
import OrdersTracking from './pages/OrdersTracking';
import Products from './pages/Products';
import About from './pages/About';
// Admin Pages
import AdminHome from './pages/admin/AdminHome';
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminProducts from './pages/admin/AdminProducts';
import AdminOrders from './pages/admin/AdminOrders';
import Checkout from './pages/Checkout';
import OrderConfirmation from './pages/OrderConfirmation';
import { loginSuccess } from './redux/slices/authSlice';
import { loadCartFromBackend, setCartItems } from './redux/slices/cartSlice'; // Import setCartItems

// Protected Route Component
const ProtectedRoute = ({ children, requireAdmin = false }) => {
  const { isAuthenticated, isAdmin } = useSelector(state => state.auth);
  
  console.log('🛡️ ProtectedRoute Check:', {
    isAuthenticated,
    isAdmin,
    requireAdmin
  });
  
  if (!isAuthenticated) {
    console.log('🚫 Not authenticated - redirecting to /signin');
    return <Navigate to="/signin" />;
  }
  
  if (requireAdmin && !isAdmin) {
    console.log('🚫 Not admin - redirecting to /');
    return <Navigate to="/" />;
  }
  
  console.log('✅ Access granted');
  return children;
};

// Helper functions for localStorage (add these inside AppContent or as separate utils)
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

const getCartKey = (key) => {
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
  
  const userId = getUserId();
  return `${userId}_${key}`;
};

function AppContent() {
  const dispatch = useDispatch();
  const { isAuthenticated, isAdmin, user } = useSelector(state => state.auth);

  // Initialize auth ONLY ONCE when app starts
  useEffect(() => {
    const initializeAuth = () => {
      const token = localStorage.getItem('authToken');
      const userStr = localStorage.getItem('user');
      
      if (token && userStr) {
        try {
          const user = JSON.parse(userStr);
          console.log('🔐 Initializing auth from localStorage for user:', user.username);
          
          // Dispatch login success to set auth state
          dispatch(loginSuccess({ 
            user: {
              id: user.id,
              username: user.username,
              roles: user.roles,
              jwtToken: token
            },
            isAdmin: user.roles?.includes('ROLE_ADMIN') || false,
            token: token
          }));
          
        } catch (error) {
          console.error('❌ Error parsing stored user data:', error);
          localStorage.removeItem('authToken');
          localStorage.removeItem('user');
        }
      } else {
        console.log('👤 No stored auth found, user is guest');
      }
    };
    
    initializeAuth();
  }, [dispatch]);

  // Load cart when user authentication state is confirmed
  useEffect(() => {
    if (isAuthenticated && user) {
      console.log('🔄 User authenticated, loading their cart...');
      dispatch(loadCartFromBackend());
    }
    //  else if (!isAuthenticated) {
    //   console.log('👤 User not authenticated, loading guest cart');
    //   // Load guest cart from localStorage using the imported setCartItems
    //   const guestItems = getSafeLocalStorage(getCartKey('cartItems')) || [];
    //   const guestTotalAmount = parseFloat(localStorage.getItem(getCartKey('cartTotalAmount'))) || 0;
    //   const guestTotalQuantity = parseInt(localStorage.getItem(getCartKey('cartTotalQuantity'))) || 0;
      
    //   dispatch(setCartItems({
    //     items: guestItems,
    //     totalAmount: guestTotalAmount,
    //     totalQuantity: guestTotalQuantity,
    //     cartId: null
    //   }));
    // }
  }, [isAuthenticated, user, dispatch]);

  useEffect(() => {
    console.log('🏠 AppContent - Current auth state:', {
      isAuthenticated,
      isAdmin,
      user: user?.username,
      userRoles: user?.roles
    });
  }, [isAuthenticated, isAdmin, user]);

  return (
    <div className="App">
      <Navbar />
      <main>
        <Routes>
          <Route path="/hello" element={<Test/>}/>
          {/* Public Routes */}
          <Route path="/" element={<Home />} />
          <Route path="/signup" element={<SignUp />} />
          <Route path="/signin" element={<SignIn />} />
          <Route 
            path="/cart" 
            element={
              <ProtectedRoute>
                <Cart />
              </ProtectedRoute>
            } 
          />
          <Route path="/product/:id" element={<ProductDetails />} />
          <Route path="/orders" element={<OrdersTracking />} />
          <Route path="/products" element={<Products />} />
          <Route path="/about" element={<About />} />
          <Route path="/checkout" element={<Checkout />} />
          <Route path="/order-confirmation" element={<OrderConfirmation />} />
          
          {/* Admin Routes */}
          <Route path="/admin" element={
            <ProtectedRoute requireAdmin>
              <AdminHome />
            </ProtectedRoute>
          }>
            <Route index element={<AdminDashboard />} />
            <Route path="products" element={<AdminProducts />} />
            <Route path="orders" element={<AdminOrders />} />
          </Route>
          
          {/* Fallback route */}
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </main>
      <Footer />
      <ToastNotification />
    </div>
  );
}

function App() {
  return (
    <Provider store={store}>
      <Router>
        <AppContent />
      </Router>
    </Provider>
  );
}

export default App;