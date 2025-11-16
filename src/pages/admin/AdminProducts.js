import React, { useState, useEffect } from 'react';
import { Table, Button, Modal, Form, Row, Col, Card, Alert } from 'react-bootstrap';
import { useDispatch, useSelector } from 'react-redux';
import { addProduct, updateProduct, deleteProduct, setProducts } from '../../redux/slices/productsSlice';
import { showToast } from '../../redux/slices/toastSlice';
import { productsAPI } from '../../services/api';

const AdminProducts = () => {
  const dispatch = useDispatch();
  const { products } = useSelector(state => state.products);
  const [showModal, setShowModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [productToDelete, setProductToDelete] = useState(null);
  const [uploading, setUploading] = useState(false);
  
  const [formData, setFormData] = useState({
    productName: '',
    brandName: '',
    category: 'FRUITS',
    quantity: 0,
    price: 0,
    discount: 0,
    specialPrice: 0
  });
  const [imageFile, setImageFile] = useState(null);

  const categories = [
    { value: 'FRUITS', label: 'Fruits' },
    { value: 'NUTS', label: 'Nuts' },
    { value: 'VEGETABLES', label: 'Vegetables' }
  ];

  useEffect(() => {
    fetchProducts();
  }, [dispatch]);

  const fetchProducts = async () => {
    try {
      const response = await productsAPI.getAllProducts();
      dispatch(setProducts(response));
    } catch (error) {
      console.error('Failed to fetch products:', error);
      dispatch(showToast({ 
        message: 'Failed to fetch products!', 
        type: 'error' 
      }));
    }
  };

  const handleShowModal = (product = null) => {
    if (product) {
      setEditingProduct(product);
      setFormData({
        productName: product.productName || '',
        brandName: product.brandName || '',
        category: product.category || 'FRUITS',
        quantity: product.quantity || 0,
        price: product.price || 0,
        discount: product.discount || 0,
        specialPrice: product.specialPrice || 0
      });
    } else {
      setEditingProduct(null);
      setFormData({
        productName: '',
        brandName: '',
        category: 'FRUITS',
        quantity: 0,
        price: 0,
        discount: 0,
        specialPrice: 0
      });
    }
    setImageFile(null);
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setEditingProduct(null);
    setImageFile(null);
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (!file.type.startsWith('image/')) {
        dispatch(showToast({ 
          message: 'Please select a valid image file!', 
          type: 'error' 
        }));
        e.target.value = '';
        return;
      }
      
      if (file.size > 5 * 1024 * 1024) {
        dispatch(showToast({ 
          message: 'Image size should be less than 5MB!', 
          type: 'error' 
        }));
        e.target.value = '';
        return;
      }
      
      setImageFile(file);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setUploading(true);

    try {
      // Prepare product data according to ProductRequestDTO
      const productData = {
        productName: formData.productName,
        brandName: formData.brandName,
        category: formData.category,
        quantity: parseInt(formData.quantity),
        price: parseFloat(formData.price),
        discount: parseFloat(formData.discount),
        specialPrice: parseFloat(formData.specialPrice)
      };

      console.log('Submitting product data:', productData);

      if (editingProduct) {
        // Update existing product
        const response = await productsAPI.updateProduct(editingProduct.id, productData);
        
        // Update image separately if provided
        if (imageFile) {
          try {
            const imageResponse = await productsAPI.updateProductImage(editingProduct.id, imageFile);
            // Merge image data with product data
            response.image = imageResponse.image;
          } catch (imageError) {
            console.error('Image update failed, but product was updated:', imageError);
            dispatch(showToast({
              message: 'Product updated but image upload failed!',
              type: 'warning'
            }));
          }
        }

        dispatch(updateProduct(response));
        dispatch(showToast({ 
          message: 'Product updated successfully!', 
          type: 'success' 
        }));
        
      } else {
        // Add new product
        const response = await productsAPI.createProduct(productData);
        
        // Upload image if provided
        if (imageFile) {
          try {
            const imageResponse = await productsAPI.updateProductImage(response.id, imageFile);
            // Merge image data with product data
            response.image = imageResponse.image;
          } catch (imageError) {
            console.error('Image upload failed, but product was created:', imageError);
            dispatch(showToast({
              message: 'Product created but image upload failed!',
              type: 'warning'
            }));
          }
        }

        dispatch(addProduct(response));
        dispatch(showToast({ 
          message: 'Product added successfully!', 
          type: 'success' 
        }));
      }

      handleCloseModal();
      fetchProducts(); // Refresh the list
      
    } catch (error) {
      console.error('Operation failed:', error);
      
      let errorMessage = 'Operation failed!';
      
      if (error.response?.status === 401) {
        errorMessage = 'Authentication failed! Please login again.';
      } else if (error.response?.status === 400) {
        errorMessage = error.response.data?.message || 'Invalid product data!';
      } else if (error.response?.status === 409) {
        errorMessage = 'Product with this name already exists!';
      } else if (error.response?.data?.message) {
        errorMessage = error.response.data.message;
      }
      
      dispatch(showToast({ 
        message: errorMessage, 
        type: 'error' 
      }));
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (productId) => {
    try {
      await productsAPI.deleteProduct(productId);
      dispatch(deleteProduct(productId));
      setShowDeleteModal(false);
      dispatch(showToast({ 
        message: 'Product deleted successfully!', 
        type: 'success' 
      }));
    } catch (error) {
      console.error('Delete failed:', error);
      const errorMessage = error.response?.status === 401 
        ? 'Authentication failed! Please login again.'
        : 'Failed to delete product!';
      
      dispatch(showToast({ 
        message: errorMessage, 
        type: 'error' 
      }));
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2>Manage Products</h2>
        <Button variant="success" onClick={() => handleShowModal()}>
          + Add New Product
        </Button>
      </div>
      
      <Card>
        <Card.Body className="p-0">
          <div className="table-responsive">
            <Table responsive striped hover className="mb-0">
              <thead className="bg-light">
                <tr>
                  <th>Image</th>
                  <th>Name</th>
                  <th>Brand</th>
                  <th>Category</th>
                  <th>Price</th>
                  <th>Special Price</th>
                  <th>Quantity</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {products.map(product => (
                  <tr key={product.id}>
                    <td>
                      <img 
                        src={`${process.env.REACT_APP_API_URL}/public/get-product-image/${product.image}`}
                        alt={product.productName}
                        className="admin-product-img"
                        style={{ width: '50px', height: '50px', objectFit: 'cover' }}
                        onError={(e) => {
                          e.target.src = '/placeholder-image.png';
                        }}
                      />
                    </td>
                    <td className="fw-semibold">{product.productName}</td>
                    <td>{product.brandName}</td>
                    <td>
                      <span className="badge bg-secondary">{product.category}</span>
                    </td>
                    <td className="fw-bold">Rs.{product.price}</td>
                    <td className="fw-bold text-success">Rs.{product.specialPrice}</td>
                    <td>
                      <span className="badge bg-primary">{product.quantity}</span>
                    </td>
                    <td>
                      <div className="d-flex flex-wrap gap-1">
                        <Button
                          variant="outline-primary"
                          size="sm"
                          onClick={() => handleShowModal(product)}
                        >
                          Edit
                        </Button>
                        <Button
                          variant="outline-danger"
                          size="sm"
                          onClick={() => {
                            setProductToDelete(product.id);
                            setShowDeleteModal(true);
                          }}
                        >
                          Delete
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </Table>
          </div>
        </Card.Body>
      </Card>

      {/* Add/Edit Product Modal */}
      <Modal show={showModal} onHide={handleCloseModal} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>
            {editingProduct ? 'Edit Product' : 'Add New Product'}
          </Modal.Title>
        </Modal.Header>
        <Form onSubmit={handleSubmit}>
          <Modal.Body>
            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Product Name *</Form.Label>
                  <Form.Control
                    type="text"
                    name="productName"
                    value={formData.productName}
                    onChange={handleChange}
                    required
                    placeholder="Enter product name"
                  />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Brand Name *</Form.Label>
                  <Form.Control
                    type="text"
                    name="brandName"
                    value={formData.brandName}
                    onChange={handleChange}
                    required
                    placeholder="Enter brand name"
                  />
                </Form.Group>
              </Col>
            </Row>
            
            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Category *</Form.Label>
                  <Form.Select
                    name="category"
                    value={formData.category}
                    onChange={handleChange}
                    required
                  >
                    {categories.map(cat => (
                      <option key={cat.value} value={cat.value}>
                        {cat.label}
                      </option>
                    ))}
                  </Form.Select>
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Quantity *</Form.Label>
                  <Form.Control
                    type="number"
                    name="quantity"
                    min="0"
                    value={formData.quantity}
                    onChange={handleChange}
                    required
                    placeholder="Enter quantity"
                  />
                </Form.Group>
              </Col>
            </Row>

            <Row>
              <Col md={4}>
                <Form.Group className="mb-3">
                  <Form.Label>Price (Rs.) *</Form.Label>
                  <Form.Control
                    type="number"
                    step="0.01"
                    min="0"
                    name="price"
                    value={formData.price}
                    onChange={handleChange}
                    required
                    placeholder="Enter price"
                  />
                </Form.Group>
              </Col>
              <Col md={4}>
                <Form.Group className="mb-3">
                  <Form.Label>Discount (%)</Form.Label>
                  <Form.Control
                    type="number"
                    step="0.01"
                    min="0"
                    name="discount"
                    value={formData.discount}
                    onChange={handleChange}
                    placeholder="Enter discount"
                  />
                </Form.Group>
              </Col>
              <Col md={4}>
                <Form.Group className="mb-3">
                  <Form.Label>Special Price (Rs.) *</Form.Label>
                  <Form.Control
                    type="number"
                    step="0.01"
                    min="0"
                    name="specialPrice"
                    value={formData.specialPrice}
                    onChange={handleChange}
                    required
                    placeholder="Enter special price"
                  />
                </Form.Group>
              </Col>
            </Row>

            <Form.Group className="mb-3">
              <Form.Label>Product Image {!editingProduct && '*'}</Form.Label>
              <Form.Control
                type="file"
                accept="image/*"
                onChange={handleImageChange}
                required={!editingProduct}
              />
              <Form.Text className="text-muted">
                {editingProduct ? 'Select new image to update current one (optional)' : 'Select product image (Max 5MB)'}
              </Form.Text>
            </Form.Group>
            
            {imageFile && (
              <Alert variant="info">
                Selected file: {imageFile.name}
              </Alert>
            )}
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={handleCloseModal} disabled={uploading}>
              Cancel
            </Button>
            <Button variant="success" type="submit" disabled={uploading}>
              {uploading ? 'Processing...' : (editingProduct ? 'Update Product' : 'Add Product')}
            </Button>
          </Modal.Footer>
        </Form>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal show={showDeleteModal} onHide={() => setShowDeleteModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Confirm Delete</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          Are you sure you want to delete this product? This action cannot be undone.
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowDeleteModal(false)}>
            Cancel
          </Button>
          <Button variant="danger" onClick={() => handleDelete(productToDelete)}>
            Delete
          </Button>
        </Modal.Footer>
      </Modal>
    </div>
  );
};

export default AdminProducts;