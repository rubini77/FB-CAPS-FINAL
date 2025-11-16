// pages/Products.js
import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Form, InputGroup, Spinner, Alert } from 'react-bootstrap';
import { useSelector, useDispatch } from 'react-redux';
import ProductCard from '../components/ProductCard';
import { setProducts } from '../redux/slices/productsSlice';
import { productsAPI } from '../services/api';
import { Card } from 'react-bootstrap';
const Products = () => {
  const dispatch = useDispatch();
  const { products } = useSelector(state => state.products);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('ALL');
  const [filteredProducts, setFilteredProducts] = useState([]);
  const categories = [
    { value: 'ALL', label: 'All Categories' },
    { value: 'FRUITS', label: 'Fruits' },
    { value: 'NUTS', label: 'Nuts' },
    { value: 'VEGETABLES', label: 'Vegetables' }
  ];
  useEffect(() => {
    fetchProducts();
  }, []);
  useEffect(() => {
    filterProducts();
  }, [products, searchTerm, selectedCategory]);
  const fetchProducts = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await productsAPI.getAllProducts();
      dispatch(setProducts(response));
    } catch (error) {
      console.error('Failed to fetch products:', error);
      setError('Failed to load products. Please try again later.');
    } finally {
      setLoading(false);
    }
  };
  const filterProducts = () => {
    let filtered = products;
    // Filter by search term
    if (searchTerm) {
      filtered = filtered.filter(product =>
        product.productName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        product.brandName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        product.category.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }
    // Filter by category
    if (selectedCategory !== 'ALL') {
      filtered = filtered.filter(product => 
        product.category.toUpperCase() === selectedCategory
      );
    }
    setFilteredProducts(filtered);
  };
  if (loading) {
    return (
      <Container className="my-5 text-center">
        <Spinner animation="border" role="status" variant="success" />
        <div className="mt-2">Loading products...</div>
      </Container>
    );
  }
  if (error) {
    return (
      <Container className="my-5">
        <Alert variant="danger" className="text-center">
          <h4>Unable to Load Products</h4>
          <p>{error}</p>
          <button className="btn btn-primary" onClick={fetchProducts}>
            Try Again
          </button>
        </Alert>
      </Container>
    );
  }
  return (
    <Container className="my-5">
      {/* Header Section */}
      <div className="text-center mb-5">
        <h1 className="text-success mb-3">Our Organic Products</h1>
        <p className="lead text-muted">
          Fresh, natural, and delivered with care. Explore our wide range of organic products.
        </p>
      </div>
      {/* Search and Filter Section */}
      <Row className="mb-4">
        <Col md={6}>
          <Form.Group>
            <Form.Control
              type="text"
              placeholder="Search products by name, brand, or category..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </Form.Group>
        </Col>
        <Col md={6}>
          <Form.Group>
            <Form.Select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
            >
              {categories.map(category => (
                <option key={category.value} value={category.value}>
                  {category.label}
                </option>
              ))}
            </Form.Select>
          </Form.Group>
        </Col>
      </Row>
      {/* Results Count */}
      <div className="mb-3">
        <p className="text-muted">
          Showing {filteredProducts.length} of {products.length} products
          {searchTerm && ` for "${searchTerm}"`}
          {selectedCategory !== 'ALL' && ` in ${categories.find(c => c.value === selectedCategory)?.label}`}
        </p>
      </div>
      {/* Products Grid */}
      {filteredProducts.length === 0 ? (
        <Alert variant="info" className="text-center">
          <h4>No Products Found</h4>
          <p>Try adjusting your search or filter criteria.</p>
        </Alert>
      ) : (
        <Row>
          {filteredProducts.map(product => (
            <Col key={product.id} xs={12} sm={6} md={4} lg={3} className="mb-4">
              <ProductCard product={product} />
            </Col>
          ))}
        </Row>
      )}
      {/* Additional Info Section */}
      {filteredProducts.length > 0 && (
        <Row className="mt-5">
          <Col className="text-center">
            <Card className="bg-light border-0">
              <Card.Body>
                <h5 className="text-success">Why Choose Our Organic Products?</h5>
                <Row className="mt-3">
                  <Col md={4}>
                    <div className="text-center">
                      <div className="text-success h4">
                        <i className="fas fa-leaf"></i>
                      </div>
                      <h6>100% Organic</h6>
                      <p className="small text-muted">Certified organic products grown naturally</p>
                    </div>
                  </Col>
                  <Col md={4}>
                    <div className="text-center">
                      <div className="text-success h4">
                        <i className="fas fa-shipping-fast"></i>
                      </div>
                      <h6>Fast Delivery</h6>
                      <p className="small text-muted">Fresh products delivered to your doorstep</p>
                    </div>
                  </Col>
                  <Col md={4}>
                    <div className="text-center">
                      <div className="text-success h4">
                        <i className="fas fa-tag"></i>
                      </div>
                      <h6>Best Prices</h6>
                      <p className="small text-muted">Competitive prices with regular discounts</p>
                    </div>
                  </Col>
                </Row>
              </Card.Body>
            </Card>
          </Col>
        </Row>
      )}
    </Container>
  );
};
export default Products;