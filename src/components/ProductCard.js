// components/ProductCard.js
import React from 'react';
import { Card, Button, Badge } from 'react-bootstrap';
import { useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { addToCartWithSync } from '../redux/slices/cartSlice';
import { showToast } from '../redux/slices/toastSlice';
const ProductCard = ({ product }) => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const handleAddToCart = (e) => {
    e.stopPropagation();
    
    dispatch(addToCartWithSync(product));
    dispatch(showToast({ 
      message: `${product.productName} added to cart!`, 
      type: 'success' 
    }));
  };
  const handleViewDetails = () => {
    navigate(`/product/${product.id}`);
  };
  const imageUrl = product.image 
    ? `${process.env.REACT_APP_API_URL}/public/get-product-image/${product.image}`
    : '/placeholder-image.png';
  const displayPrice = product.specialPrice || product.price;
  const hasDiscount = product.specialPrice && product.specialPrice < product.price;
  const discountPercent = hasDiscount 
    ? Math.round(((product.price - product.specialPrice) / product.price) * 100)
    : 0;
  return (
    <Card className="h-100 shadow-sm product-card">
      <div className="position-relative">
        <Card.Img
          variant="top"
          src={imageUrl}
          style={{ 
            height: '200px', 
            objectFit: 'cover',
            width: '100%',
            cursor: 'pointer'
          }}
          onClick={handleViewDetails}
          onError={(e) => {
            e.target.src = '/placeholder-image.png';
          }}
        />
        {hasDiscount && (
          <Badge bg="danger" className="position-absolute top-0 start-0 m-2">
            {discountPercent}% OFF
          </Badge>
        )}
        {product.quantity === 0 && (
          <Badge bg="secondary" className="position-absolute top-0 end-0 m-2">
            Out of Stock
          </Badge>
        )}
        <Badge bg="outline-secondary" className="position-absolute bottom-0 start-0 m-2">
          {product.category}
        </Badge>
      </div>
      
      <Card.Body className="d-flex flex-column">
        <Card.Title 
          className="h6 text-success mb-2"
          style={{ cursor: 'pointer', minHeight: '40px' }}
          onClick={handleViewDetails}
        >
          {product.productName}
        </Card.Title>
        
        <Card.Text className="text-muted small mb-2">
          {product.brandName}
        </Card.Text>
        
        <div className="mt-auto">
          <div className="d-flex justify-content-between align-items-center mb-2">
            <div>
              <span className="h5 text-dark mb-0">Rs.{displayPrice.toFixed(2)}</span>
              {hasDiscount && (
                <small className="text-muted text-decoration-line-through ms-2">
                  Rs.{product.price.toFixed(2)}
                </small>
              )}
            </div>
            {product.quantity > 0 && (
              <small className="text-success">
                {product.quantity} in stock
              </small>
            )}
          </div>
          
          <div className="d-grid gap-2">
            <Button
              variant="outline-primary"
              size="sm"
              onClick={handleViewDetails}
            >
              View Details
            </Button>
            
            <Button
              variant="success"
              size="sm"
              onClick={handleAddToCart}
              disabled={product.quantity === 0}
            >
              {product.quantity === 0 ? 'Out of Stock' : 'Add to Cart'}
            </Button>
          </div>
        </div>
      </Card.Body>
    </Card>
  );
};
export default ProductCard;