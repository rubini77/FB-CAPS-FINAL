import React from 'react';
import { Navbar as BootstrapNavbar, Nav, Container, Badge, Button } from 'react-bootstrap';
import { LinkContainer } from 'react-router-bootstrap';
import { useSelector, useDispatch } from 'react-redux';
import { logoutUser } from '../redux/slices/authSlice';
import { showToast } from '../redux/slices/toastSlice';
import { useNavigate } from 'react-router-dom';
import { clearLocalCart } from '../redux/slices/cartSlice';

const Navbar = () => {
  const { isAuthenticated, isAdmin, user } = useSelector(state => state.auth);
  const { totalQuantity } = useSelector(state => state.cart);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleLogout = () => {
    dispatch(clearLocalCart());
    dispatch(logoutUser());
    dispatch(showToast({
      message: 'Logged out successfully!',
      type: 'success'
    }));
    navigate('/');
  };

  return (
    <BootstrapNavbar bg="success" variant="dark" expand="lg" sticky="top">
      <Container>
        <LinkContainer to="/">
          <BootstrapNavbar.Brand>🌱 Organic Store</BootstrapNavbar.Brand>
        </LinkContainer>
        
        <BootstrapNavbar.Toggle aria-controls="basic-navbar-nav" />
        <BootstrapNavbar.Collapse id="basic-navbar-nav">
          <Nav className="me-auto">
            <LinkContainer to="/">
              <Nav.Link>Home</Nav.Link>
            </LinkContainer>
            <LinkContainer to="/products">
              <Nav.Link>Products</Nav.Link>
            </LinkContainer>
            <LinkContainer to="/about">
              <Nav.Link>About</Nav.Link>
            </LinkContainer>
          </Nav>
          
          <Nav>
            {isAuthenticated ? (
              <>
                {/* Only show cart for non-admin users */}
                {!isAdmin && (
                  <LinkContainer to="/cart" className="position-relative">
                   
                    <Nav.Link>
                      🛒 Cart
                      {totalQuantity > 0 && (
                        <Badge bg="danger" className="position-absolute top-0 start-100 translate-middle">
                          {totalQuantity}
                        </Badge>
                      )}
                    </Nav.Link>
                    
                  </LinkContainer>
                )}
                
                {/* Show admin link for admin users */}
                {isAdmin && (
                  <LinkContainer to="/admin">
                    <Nav.Link>👨‍💼 Admin Dashboard</Nav.Link>
                  </LinkContainer>
                )}
                
                {/* Show orders link for regular users */}
                {!isAdmin && (
                  <LinkContainer to="/orders">
                    <Nav.Link>📦 Orders</Nav.Link>
                  </LinkContainer>
                )}
                
                {/* User profile dropdown or menu */}
                <Nav.Link disabled className="text-light">
                  👤 {user?.username || 'User'}
                </Nav.Link>
                
                {/* Logout Button */}
                <Button 
                  variant="outline-light" 
                  size="sm" 
                  onClick={handleLogout}
                  className="ms-2"
                >
                  🚪 Logout
                </Button>
              </>
            ) : (
              <>
                <LinkContainer to="/signin">
                  <Nav.Link>🔐 Sign In</Nav.Link>
                </LinkContainer>
                <LinkContainer to="/signup">
                  <Nav.Link>📝 Sign Up</Nav.Link>
                </LinkContainer>
              </>
            )}
          </Nav>
        </BootstrapNavbar.Collapse>
      </Container>
    </BootstrapNavbar>
  );
};

export default Navbar;