// In OrdersTracking.js - Use fetchUserOrders
import React, { useEffect, useRef, useState } from 'react';
import { Container, Row, Col, Card, Table, Badge, Alert, Spinner } from 'react-bootstrap';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { fetchUserOrders } from '../redux/slices/ordersSlice';

const OrdersTracking = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { isAuthenticated, user } = useSelector(state => state.auth);
  const { orders, loading, error } = useSelector(state => state.orders);
  const hasFetchedRef = useRef(false);

  // DEBUG: Track everything
  console.log('🎨 OrdersTracking RENDER - orders count:', orders.length);
  console.log('📋 Orders IDs:', orders.map(order => order.orderId || order.id));
  
  useEffect(() => {
     if (isAuthenticated && !loading && !hasFetchedRef.current) {
      dispatch(fetchUserOrders());
       hasFetchedRef.current = true; 
    }
  }, [isAuthenticated, dispatch, loading]);
  console.log('📦 ABOUT TO RENDER ORDERS:', orders.length);

  const getStatusVariant = (status) => {
    switch (status?.toLowerCase()) {
      case 'delivered': return 'success';
      case 'shipped': return 'primary';
      case 'processing': return 'warning';
      case 'confirmed': return 'info';
      case 'cancelled': return 'danger';
      case 'pending': return 'secondary';
      default: return 'secondary';
    }
  };

  const getStatusText = (status) => {
    if (!status) return 'Pending';
    return status.charAt(0).toUpperCase() + status.slice(1).toLowerCase();
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  if (!isAuthenticated) {
    return (
      <Container className="my-5">
        <Alert variant="warning">
          Please <Alert.Link onClick={() => navigate('/signin')}>sign in</Alert.Link> to view your orders.
        </Alert>
      </Container>
    );
  }

  if (loading) {
    return (
      <Container className="my-5 text-center">
        <Spinner animation="border" role="status" variant="success" />
        <div className="mt-2">Loading your orders...</div>
      </Container>
    );
  }

  return (
    <Container className="my-5">
      <Row>
        <Col>
          <h2 className="text-success mb-4">📦 My Orders</h2>
          <p className="text-muted">Track your order status and history</p>
        </Col>
      </Row>

      {error && (
        <Alert variant="danger" className="mb-4">
          {error}
        </Alert>
      )}

      {orders.length === 0 ? (
        <Card>
          <Card.Body className="text-center py-5">
            <div className="mb-4">
              <span style={{ fontSize: '4rem' }}>📦</span>
            </div>
            <h4>No orders found</h4>
            <p className="text-muted mb-4">You haven't placed any orders yet.</p>
            <button 
              className="btn btn-success"
              onClick={() => navigate('/')}
            >
              🛒 Start Shopping
            </button>
          </Card.Body>
        </Card>
      ) : (
        <div className="orders-list">
          {orders.map(order => (
            <Card key={order.orderId || order.id} className="mb-4 shadow-sm">
              <Card.Header className="bg-light">
                <Row className="align-items-center">
                  <Col md={6}>
                    <h5 className="mb-1">Order #{order.orderId || order.id}</h5>
                    <small className="text-muted">
                      Placed on {formatDate(order.orderDate || order.createdAt)}
                    </small>
                  </Col>
                  <Col md={6} className="text-md-end">
                    <Badge bg={getStatusVariant(order.orderStatus)} className="fs-6">
                      {getStatusText(order.orderStatus)}
                    </Badge>
                    <div className="mt-1">
                      <strong className="text-success">
                        Rs.{(order.totalAmount || order.total)?.toFixed(2)}
                      </strong>
                    </div>
                  </Col>
                </Row>
              </Card.Header>
              <Card.Body>
                {/* Order Items */}
                <h6 className="mb-3">Items:</h6>
                <div className="table-responsive">
                  <Table bordered>
                    <thead>
                      <tr>
                        <th>Product</th>
                        <th>Quantity</th>
                        <th>Price</th>
                        <th>Total</th>
                      </tr>
                    </thead>
                  <tbody>
  {(order.orderItems || order.items || []).map((item, index) => (
    <tr key={`order-${order.orderId}-item-${item.orderItemId || index}`}>
      <td>
        <div className="d-flex align-items-center">
          <img 
            src={item.product?.image 
              ? `${process.env.REACT_APP_API_URL}/public/get-product-image/${item.product.image}`
              : '/placeholder-image.png'
            }
            alt={item.product?.productName || item.name}
            style={{ 
              width: '50px', 
              height: '50px', 
              objectFit: 'cover', 
              borderRadius: '8px' 
            }}
            className="me-3"
            onError={(e) => {
              e.target.src = '/placeholder-image.png';
            }}
          />
          <div>
            <strong>{item.product?.productName || item.name}</strong>
            <br />
            <small className="text-muted">
              {item.product?.brandName || item.brandName}
            </small>
          </div>
        </div>
      </td>
      <td className="align-middle">{item.quantity}</td>
      <td className="align-middle">
        Rs.{(item.orderedProductPrice || item.price)?.toFixed(2)}
      </td>
      <td className="align-middle">
        <strong>
          Rs.{((item.orderedProductPrice || item.price) * item.quantity)?.toFixed(2)}
        </strong>
      </td>
    </tr>
  ))}
</tbody>
                  </Table>
                </div>

                {/* Shipping Address */}
                <Row className="mt-3">
                  <Col md={8}>
                    <h6>Shipping Address:</h6>
                    <p className="mb-0">{order.address}</p>
                  </Col>
                  <Col md={4}>
                    <h6>Payment Method:</h6>
                    <Badge bg="outline-success" className="text-success">
                      {order.payment?.paymentMethod || 'COD'}
                    </Badge>
                  </Col>
                </Row>

                {/* Order Progress */}
                <div className="mt-4">
                  <h6>Order Progress:</h6>
                  <div className="progress" style={{ height: '10px' }}>
                    <div 
                      className={`progress-bar ${
                        order.orderStatus === 'PENDING' ? 'bg-secondary w-10' :
                        order.orderStatus === 'CONFIRMED' ? 'bg-info w-25' :
                        order.orderStatus === 'PROCESSING' ? 'bg-warning w-50' :
                        order.orderStatus === 'SHIPPED' ? 'bg-primary w-75' :
                        order.orderStatus === 'DELIVERED' ? 'bg-success w-100' :
                        order.orderStatus === 'CANCELLED' ? 'bg-danger w-100' :
                        'bg-secondary w-10'
                      }`}
                    ></div>
                  </div>
                  <div className="d-flex justify-content-between mt-2 text-sm">
                    <small>Ordered</small>
                    <small>Confirmed</small>
                    <small>Processing</small>
                    <small>Shipped</small>
                    <small>Delivered</small>
                  </div>
                </div>
              </Card.Body>
            </Card>
          ))}
        </div>
      )}
    </Container>
  );
};

export default OrdersTracking;