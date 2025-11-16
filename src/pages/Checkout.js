import React, { useState } from 'react';
import { Container, Row, Col, Card, Form, Button, Alert, Spinner } from 'react-bootstrap';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { createOrderWithPayment } from '../redux/slices/ordersSlice';
import { clearCart } from '../redux/slices/cartSlice';
import { showToast } from '../redux/slices/toastSlice';

const Checkout = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { items, totalAmount, totalQuantity } = useSelector(state => state.cart);
  const { user, isAuthenticated } = useSelector(state => state.auth);
  const { loading, error } = useSelector(state => state.orders);
  
  const [formData, setFormData] = useState({
    address: '',
    paymentMethod: 'COD',
  });
  
  const [formErrors, setFormErrors] = useState({});

  // Calculate order totals
  const calculateTax = () => totalAmount * 0.1;
  const shippingCost = totalAmount > 50 ? 0 : 5.00;
  const finalTotal = totalAmount + calculateTax() + shippingCost;

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));

    if (formErrors[name]) {
      setFormErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const validateForm = () => {
    const errors = {};
    if (!formData.address.trim()) {
      errors.address = 'Shipping address is required';
    }
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

   // SIMPLIFIED ORDER PLACEMENT - No Stripe redirect
  const handlePlaceOrder = async () => {
    if (!validateForm()) return;

    if (!isAuthenticated) {
      dispatch(showToast({
        message: 'Please sign in to place order',
        type: 'error'
      }));
      navigate('/signin');
      return;
    }

    if (formData.paymentMethod === 'CARD' && finalTotal < 45) {
    dispatch(showToast({
      message: 'Card payments require minimum ₹45. Please add more items.',
      type: 'error'
    }));
    return;
  }

    if (items.length === 0) {
      dispatch(showToast({
        message: 'Your cart is empty',
        type: 'error'
      }));
      navigate('/cart');
      return;
    }

    try {
      // Prepare order data (simplified - no complex payment object needed)
      const orderData = {
        address: formData.address,
        payment: {
          amount: finalTotal
          // Other payment details will be handled by backend
        }
      };

      console.log('🛒 Placing order with payment method:', formData.paymentMethod);
      
      // Use the simplified thunk
      const result = await dispatch(createOrderWithPayment({
        orderData,
        paymentMethod: formData.paymentMethod
      })).unwrap();

      console.log('✅ Order placed successfully:', result);

      // Navigate to confirmation page for both COD and CARD
      navigate('/order-confirmation', { state: { order: result.order } });
      
    } catch (error) {
      console.error('❌ Order placement failed:', error);
      // Error handling is done in the thunk
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    handlePlaceOrder();
  };

  // ... your existing authentication and empty cart checks remain the same
  if (!isAuthenticated) {
    return (
      <Container className="my-5">
        <Row className="justify-content-center">
          <Col md={6}>
            <Card className="text-center shadow">
              <Card.Body className="p-5">
                <h3 className="text-warning mb-4">🔐 Authentication Required</h3>
                <p className="text-muted mb-4">
                  Please sign in to proceed with checkout
                </p>
                <Button
                  variant="success"
                  onClick={() => navigate('/signin')}
                  size="lg"
                >
                  Sign In
                </Button>
              </Card.Body>
            </Card>
          </Col>
        </Row>
      </Container>
    );
  }

  if (items.length === 0) {
    return (
      <Container className="my-5">
        <Row className="justify-content-center">
          <Col md={6}>
            <Card className="text-center shadow">
              <Card.Body className="p-5">
                <h3 className="text-muted mb-4">🛒 Cart is Empty</h3>
                <p className="text-muted mb-4">
                  Your cart is empty. Add some products to checkout.
                </p>
                <Button
                  variant="success"
                  onClick={() => navigate('/')}
                  size="lg"
                >
                  Continue Shopping
                </Button>
              </Card.Body>
            </Card>
          </Col>
        </Row>
      </Container>
    );
  }

  return (
    <Container className="my-4">
      <Row>
        <Col>
          <h1 className="text-success mb-4">🛍️ Checkout</h1>
        </Col>
      </Row>
      
      {error && (
        <Alert variant="danger" className="mb-4">
          {error}
        </Alert>
      )}
      
      <Form onSubmit={handleSubmit}>
        <Row>
          <Col lg={8} className="mb-4">
            <Card className="shadow-sm border-0">
              <Card.Header className="bg-light">
                <h5 className="mb-0">🚚 Shipping & Payment Details</h5>
              </Card.Header>
              <Card.Body>
                {/* Shipping Address */}
                <div className="mb-4">
                  <h6 className="text-success mb-3">📍 Shipping Address</h6>
                  <Form.Group>
                    <Form.Label>Full Address *</Form.Label>
                    <Form.Control
                      as="textarea"
                      rows={3}
                      name="address"
                      value={formData.address}
                      onChange={handleInputChange}
                      isInvalid={!!formErrors.address}
                      placeholder="Enter your complete shipping address"
                      required
                    />
                    <Form.Control.Feedback type="invalid">
                      {formErrors.address}
                    </Form.Control.Feedback>
                  </Form.Group>
                </div>
                
                {/* Payment Method */}
                <div className="mb-4">
                  <h6 className="text-success mb-3">💳 Payment Method</h6>
                  <Form.Group className="mb-3">
                    <Form.Check
                      type="radio"
                      name="paymentMethod"
                      value="COD"
                      checked={formData.paymentMethod === 'COD'}
                      onChange={handleInputChange}
                      label={
                        <div>
                          <strong>💰 Cash on Delivery (COD)</strong>
                          <small className="text-muted d-block">Pay when you receive your order</small>
                        </div>
                      }
                    />
                  </Form.Group>
                  <Form.Group>
                    <Form.Check
                      type="radio"
                      name="paymentMethod"
                      value="CARD"
                      checked={formData.paymentMethod === 'CARD'}
                      onChange={handleInputChange}
                      label={
                        <div>
                          <strong>💳 Pay with Card</strong>
                          <small className="text-muted d-block">Secure payment with Stripe</small>
                        </div>
                      }
                    />
                  </Form.Group>
                </div>

                {formData.paymentMethod === 'CARD' && (
                  <div className="mb-4 p-3 border rounded bg-light">
                    <h6 className="text-success mb-2">🔒 Secure Payment</h6>
                    <p className="text-muted mb-0 small">
                      You'll be redirected to Stripe's secure payment page. 
                      No card details are stored on our servers.
                    </p>
                  </div>
                )}
              </Card.Body>
            </Card>
          </Col>

          {/* Order Summary */}
          <Col lg={4}>
            <Card className="shadow-sm border-0" style={{ top: '100px' }}>
              <Card.Header className="bg-success text-white">
                <h5 className="mb-0">📦 Order Summary</h5>
              </Card.Header>
              <Card.Body>
                {/* Order Items */}
                <div className="mb-3">
                  <h6 className="text-muted mb-2">Items ({totalQuantity})</h6>
                  {items.map(item => (
                    <div key={item.id} className="d-flex justify-content-between align-items-center mb-2 pb-2 border-bottom">
                      <div className="flex-grow-1">
                        <small className="d-block text-truncate" style={{ maxWidth: '150px' }}>
                          {item.productName}
                        </small>
                        <small className="text-muted">
                          {item.quantity} x Rs.{item.specialPrice || item.price}
                        </small>
                      </div>
                      <small className="fw-bold">
                        Rs.{((item.specialPrice || item.price) * item.quantity).toFixed(2)}
                      </small>
                    </div>
                  ))}
                </div>
                
                {/* Price Breakdown */}
                <div className="mb-2">
                  <div className="d-flex justify-content-between mb-1">
                    <span>Subtotal:</span>
                    <span>Rs.{totalAmount.toFixed(2)}</span>
                  </div>
                  <div className="d-flex justify-content-between mb-1">
                    <span>Shipping:</span>
                    <span className={shippingCost === 0 ? 'text-success' : ''}>
                      {shippingCost === 0 ? 'FREE' : `Rs.${shippingCost.toFixed(2)}`}
                    </span>
                  </div>
                  <div className="d-flex justify-content-between mb-1">
                    <span>Tax (10%):</span>
                    <span>Rs.{calculateTax().toFixed(2)}</span>
                  </div>
                  <hr />
                  <div className="d-flex justify-content-between mb-3 fs-5">
                    <strong>Total:</strong>
                    <strong className="text-success">Rs.{finalTotal.toFixed(2)}</strong>
                  </div>
                </div>

                {/* Place Order Button */}
                <Button
                  variant="success"
                  type="submit"
                  className="w-100 fw-bold py-3"
                  disabled={loading}
                >
                  {loading ? (
                    <>
                      <Spinner animation="border" size="sm" className="me-2" />
                      {formData.paymentMethod === 'CARD' ? 'Processing...' : 'Placing Order...'}
                    </>
                  ) : formData.paymentMethod === 'CARD' ? (
                    `💳 Pay Now - Rs.${finalTotal.toFixed(2)}`
                  ) : (
                    `🛒 Place Order - Rs.${finalTotal.toFixed(2)}`
                  )}
                </Button>

                <Button
                  variant="outline-secondary"
                  onClick={() => navigate('/cart')}
                  className="w-100 mt-2"
                >
                  ← Back to Cart
                </Button>
              </Card.Body>
            </Card>
          </Col>
        </Row>
      </Form>
    </Container>
  );
};

export default Checkout;