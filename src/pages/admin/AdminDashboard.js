import React from 'react';
import { Row, Col, Card } from 'react-bootstrap';
import { useSelector } from 'react-redux';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { 
  faBox, 
  faShippingFast, 
  faClock, 
  faCheckCircle 
} from '@fortawesome/free-solid-svg-icons';
const AdminDashboard = () => {
  const { products } = useSelector(state => state.products);
  const { orders } = useSelector(state => state.orders);
  
  const totalProducts = products.length;
  const totalOrders = orders.length;
  const pendingOrders = orders.filter(order => order.status === 'processing').length;
  const completedOrders = orders.filter(order => order.status === 'delivered').length;
  const stats = [
    {
      title: "Total Products",
      value: totalProducts,
      icon: faBox,
      color: "success",
      bg: "bg-success"
    },
    {
      title: "Total Orders",
      value: totalOrders,
      icon: faShippingFast,
      color: "primary",
      bg: "bg-primary"
    },
    {
      title: "Pending Orders",
      value: pendingOrders,
      icon: faClock,
      color: "warning",
      bg: "bg-warning"
    },
    {
      title: "Completed Orders",
      value: completedOrders,
      icon: faCheckCircle,
      color: "info",
      bg: "bg-info"
    }
  ];
  return (
    <div>
      <h2 className="mb-4">Admin Dashboard</h2>
      
      <Row className="g-3">
        {stats.map((stat, index) => (
          <Col xs={6} md={3} key={index}>
            <Card className="h-100 shadow-sm">
              <Card.Body className="text-center p-3">
                <div className={`${stat.bg} text-white rounded-circle d-inline-flex align-items-center justify-content-center mb-3`} 
                     style={{ width: '60px', height: '60px' }}>
                  <FontAwesomeIcon icon={stat.icon} size="lg" />
                </div>
                <Card.Title className="h6 text-muted mb-1">{stat.title}</Card.Title>
                <h3 className={`text-${stat.color} mb-0`}>{stat.value}</h3>
              </Card.Body>
            </Card>
          </Col>
        ))}
      </Row>
      
      <Row className="mt-4">
        <Col>
          <Card>
            <Card.Body>
              <Card.Title>Quick Actions</Card.Title>
              <p className="mb-0">Use the sidebar to manage products and orders.</p>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </div>
  );
};
export default AdminDashboard;