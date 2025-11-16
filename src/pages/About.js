import React from 'react';
import { Container, Row, Col, Card } from 'react-bootstrap';
const About = () => {
  return (
    <Container className="my-5">
      <Row>
        <Col>
          <h1 className="text-center text-success mb-4">About Organic Store</h1>
          <Card className="shadow border-0">
            <Card.Body className="p-5">
              <p className="lead">
                Welcome to Organic Store, your trusted partner for fresh, organic, and sustainable products.
              </p>
              <p>
                We believe in providing our customers with the highest quality organic products 
                while supporting local farmers and sustainable farming practices.
              </p>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
};
export default About;