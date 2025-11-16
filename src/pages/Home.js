 import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Button, Carousel, Form, InputGroup, Alert, Spinner } from 'react-bootstrap';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { setProducts } from '../redux/slices/productsSlice';
import { addToCartWithSync } from '../redux/slices/cartSlice';
import { showToast } from '../redux/slices/toastSlice';
import { productsAPI } from '../services/api';
import ProductCard from '../components/ProductCard';
const Home = () => {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const { products } = useSelector(state => state.products);
    const { isAuthenticated, isAdmin } = useSelector(state => state.auth);
    const [searchTerm, setSearchTerm] = useState('');
    const [featuredProducts, setFeaturedProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    useEffect(() => {
        fetchProducts();
    }, []);
    useEffect(() => {
        if (products.length > 0) {
            setFeaturedProducts(products.slice(0, 8));
        }
    }, [products]);
    const fetchProducts = async () => {
        try {
            setLoading(true);
            setError(null);
            const response = await productsAPI.getAllProducts();
            dispatch(setProducts(response));
        } catch (error) {
            console.error('Failed to fetch products:', error);
            // setError('Failed to load products. Please try again later.');
        } finally {
            setLoading(false);
        }
    };
    const handleAddToCart = (product) => {
        if (!isAuthenticated) {
            dispatch(showToast({ 
                message: 'Please sign in to add items to cart!', 
                type: 'warning' 
            }));
            navigate('/signin');
            return;
        }
        dispatch(addToCartWithSync(product));
        dispatch(showToast({
            message: `${product.productName} added to cart!`,
            type: 'success'
        }));
    };
    const handleSearch = (e) => {
        e.preventDefault();
        if (searchTerm.trim()) {
            navigate(`/products?search=${encodeURIComponent(searchTerm)}`);
        }
    };
    const handleViewAllProducts = () => {
        navigate('/products');
    };
    const carouselItems = [
        {
            image: 'https://images.unsplash.com/photo-1610832958506-aa56368176cf?w=1200',
            title: 'Fresh Organic Products',
            description: '100% Natural, Chemical-Free, and Delicious',
            buttonText: 'Shop Now',
            buttonVariant: 'success'
        },
        {
            image: 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=1200',
            title: 'Farm to Table',
            description: 'Direct from local organic farms to your doorstep',
            buttonText: 'Explore Farms',
            buttonVariant: 'outline-light'
        },
        {
            image: 'https://images.unsplash.com/photo-1574856344991-aaa31b6f4ce3?w=1200',
            title: 'Seasonal Specials',
            description: 'Discover this season\'s freshest organic picks',
            buttonText: 'View Specials',
            buttonVariant: 'warning'
        },
        {
            image: 'https://images.unsplash.com/photo-1566385101042-7a432c884ff5?w=1200',
            title: 'Healthy Living',
            description: 'Start your journey to a healthier lifestyle today',
            buttonText: 'Learn More',
            buttonVariant: 'info'
        }
    ];
    if (loading) {
        return (
            <Container className="my-5 text-center">
                <Spinner animation="border" role="status" variant="success" />
                <div className="mt-2">Loading...</div>
            </Container>
        );
    }
    return (
        <div className="home-page">
            {/* Enhanced Hero Carousel */}
            <Carousel fade interval={4000}>
                {carouselItems.map((item, index) => (
                    <Carousel.Item key={index}>
                        <div
                            className="d-block w-100"
                            style={{
                                height: '600px',
                                background: `linear-gradient(rgba(0,0,0,0.4), rgba(0,0,0,0.4)), url(${item.image})`,
                                backgroundSize: 'cover',
                                backgroundPosition: 'center',
                                backgroundAttachment: 'fixed'
                            }}
                        >
                            <Carousel.Caption className="d-flex flex-column justify-content-center h-100">
                                <div className="animate__animated animate__fadeInUp">
                                    <h1 className="display-4 fw-bold mb-4">{item.title}</h1>
                                    <p className="lead mb-4 fs-4">{item.description}</p>
                                    <div className="d-flex gap-3 justify-content-center flex-wrap">
                                        <Button
                                            variant={item.buttonVariant}
                                            size="lg"
                                            onClick={() => navigate('/products')}
                                        >
                                            {item.buttonText}
                                        </Button>
                                        <Button
                                            variant="outline-light"
                                            size="lg"
                                            onClick={() => navigate('/about')}
                                        >
                                            Learn More
                                        </Button>
                                    </div>
                                </div>
                            </Carousel.Caption>
                        </div>
                    </Carousel.Item>
                ))}
            </Carousel>
            {/* Search Section */}
            <Container className="my-5">
                <Row className="justify-content-center">
                    <Col md={8} lg={6}>
                        <Card className="shadow border-0">
                            <Card.Body className="p-4">
                                <h3 className="text-center text-success mb-4">
                                    <i className="fas fa-search me-2"></i>
                                    Find Your Organic Favorites
                                </h3>
                                <Form onSubmit={handleSearch}>
                                    <InputGroup size="lg">
                                        <Form.Control
                                            type="search"
                                            placeholder="Search for organic products..."
                                            value={searchTerm}
                                            onChange={(e) => setSearchTerm(e.target.value)}
                                        />
                                        <Button variant="success" type="submit">
                                            <i className="fas fa-search me-2"></i>
                                            Search
                                        </Button>
                                    </InputGroup>
                                </Form>
                            </Card.Body>
                        </Card>
                    </Col>
                </Row>
            </Container>
            {/* Why Choose Us Section */}
            <Container fluid className="bg-light py-5">
                <Container>
                    <Row className="mb-5">
                        <Col className="text-center">
                            <h2 className="text-success display-5 fw-bold">
                                <i className="fas fa-leaf me-2"></i>
                                Why Choose Organic Store?
                            </h2>
                            <p className="lead">We're committed to bringing you the best organic experience</p>
                        </Col>
                    </Row>
                    <Row className="text-center">
                        <Col md={3} className="mb-4">
                            <div className="text-success mb-3">
                                <i className="fas fa-certificate fa-3x"></i>
                            </div>
                            <h5>100% Organic Certified</h5>
                            <p className="text-muted">All our products are certified organic and free from harmful chemicals</p>
                        </Col>
                        <Col md={3} className="mb-4">
                            <div className="text-success mb-3">
                                <i className="fas fa-shipping-fast fa-3x"></i>
                            </div>
                            <h5>Fast Delivery</h5>
                            <p className="text-muted">Free delivery on orders over Rs.50. Fast and reliable shipping</p>
                        </Col>
                        <Col md={3} className="mb-4">
                            <div className="text-success mb-3">
                                <i className="fas fa-tractor fa-3x"></i>
                            </div>
                            <h5>Farm Fresh Quality</h5>
                            <p className="text-muted">Direct from local farms to ensure maximum freshness and nutrition</p>
                        </Col>
                        <Col md={3} className="mb-4">
                            <div className="text-success mb-3">
                                <i className="fas fa-heart fa-3x"></i>
                            </div>
                            <h5>Customer Satisfaction</h5>
                            <p className="text-muted">30-day money-back guarantee and 24/7 customer support</p>
                        </Col>
                    </Row>
                </Container>
            </Container>
            {/* Featured Products Section */}
            <Container className="my-5">
                <Row className="mb-4">
                    <Col>
                        <h2 className="text-center text-success display-5 fw-bold">
                            <i className="fas fa-star me-2"></i>
                            Featured Products
                        </h2>
                        <p className="text-center text-muted fs-5">Fresh from our organic farms to your table</p>
                    </Col>
                </Row>
                {error && (
                    <Alert variant="danger" className="text-center">
                        {error}
                    </Alert>
                )}
                {featuredProducts.length === 0 ? (
                    <Alert variant="info" className="text-center">
                        No featured products available at the moment.
                    </Alert>
                ) : (
                    <>
                        <Row>
                            {featuredProducts.map(product => (
                                <Col key={product.id} xs={12} sm={6} md={4} lg={3} className="mb-4">
                                    <ProductCard product={product} />
                                </Col>
                            ))}
                        </Row>
                        
                        <Row className="mt-4">
                            <Col className="text-center">
                                <Button 
                                    variant="outline-success" 
                                    size="lg"
                                    onClick={handleViewAllProducts}
                                >
                                    <i className="fas fa-store me-2"></i>
                                    View All Products
                                </Button>
                            </Col>
                        </Row>
                    </>
                )}
            </Container>
            {/* Health Benefits Section */}
            <section className="py-5 bg-success text-white">
                <Container>
                    <Row className="align-items-center">
                        <Col lg={6}>
                            <h2 className="display-5 fw-bold mb-4">
                                <i className="fas fa-heartbeat me-2"></i>
                                Health Benefits of Organic
                            </h2>
                            <p className="lead mb-4">
                                Organic products are rich in nutrients and free from harmful chemicals, 
                                promoting better health and well-being for you and your family.
                            </p>
                            <ul className="list-unstyled">
                                <li className="mb-2">
                                    <i className="fas fa-check-circle me-2"></i>
                                    Higher nutritional value
                                </li>
                                <li className="mb-2">
                                    <i className="fas fa-check-circle me-2"></i>
                                    No synthetic pesticides
                                </li>
                                <li className="mb-2">
                                    <i className="fas fa-check-circle me-2"></i>
                                    Better for the environment
                                </li>
                                <li className="mb-2">
                                    <i className="fas fa-check-circle me-2"></i>
                                    Supports local farmers
                                </li>
                            </ul>
                        </Col>
                        <Col lg={6} className="text-center">
                            <div className="p-5">
                                <i className="fas fa-apple-alt display-1 text-white-50"></i>
                            </div>
                        </Col>
                    </Row>
                </Container>
            </section>
            {/* Seasonal Specials */}
            <Container className="my-5">
                <Row className="mb-4">
                    <Col>
                        <h2 className="text-center text-success display-5 fw-bold">
                            <i className="fas fa-calendar-alt me-2"></i>
                            Seasonal Specials
                        </h2>
                        <p className="text-center text-muted fs-5">Don't miss out on this season's organic favorites</p>
                    </Col>
                </Row>
                <Row>
                    <Col md={4} className="mb-4">
                        <Card className="text-center border-0 shadow h-100">
                            <Card.Body className="p-4">
                                <div className="text-warning mb-3">
                                    <i className="fas fa-pumpkin fa-3x"></i>
                                </div>
                                <Card.Title className="mt-3">Organic Pumpkins</Card.Title>
                                <Card.Text className="text-muted">Perfect for autumn recipes and decorations</Card.Text>
                                <Button variant="outline-success">Shop Now</Button>
                            </Card.Body>
                        </Card>
                    </Col>
                    <Col md={4} className="mb-4">
                        <Card className="text-center border-0 shadow h-100">
                            <Card.Body className="p-4">
                                <div className="text-success mb-3">
                                    <i className="fas fa-apple-alt fa-3x"></i>
                                </div>
                                <Card.Title className="mt-3">Apple Harvest</Card.Title>
                                <Card.Text className="text-muted">Freshly picked apples from our orchards</Card.Text>
                                <Button variant="outline-success">Shop Now</Button>
                            </Card.Body>
                        </Card>
                    </Col>
                    <Col md={4} className="mb-4">
                        <Card className="text-center border-0 shadow h-100">
                            <Card.Body className="p-4">
                                <div className="text-info mb-3">
                                    <i className="fas fa-carrot fa-3x"></i>
                                </div>
                                <Card.Title className="mt-3">Root Vegetables</Card.Title>
                                <Card.Text className="text-muted">Hearty root vegetables for winter meals</Card.Text>
                                <Button variant="outline-success">Shop Now</Button>
                            </Card.Body>
                        </Card>
                    </Col>
                </Row>
            </Container>
            {/* Eco-Friendly Section */}
            <section className="py-5 bg-warning text-dark">
                <Container>
                    <Row className="align-items-center">
                        <Col lg={6} className="text-center">
                            <div className="p-5">
                                <i className="fas fa-globe-americas display-1 text-dark-50"></i>
                            </div>
                        </Col>
                        <Col lg={6}>
                            <h2 className="display-5 fw-bold mb-4">
                                <i className="fas fa-earth-americas me-2"></i>
                                Eco-Friendly Farming
                            </h2>
                            <p className="lead mb-4">
                                Our farming practices protect the environment, preserve soil quality, 
                                and promote biodiversity for a sustainable future.
                            </p>
                            <ul className="list-unstyled">
                                <li className="mb-2">
                                    <i className="fas fa-seedling me-2"></i>
                                    Sustainable agriculture practices
                                </li>
                                <li className="mb-2">
                                    <i className="fas fa-recycle me-2"></i>
                                    Reduced carbon footprint
                                </li>
                                <li className="mb-2">
                                    <i className="fas fa-water me-2"></i>
                                    Water conservation methods
                                </li>
                                <li className="mb-2">
                                    <i className="fas fa-bug me-2"></i>
                                    Natural pest control
                                </li>
                            </ul>
                        </Col>
                    </Row>
                </Container>
            </section>
              {/* Newsletter Section */}
            <Container fluid className="bg-dark text-white py-5">
                <Container>
                    <Row className="justify-content-center text-center">
                        <Col md={8}>
                            <h3 className="mb-3">
                                <i className="fas fa-envelope me-2"></i>
                                Stay Updated with Organic News
                            </h3>
                            <p className="mb-4">Get the latest updates on new products, seasonal offers, and organic living tips</p>
                            <Form className="d-flex gap-2 justify-content-center">
                                <Form.Control
                                    type="email"
                                    placeholder="Enter your email"
                                    style={{ maxWidth: '300px' }}
                                />
                                <Button variant="light" className="text-success">
                                    <i className="fas fa-paper-plane me-2"></i>
                                    Subscribe
                                </Button>
                            </Form>
                        </Col>
                    </Row>
                </Container>
            </Container>
            {/* Final CTA Section */}
            <section className="py-5 bg-success text-white">
                <Container>
                    <Row className="text-center">
                        <Col>
                            <h3 className="mb-3">Ready to Experience Organic Goodness?</h3>
                            <p className="lead mb-4">
                                Join thousands of satisfied customers who trust us for their organic needs.
                            </p>
                            <Button 
                                variant="light" 
                                size="lg"
                                className="fw-bold text-success"
                                onClick={handleViewAllProducts}
                            >
                                <i className="fas fa-shopping-cart me-2"></i>
                                Start Shopping Today
                            </Button>
                        </Col>
                    </Row>
                </Container>
            </section>
        </div>
    );
};
export default Home;