// In AdminOrders.js - Use the proper async thunks
import React, { useEffect } from 'react';
import { Table, Button, Badge, Card, Dropdown, Alert, Spinner } from 'react-bootstrap';
import { useDispatch, useSelector } from 'react-redux';
import { updateOrderStatus, fetchAllOrders } from '../../redux/slices/ordersSlice';
import { showToast } from '../../redux/slices/toastSlice';

const AdminOrders = () => {
  const dispatch = useDispatch();
  const { orders, loading, error } = useSelector(state => state.orders);
  
  const orderStatuses = [
    'PENDING',
    'CONFIRMED', 
    'PROCESSING',
    'SHIPPED',
    'DELIVERED',
    'CANCELLED'
  ];

  useEffect(() => {
    dispatch(fetchAllOrders());
  }, [dispatch]);

  const getStatusVariant = (status) => {
    switch (status?.toUpperCase()) {
      case 'PENDING': return 'secondary';
      case 'CONFIRMED': return 'info';
      case 'PROCESSING': return 'warning';
      case 'SHIPPED': return 'primary';
      case 'DELIVERED': return 'success';
      case 'CANCELLED': return 'danger';
      default: return 'secondary';
    }
  };

  const handleStatusUpdate = async (orderId, newStatus) => {
    try {
      await dispatch(updateOrderStatus({ orderId, status: newStatus })).unwrap();
      dispatch(showToast({ 
        message: `Order status updated to ${newStatus}`, 
        type: 'success' 
      }));
    } catch (error) {
      dispatch(showToast({ 
        message: 'Failed to update order status', 
        type: 'error' 
      }));
    }
  };

  const handleRefresh = () => {
    dispatch(fetchAllOrders());
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString();
  };

  if (loading) {
    return (
      <div className="text-center py-4">
        <Spinner animation="border" role="status" variant="success" />
        <div className="mt-2">Loading orders...</div>
      </div>
    );
  }

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2>Manage Orders</h2>
        <Button 
          variant="outline-success" 
          onClick={handleRefresh}
          disabled={loading}
        >
          🔄 Refresh
        </Button>
      </div>

      {error && (
        <Alert variant="danger" className="mb-4">
          {error}
        </Alert>
      )}

      <Card>
        <Card.Body className="p-0">
          <div className="table-responsive">
            <Table responsive striped hover className="mb-0">
              <thead className="bg-light">
                <tr>
                  <th>Order ID</th>
                  <th>Customer</th>
                  <th>Date</th>
                  <th>Items</th>
                  <th>Total</th>
                  <th>Status</th>
                  <th>Shipping Address</th>
                  <th>Payment</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {orders.map(order => (
                  <tr key={order.orderId || order.id}>
                    <td>
                      <strong>#{order.orderId || order.id}</strong>
                    </td>
                    <td>
                      {order.user?.username || order.customerName || 'N/A'}
                      <br />
                      <small className="text-muted">
                        {order.user?.email || order.customerEmail}
                      </small>
                    </td>
                    <td>{formatDate(order.orderDate || order.createdAt)}</td>
                    <td>
                      <small>
                        {(order.orderItems || order.items || []).slice(0, 2).map((item, index) => (
                          <div key={index}>
                            {item.quantity}x {item.product?.productName || item.name}
                          </div>
                        ))}
                        {(order.orderItems || order.items || []).length > 2 && (
                          <div>+{(order.orderItems || order.items || []).length - 2} more</div>
                        )}
                      </small>
                    </td>
                    <td>
                      <strong>Rs.{(order.totalAmount || order.total)?.toFixed(2)}</strong>
                    </td>
                    <td>
                      <Badge bg={getStatusVariant(order.orderStatus)}>
                        {order.orderStatus || 'PENDING'}
                      </Badge>
                    </td>
                    <td>
                      <small className="text-truncate d-inline-block" style={{ maxWidth: '200px' }}>
                        {order.address || 'N/A'}
                      </small>
                    </td>
                    <td>
                      <Badge bg="outline-success" className="text-success">
                        {order.payment?.paymentMethod || 'COD'}
                      </Badge>
                    </td>
                    <td>
                      <Dropdown>
                        <Dropdown.Toggle variant="outline-success" size="sm">
                          ⋮
                        </Dropdown.Toggle>
                        <Dropdown.Menu>
                          {orderStatuses.map(status => (
                            <Dropdown.Item
                              key={status}
                              onClick={() => handleStatusUpdate(order.orderId || order.id, status)}
                              disabled={order.orderStatus === status}
                            >
                              {status.charAt(0) + status.slice(1).toLowerCase()}
                            </Dropdown.Item>
                          ))}
                        </Dropdown.Menu>
                      </Dropdown>
                    </td>
                  </tr>
                ))}
              </tbody>
            </Table>
          </div>
          
          {orders.length === 0 && !loading && (
            <div className="text-center py-5">
              <h5 className="text-muted">No orders found</h5>
              <p className="text-muted">Orders will appear here when customers place them.</p>
            </div>
          )}
        </Card.Body>
      </Card>
    </div>
  );
};

export default AdminOrders;