import React, { useEffect } from 'react';
import { Container, Row, Col, Card, Button, Badge, Alert } from 'react-bootstrap';
import { useNavigate, useLocation } from 'react-router-dom';
import { useSelector } from 'react-redux';
const OrderConfirmation = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { currentOrder } = useSelector(state => state.orders);
  const order = location.state?.order || currentOrder;
  useEffect(() => {
    if (!order) {
      navigate('/');
    }
  }, [order, navigate]);
  if (!order) {
    return (
      <Container className="my-5">
        <Alert variant="warning" className="text-center">
          No order found. Please place an order first.
        </Alert>
      </Container>
    );
  }
  const getStatusVariant = (status) => {
    switch (status?.toLowerCase()) {
      case 'delivered': return 'success';
      case 'shipped': return 'primary';
      case 'processing': return 'warning';
      case 'cancelled': return 'danger';
      default: return 'secondary';
    }
  };
  return (
    <Container className="my-5">
      <Row className="justify-content-center">
        <Col lg={8}>
          <Card className="shadow border-0 text-center">
            <Card.Body className="p-5">
              {/* Success Icon */}
              <div className="mb-4">
                <span style={{ fontSize: '4rem' }}>🎉</span>
              </div>
              {/* Success Message */}
              <h2 className="text-success mb-3">Order Confirmed!</h2>
              <p className="text-muted mb-4">
                Thank you for your purchase. Your order has been successfully placed.
              </p>
              {/* Order Details */}
              <Card className="bg-light border-0 mb-4">
                <Card.Body>
                  <Row className="text-start">
                    <Col md={6}>
                      <h6 className="text-muted">Order ID</h6>
                      <p className="fw-bold">{order.orderId}</p>
                    </Col>
                    <Col md={6}>
                      <h6 className="text-muted">Order Status</h6>
                      <Badge bg={getStatusVariant(order.orderStatus)} className="fs-6">
                        {order.orderStatus || 'PROCESSING'}
                      </Badge>
                    </Col>
                    <Col md={6}>
                      <h6 className="text-muted">Order Date</h6>
                      <p className="fw-bold">
                        {new Date(order.orderDate).toLocaleDateString()}
                      </p>
                    </Col>
                    <Col md={6}>
                      <h6 className="text-muted">Total Amount</h6>
                      <p className="fw-bold text-success fs-5">
                        Rs.{order.totalAmount?.toFixed(2)}
                      </p>
                    </Col>
                    <Col md={12}>
                      <h6 className="text-muted">Shipping Address</h6>
                      <p className="fw-bold">{order.address}</p>
                    </Col>
                  </Row>
                </Card.Body>
              </Card>
              {/* Order Items */}
              <Card className="border-0 mb-4">
                <Card.Header className="bg-success text-white">
                  <h6 className="mb-0">Order Items</h6>
                </Card.Header>
                <Card.Body>
                  {order.orderItems?.map(item => (
                    <div key={item.orderItemId} className="d-flex justify-content-between align-items-center mb-3 pb-3 border-bottom">
                      <div className="d-flex align-items-center">
                        <img 
                          src={`${process.env.REACT_APP_API_URL}/public/get-product-image/${item.product?.image}`}
                          alt={item.product?.productName}
                          style={{ width: '50px', height: '50px', objectFit: 'cover', borderRadius: '8px' }}
                          className="me-3"
                          onError={(e) => {
                            e.target.src = '/placeholder-image.png';
                          }}
                        />
                        <div>
                          <h6 className="mb-1">{item.product?.productName}</h6>
                          <small className="text-muted">
                            Qty: {item.quantity} × Rs.{item.orderedProductPrice}
                          </small>
                        </div>
                      </div>
                      <strong className="text-success">
                        Rs.{(item.orderedProductPrice * item.quantity).toFixed(2)}
                      </strong>
                    </div>
                  ))}
                </Card.Body>
              </Card>
              {/* Action Buttons */}
              <div className="d-grid gap-2 d-md-flex justify-content-md-center">
                <Button 
                  variant="success" 
                  onClick={() => navigate('/orders')}
                  className="me-md-2"
                >
                  📋 View My Orders
                </Button>
                <Button 
                  variant="outline-success" 
                  onClick={() => navigate('/')}
                >
                  🏠 Continue Shopping
                </Button>
              </div>
              {/* Additional Info */}
              <div className="mt-4 pt-3 border-top">
                <small className="text-muted">
                  A confirmation email has been sent to your registered email address. 
                  You can track your order status in your account.
                </small>
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
};
export default OrderConfirmation;