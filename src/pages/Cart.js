import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Table, Button, Alert, Badge, Spinner } from 'react-bootstrap';
import { useSelector, useDispatch } from 'react-redux';
import {
  updateCartItemQuantityWithSync,
  clearCartWithSync,
  removeItemCompletelyWithSync,
  recalculateTotals,
  loadCartFromBackend,
  syncCartWithBackend
} from '../redux/slices/cartSlice';
import { showToast } from '../redux/slices/toastSlice';
import { useNavigate } from 'react-router-dom';

const Cart = () => {
  const { items, totalAmount, totalQuantity, loading, error, cartId } = useSelector(state => state.cart);
  const { isAuthenticated, user } = useSelector(state => state.auth);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [clearingCart, setClearingCart] = useState(false);
  const [removingItems, setRemovingItems] = useState({});

  // Sync cart when component mounts and when authentication changes
  useEffect(() => {
    if (isAuthenticated) {
      console.log('User authenticated, loading cart from backend...');
      dispatch(loadCartFromBackend());
    } else {
      console.log('User not authenticated, using local cart only');
    }
  }, [isAuthenticated, dispatch]);

  // Recalculate totals on component mount and when items change
  useEffect(() => {
    const calculatedTotal = items.reduce((total, item) => {
      const itemPrice = item.specialPrice || item.price;
      return total + (itemPrice * item.quantity);
    }, 0);

    const calculatedQuantity = items.reduce((total, item) => total + item.quantity, 0);

    if (Math.abs(calculatedTotal - totalAmount) > 0.01 || calculatedQuantity !== totalQuantity) {
      console.log('Cart totals mismatch, recalculating...');
      dispatch(recalculateTotals());
    }
  }, [items, totalAmount, totalQuantity, dispatch]);

  const handleIncreaseQuantity = async (item) => {
  const newQuantity = item.quantity + 1;
  try {
    await dispatch(updateCartItemQuantityWithSync(item.id, newQuantity));
    dispatch(showToast({
      message: `➕ ${item.productName} quantity increased!`,
      type: 'success'
    }));
  } catch (error) {
    console.error('Increase quantity error:', error);
  }
};

  const handleDecreaseQuantity = async (item) => {
  const newQuantity = item.quantity - 1;
  if (newQuantity === 0) {
    await handleRemoveItemCompletely(item.id, item.productName);
  } else {
    try {
      await dispatch(updateCartItemQuantityWithSync(item.id, newQuantity));
      dispatch(showToast({
        message: `➖ ${item.productName} quantity decreased!`,
        type: 'warning'
      }));
    } catch (error) {
      console.error('Decrease quantity error:', error);
    }
  }
};

//
const handleRemoveItemCompletely = async (productId, productName) => {
  setRemovingItems(prev => ({ ...prev, [productId]: true }));
  try {
    // This will now properly call the backend API
    await dispatch(removeItemCompletelyWithSync(productId)).unwrap();
    dispatch(showToast({
      message: `🗑️ ${productName} removed from cart!`,
      type: 'error'
    }));
  } catch (error) {
    console.error('Remove item error:', error);
    dispatch(showToast({
      message: `❌ Failed to remove ${productName} from server`,
      type: 'error'
    }));
  } finally {
    setRemovingItems(prev => ({ ...prev, [productId]: false }));
  }
};





  const handleClearCart = async () => {
  if (items.length === 0) {
    dispatch(showToast({
      message: 'Your cart is already empty!',
      type: 'info'
    }));
    return;
  }

  if (!window.confirm('Are you sure you want to clear your entire cart? This action cannot be undone.')) {
    return;
  }

    setClearingCart(true);
  try {
    // This will now properly call the backend API
    await dispatch(clearCartWithSync()).unwrap();
    dispatch(showToast({
      message: '🛒 Cart cleared successfully!',
      type: 'success'
    }));
  } catch (error) {
    console.error('Clear cart error:', error);
    dispatch(showToast({
      message: '❌ Failed to clear cart from server. Please try again.',
      type: 'error'
    }));
  } finally {
    setClearingCart(false);
  }
};
  const handleCheckout = () => {
    if (!isAuthenticated) {
      dispatch(showToast({
        message: '🔐 Please sign in to checkout!',
        type: 'warning'
      }));
      navigate('/signin');
      return;
    }

    if (items.length === 0) {
      dispatch(showToast({
        message: '🛒 Your cart is empty!',
        type: 'error'
      }));
      return;
    }

    // Sync with backend before checkout
    if (isAuthenticated) {
      dispatch(syncCartWithBackend());
    }

    // Navigate to checkout page
    dispatch(showToast({
      message: '✅ Proceeding to checkout!',
      type: 'success'
    }));
    navigate('/checkout');
  };

  const calculateTax = () => totalAmount * 0.1;
  const shippingCost = totalAmount > 50 ? 0 : 5.00;
  const finalTotal = totalAmount + calculateTax() + shippingCost;

  // Loading state
  if (loading) {
    return (
      <Container className="my-5 text-center">
        <Spinner animation="border" role="status" variant="success" className="me-2" />
        <span>Loading cart...</span>
      </Container>
    );
  }

  // Empty cart state
  if (items.length === 0) {
    return (
      <Container className="my-5">
        <Row className="justify-content-center">
          <Col md={8} lg={6}>
            <Card className="text-center shadow border-0">
              <Card.Body className="p-5">
                <div className="mb-4">
                  <i className="fas fa-shopping-cart text-muted" style={{ fontSize: '4rem' }}></i>
                </div>
                <h3 className="text-muted mb-3">Your cart is empty</h3>
                <p className="text-muted mb-4">
                  {isAuthenticated ? 'Start adding some organic goodness to your cart!' : 'Sign in to sync your cart across devices!'}
                </p>
                <div className="d-grid gap-2 d-md-flex justify-content-md-center">
                  <Button
                    variant="success"
                    size="lg"
                    onClick={() => navigate('/')}
                    className="me-md-2"
                  >
                    <i className="fas fa-home me-2"></i>
                    Continue Shopping
                  </Button>
                  <Button
                    variant="outline-success"
                    size="lg"
                    onClick={() => navigate('/products')}
                  >
                    <i className="fas fa-box me-2"></i>
                    Browse Products
                  </Button>
                </div>
              </Card.Body>
            </Card>
          </Col>
        </Row>
      </Container>
    );
  }

  return (
    <Container className="my-5">
      <Row className="mb-4">
        <Col>
          <div className="d-flex justify-content-between align-items-center">
            <h1 className="text-success">🛒 Shopping Cart</h1>
            <div className="d-flex align-items-center">
              {isAuthenticated && (
                <Badge bg="info" className="me-2">
                  Synced
                </Badge>
              )}
              <Badge bg="success" className="fs-6">
                {totalQuantity} {totalQuantity === 1 ? 'item' : 'items'}
              </Badge>
            </div>
          </div>
          <p className="text-muted">Review your organic selections before checkout</p>
        </Col>
      </Row>

      <Row>
        {/* Cart Items */}
        <Col lg={8} className="mb-4">
          <Card className="shadow-sm border-0">
            <Card.Header className="bg-light d-flex justify-content-between align-items-center">
              <h5 className="mb-0">Cart Items</h5>
              <Button
                variant="outline-danger"
                size="sm"
                onClick={handleClearCart}
                disabled={clearingCart || items.length === 0}
              >
                {clearingCart ? (
                  <>
                    <Spinner animation="border" size="sm" className="me-2" />
                    Clearing...
                  </>
                ) : (
                  '🗑️ Clear Cart'
                )}
              </Button>
            </Card.Header>
            <Card.Body className="p-0">
              <Table responsive className="mb-0">
                <thead className="bg-light">
                  <tr>
                    <th className="border-0">Product</th>
                    <th className="border-0 text-center">Price</th>
                    <th className="border-0 text-center">Quantity</th>
                    <th className="border-0 text-center">Total</th>
                    <th className="border-0 text-center">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {items.map(item => {
                    const itemPrice = item.specialPrice || item.price;
                    const itemTotal = itemPrice * item.quantity;
                    const isRemoving = removingItems[item.id];

                    return (
                      <tr key={item.id} className="align-middle">
                        <td>
                          <div className="d-flex align-items-center">
                            <img
                              src={item.image && item.image.startsWith('http') 
                                ? item.image 
                                : `${process.env.REACT_APP_API_URL}/public/get-product-image/${item.image}`
                              }
                              alt={item.productName}
                              style={{
                                width: '60px',
                                height: '60px',
                                objectFit: 'cover',
                                borderRadius: '8px'
                              }}
                              className="me-3"
                              onError={(e) => {
                                e.target.src = '/placeholder-image.png';
                              }}
                            />
                            <div>
                              <h6 className="mb-1 text-success">{item.productName}</h6>
                              <small className="text-muted">{item.brandName}</small>
                              <br />
                              <small className="text-muted">{item.category}</small>
                            </div>
                          </div>
                        </td>
                        <td className="text-center">
                          <div>
                            <strong>Rs.{itemPrice.toFixed(2)}</strong>
                            {item.specialPrice && item.specialPrice < item.price && (
                              <div className="text-muted text-decoration-line-through small">
                                Rs.{item.price.toFixed(2)}
                              </div>
                            )}
                          </div>
                        </td>
                        <td className="text-center">
                          <div className="d-flex align-items-center justify-content-center">
                            <Button
                              variant="outline-secondary"
                              size="sm"
                              onClick={() => handleDecreaseQuantity(item)}
                              disabled={item.quantity <= 1 || isRemoving}
                              style={{ width: '40px' }}
                            >
                              -
                            </Button>
                            <span className="mx-3 fw-bold" style={{ minWidth: '30px' }}>
                              {item.quantity}
                            </span>
                            <Button
                              variant="outline-secondary"
                              size="sm"
                              onClick={() => handleIncreaseQuantity(item)}
                              disabled={isRemoving}
                              style={{ width: '40px' }}
                            >
                              +
                            </Button>
                          </div>
                        </td>
                        <td className="text-center">
                          <strong className="text-success">
                            Rs.{itemTotal.toFixed(2)}
                          </strong>
                        </td>
                        <td className="text-center">
                          <Button
                            variant="outline-danger"
                            size="sm"
                            onClick={() => handleRemoveItemCompletely(item.id, item.productName)}
                            disabled={isRemoving}
                            title="Remove item completely"
                          >
                            {isRemoving ? (
                              <Spinner animation="border" size="sm" />
                            ) : (
                              '🗑️ Remove'
                            )}
                          </Button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </Table>
            </Card.Body>
          </Card>
        </Col>

        {/* Order Summary */}
        <Col lg={4}>
          <Card className="shadow-sm border-0 sticky-top" style={{ top: '100px' }}>
            <Card.Header className="bg-success text-white">
              <h5 className="mb-0">💰 Order Summary</h5>
            </Card.Header>
            <Card.Body>
              <div className="d-flex justify-content-between mb-2">
                <span>Subtotal ({totalQuantity} items):</span>
                <span>Rs.{totalAmount.toFixed(2)}</span>
              </div>

              <div className="d-flex justify-content-between mb-2">
                <span>Shipping:</span>
                <span className={shippingCost === 0 ? 'text-success' : ''}>
                  {shippingCost === 0 ? 'FREE 🎉' : `Rs.${shippingCost.toFixed(2)}`}
                </span>
              </div>

              <div className="d-flex justify-content-between mb-2">
                <span>Tax (10%):</span>
                <span>Rs.{calculateTax().toFixed(2)}</span>
              </div>

              <hr />

              <div className="d-flex justify-content-between mb-3 fs-5">
                <strong>Total:</strong>
                <strong className="text-success">Rs.{finalTotal.toFixed(2)}</strong>
              </div>

              {shippingCost > 0 && (
                <Alert variant="info" className="small text-center">
                  🚚 Add Rs.{(50 - totalAmount).toFixed(2)} more for <strong>FREE shipping!</strong>
                </Alert>
              )}

              {!isAuthenticated && (
                <Alert variant="warning" className="small">
                  🔐 Please sign in to complete your purchase and track your orders.
                </Alert>
              )}

              <div className="d-grid gap-2">
                <Button
                  variant="success"
                  size="lg"
                  onClick={handleCheckout}
                  className="fw-bold"
                  disabled={items.length === 0}
                >
                  🛍️ Proceed to Checkout
                </Button>
                <Button
                  variant="outline-success"
                  onClick={() => navigate('/')}
                >
                  🏠 Continue Shopping
                </Button>
                <Button
                  variant="outline-secondary"
                  onClick={() => navigate('/products')}
                >
                  📦 Browse More Products
                </Button>
              </div>

              {/* Security Features */}
              <div className="mt-4 pt-3 border-top">
                <div className="d-flex justify-content-around text-center text-muted small">
                  <div>
                    <div>🔒</div>
                    <div>Secure Payment</div>
                  </div>
                  <div>
                    <div>🚚</div>
                    <div>Fast Delivery</div>
                  </div>
                  <div>
                    <div>↩️</div>
                    <div>Easy Returns</div>
                  </div>
                </div>
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Additional Features */}
      <Row className="mt-4">
        <Col md={6}>
          <Card className="border-0 bg-light">
            <Card.Body>
              <h6>💡 Need Help?</h6>
              <p className="small text-muted mb-0">
                Contact our customer support for any questions about your order.
              </p>
            </Card.Body>
          </Card>
        </Col>
        <Col md={6}>
          <Card className="border-0 bg-light">
            <Card.Body>
              <h6>🌱 Why Choose Organic?</h6>
              <p className="small text-muted mb-0">
                All our products are certified organic and sustainably sourced.
              </p>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
};

export default Cart;