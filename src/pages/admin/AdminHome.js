import React from 'react';
import { Container, Row, Col, Nav, Button } from 'react-bootstrap';
import { LinkContainer } from 'react-router-bootstrap';
import { Outlet, useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { logoutUser } from '../../redux/slices/authSlice';
import { showToast } from '../../redux/slices/toastSlice';

const AdminHome = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleLogout = () => {
    dispatch(logoutUser());
    dispatch(showToast({
      message: 'Admin logged out successfully!',
      type: 'success'
    }));
    navigate('/');
  };

  return (
    <Container fluid>
      <Row>
        {/* Sidebar */}
        <Col md={3} lg={2} className="bg-light vh-100">
          <div className="d-flex flex-column p-3">
            <h4 className="text-success mb-4">🌱 Admin Panel</h4>
            
            <Nav className="flex-column">
              <LinkContainer to="/admin">
                <Nav.Link className="mb-2">📊 Dashboard</Nav.Link>
              </LinkContainer>
              <LinkContainer to="/admin/products">
                <Nav.Link className="mb-2">📦 Products</Nav.Link>
              </LinkContainer>
              <LinkContainer to="/admin/orders">
                <Nav.Link className="mb-2">📋 Orders</Nav.Link>
              </LinkContainer>
              
              {/* Logout Button in Sidebar */}
              <Button 
                variant="outline-danger" 
                onClick={handleLogout}
                className="mt-4"
              >
                🚪 Logout
              </Button>
            </Nav>
          </div>
        </Col>

        {/* Main Content */}
        <Col md={9} lg={10} className="ms-auto">
          <div className="p-4">
            <Outlet />
          </div>
        </Col>
      </Row>
    </Container>
  );
};

export default AdminHome;