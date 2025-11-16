import React from 'react';
import { Container, Row, Col } from 'react-bootstrap';
const Footer = () => {
  return (
    <footer className="bg-dark text-light mt-5 py-4">
      <Container>
        <Row>
          <Col md={4}>
            <h5>🌱 Organic Store</h5>
            <p>Fresh, natural, and organic products delivered to your doorstep.</p>
          </Col>
          <Col md={4}>
            <h5>Contact Info</h5>
            <p>📧 info@organicstore.com</p>
            <p>📞 +1 (555) 123-4567</p>
            <p>📍 123 Green Street, Eco City</p>
          </Col>
          <Col md={4}>
            <h5>Quick Links</h5>
            <ul className="list-unstyled">
              <li><a href="/about" className="text-light">About Us</a></li>
              <li><a href="/contact" className="text-light">Contact</a></li>
              <li><a href="/privacy" className="text-light">Privacy Policy</a></li>
              <li><a href="/terms" className="text-light">Terms of Service</a></li>
            </ul>
          </Col>
        </Row>
        <hr />
        <Row>
          <Col className="text-center">
            <p>&copy; 2024 Organic Store. All rights reserved.</p>
          </Col>
        </Row>
      </Container>
    </footer>
  );
};
export default Footer;
