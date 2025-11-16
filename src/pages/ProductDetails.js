// pages/ProductDetails.js
import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Button, Badge, Spinner, Alert } from 'react-bootstrap';
import { useParams, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { updateCartItemQuantityWithSync,addToCartWithQuantity } from '../redux/slices/cartSlice';
import { showToast } from '../redux/slices/toastSlice';
import { productsAPI } from '../services/api';
const ProductDetails = () => {
  const { id } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [quantity, setQuantity] = useState(1);
    const { items } = useSelector(state => state.cart);
  const { isAuthenticated } = useSelector(state => state.auth);
  useEffect(() => {
    const fetchProduct = async () => {
      try {
        setLoading(true);
        setError(null);
        const productData = await productsAPI.getProductById(id);
        setProduct(productData);
      } catch (err) {
        console.error('Failed to fetch product:', err);
        setError('Product not found or failed to load product details.');
      } finally {
        setLoading(false);
      }
    };
    if (id) {
      fetchProduct();
    }
  }, [id]);
  

  // In ProductDetails.js - Update handleAddToCart
const handleAddToCart = async () => {
  if (!isAuthenticated) {
    dispatch(showToast({ 
      message: 'Please sign in to add items to cart!', 
      type: 'warning' 
    }));
    navigate('/signin');
    return;
  }

  try {
    const existingItem = items.find(item => item.id === product.id);
    
    if (existingItem) {
      // Update quantity - this will sync with backend
      await dispatch(updateCartItemQuantityWithSync(product.id, quantity));
      console.log(`🔄 Updating existing item quantity to: ${quantity}`);
    } else {
      // Add new item - this will sync with backend
      await dispatch(addToCartWithQuantity(product, quantity));
      console.log(`🆕 Adding new item with quantity: ${quantity}`);
    }
    
    dispatch(showToast({ 
      message: `${quantity} ${product.productName} added to cart!`, 
      type: 'success' 
    }));
  } catch (error) {
    console.error('Add to cart error:', error);
    dispatch(showToast({ 
      message: 'Failed to add item to cart. Please try again.', 
      type: 'error' 
    }));
  }
};




  const handleQuantityChange = (newQuantity) => {
    if (newQuantity >= 1 && newQuantity <= (product?.quantity || 1)) {
      setQuantity(newQuantity);
    }
  };
  if (loading) {
    return (
      <Container className="my-5 text-center">
        <Spinner animation="border" role="status" variant="success" />
        <div className="mt-2">Loading product details...</div>
      </Container>
    );
  }
  if (error || !product) {
    return (
      <Container className="my-5">
        <Alert variant="danger">
          {error || 'Product not found'}
        </Alert>
        <Button variant="outline-success" onClick={() => navigate('/products')}>
          <i className="fas fa-arrow-left me-2"></i>
          Back to Products
        </Button>
      </Container>
    );
  }


  const imageUrl = product.image 
    ? `${process.env.REACT_APP_API_URL}/public/get-product-image/${product.image}`
    : '/placeholder-image.png';
  const displayPrice = product.specialPrice || product.price;
  const hasDiscount = product.specialPrice && product.specialPrice < product.price;
  const discountPercent = hasDiscount 
    ? Math.round(((product.price - product.specialPrice) / product.price) * 100)
    : 0;


  return (
    <Container className="my-5">
      <Button 
        variant="outline-secondary" 
        onClick={() => navigate('/products')} 
        className="mb-4"
      >
        <i className="fas fa-arrow-left me-2"></i>
        Back to Products
      </Button>
      <Row>
        <Col md={6}>
          <Card className="border-0 shadow-sm">
            <Card.Img
              variant="top"
              src={imageUrl}
              style={{ 
                height: '400px', 
                objectFit: 'cover',
                borderRadius: '10px'
              }}
              onError={(e) => {
                e.target.src = '/placeholder-image.png';
              }}
            />
          </Card>
        </Col>
        
        <Col md={6}>
          <div className="ps-md-4">
            <div className="mb-3">
              <Badge bg="outline-success" className="me-2 text-success border border-success">
                {product.brandName}
              </Badge>
              <Badge bg="outline-info" className="text-info border border-info">
                {product.category}
              </Badge>
              {hasDiscount && (
                <Badge bg="danger" className="ms-2">
                  {discountPercent}% OFF
                </Badge>
              )}
            </div>
            <h1 className="text-success mb-3">{product.productName}</h1>
            
            <div className="mb-4">
              <h2 className="text-dark mb-1">
                Rs.{displayPrice.toFixed(2)}
                {hasDiscount && (
                  <small className="text-muted text-decoration-line-through fs-6 ms-2">
                    Rs.{product.price.toFixed(2)}
                  </small>
                )}
              </h2>
              <p className={product.quantity > 0 ? 'text-success' : 'text-danger'}>
                <i className={`fas ${product.quantity > 0 ? 'fa-check-circle' : 'fa-times-circle'} me-2`}></i>
                {product.quantity > 0 ? `${product.quantity} items in stock` : 'Out of Stock'}
              </p>
            </div>
            {product.quantity > 0 && (
              <div className="mb-4">
                <div className="d-flex align-items-center mb-3">
                  <span className="me-3 fw-bold">Quantity:</span>
                  <div className="d-flex align-items-center">
                    <Button 
                      variant="outline-secondary" 
                      size="sm"
                      onClick={() => handleQuantityChange(quantity - 1)}
                      disabled={quantity <= 1}
                    >
                      <i className="fas fa-minus"></i>
                    </Button>
                    <span className="mx-3 fw-bold" style={{ minWidth: '30px', textAlign: 'center' }}>
                      {quantity}
                    </span>
                    <Button 
                      variant="outline-secondary" 
                      size="sm"
                      onClick={() => handleQuantityChange(quantity + 1)}
                      disabled={quantity >= product.quantity}
                    >
                      <i className="fas fa-plus"></i>
                    </Button>
                  </div>
                </div>
                
                <Button
                  variant="success"
                  size="lg"
                  className="w-100 py-2 fw-bold"
                  onClick={handleAddToCart}
                >
                  <i className="fas fa-shopping-cart me-2"></i>
                  Add to Cart ({quantity})
                </Button>
              </div>
            )}
            <div className="border-top pt-3">
              <h6 className="text-success">
                <i className="fas fa-info-circle me-2"></i>
                Product Information
              </h6>
              <p className="text-muted">
                {product.description || 'No description available for this product.'}
              </p>
            </div>
          </div>
        </Col>
      </Row>
      
      {/* Additional Information Section */}
      <Row className="mt-5">
        <Col md={4}>
          <Card className="border-0 bg-light h-100">
            <Card.Body className="text-center">
              <div className="text-success mb-3">
                <i className="fas fa-leaf fa-2x"></i>
              </div>
              <h6>Certified Organic</h6>
              <p className="small text-muted mb-0">
                Grown without synthetic pesticides or fertilizers
              </p>
            </Card.Body>
          </Card>
        </Col>
        <Col md={4}>
          <Card className="border-0 bg-light h-100">
            <Card.Body className="text-center">
              <div className="text-success mb-3">
                <i className="fas fa-shipping-fast fa-2x"></i>
              </div>
              <h6>Fast Delivery</h6>
              <p className="small text-muted mb-0">
                Fresh products delivered to your doorstep
              </p>
            </Card.Body>
          </Card>
        </Col>
        <Col md={4}>
          <Card className="border-0 bg-light h-100">
            <Card.Body className="text-center">
              <div className="text-success mb-3">
                <i className="fas fa-award fa-2x"></i>
              </div>
              <h6>Quality Guaranteed</h6>
              <p className="small text-muted mb-0">
                Premium quality products with satisfaction guarantee
              </p>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
};
export default ProductDetails;