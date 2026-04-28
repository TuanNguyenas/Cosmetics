import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import AdminSidebar from '../../components/Layout/AdminSidebar';
import AdminNavbar from '../../components/Layout/AdminNavbar';
import '../../components/Layout/AddProduct.css';
import myImg from '../../assets/images/upload.png';
import { createProduct } from '../../api/productService';
import { useToast } from '../../context/ToastContext';

const AddProductPage = () => {
  const [imagePreview, setImagePreview] = useState(null);
  const [thumbnailFile, setThumbnailFile] = useState(null);
  const [form, setForm] = useState({
    name: '',
    description: '',
    stock: '',
    price: '',
    category: '',
    skinType: '',
    brand: '',
  });

  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { showToast } = useToast();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      setThumbnailFile(file);
      setImagePreview(URL.createObjectURL(file));
    }
  };

  // Stock: only positive integers, remove leading zeros
  const handleStockChange = (e) => {
    let value = e.target.value.replace(/\D/g, '');
    value = value.replace(/^0+/, '');
    setForm({ ...form, stock: value });
    setErrors({ ...errors, stock: value === '' ? 'Stock Quantity is required' : '' });
  };

  // Price: auto separate thousands with dot
  const formatNumberWithDot = (value) => {
    if (!value) return '';
    const cleanValue = value.replace(/\D/g, '');
    return cleanValue.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  };

  const handlePriceChange = (e) => {
    const numberOnly = e.target.value.replace(/\./g, '');
    setForm({ ...form, price: numberOnly });
    setErrors({ ...errors, price: numberOnly === '' ? 'Price is required' : '' });
  };

  const handleSubmit = async () => {
    const newErrors = {};

    if (!form.name) newErrors.name = 'Product Name is required';
    if (!form.category) newErrors.category = 'Category is required';
    if (!form.stock) newErrors.stock = 'Stock Quantity is required';
    if (!form.price) newErrors.price = 'Price is required';
    if (!form.skinType) newErrors.skinType = 'Skin type is required';

    // Include existing stock/price validation errors
    if (errors.stock) newErrors.stock = errors.stock;
    if (errors.price) newErrors.price = errors.price;

    setErrors(newErrors);

    if (Object.keys(newErrors).length > 0) return;

    setIsSubmitting(true);
    try {
      const productData = {
        name: form.name,
        description: form.description || '',
        brand: form.brand || form.category || '',
        price: form.price,
        totalQuantity: parseInt(form.stock) || 0,
        remainingQuantity: parseInt(form.stock) || 0,
        pendingQuantity: 0,
      };

      console.log('Submitting product:', productData);
      console.log('Thumbnail file:', thumbnailFile);

      const result = await createProduct(productData, thumbnailFile);
      console.log('Product created successfully:', result);
      showToast('Sản phẩm đã được tạo thành công!', 'success');
      
      // Navigate back to product management page
      navigate('/admin/products');
    } catch (error) {
      console.error('Error creating product:', error);
      showToast('Lỗi khi tạo sản phẩm: ' + (error.response?.data?.message || error.message), 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="al-shell">
      <AdminSidebar />
      <div className="al-main">
        <AdminNavbar />

        <div className="al-content" style={{ display: 'block' }}>
          <div className="ap-back" onClick={() => navigate('/admin/products')}>
            ← Back to Product Management
          </div>
          <div className="wrapper" style={{ backgroundColor: '#fff', padding: '35px' }}>
            <h1 className="ap-title">Add New Product</h1>
            <hr className="ap-divider" />
            <div className="ap-container">
              {/* LEFT */}
              <div className="ap-left">
                <div className="ap-label">Product Image</div>
                <label className="ap-upload-box">
                  {imagePreview ? (
                    <img src={imagePreview} className="ap-preview" alt="preview" />
                  ) : (
                    <>
                      <div className="ap-upload-icon">
                        <img src={myImg} alt="" />
                      </div>
                      <div className="ap-upload-text">Upload Image</div>
                    </>
                  )}
                  <input type="file" hidden onChange={handleUpload} />
                </label>

                <div className="ap-label">
                  Product Name *
                  {errors.name && <span style={{ color: 'red', marginLeft: '10px' }}>{errors.name}</span>}
                </div>
                <input
                  className={`ap-input ${errors.name ? 'input-error' : ''}`}
                  placeholder="Product name"
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                />

                <div className="ap-label">
                  Category *
                  {errors.category && (
                    <span style={{ color: 'red', marginLeft: '10px' }}>{errors.category}</span>
                  )}
                </div>
                <div className="ap-flex-row">
                  <select
                    className={`ap-input ${errors.category ? 'input-error' : ''}`}
                    name="category"
                    value={form.category}
                    onChange={handleChange}
                  >
                    <option value="">Select category</option>
                    <option>Makeup</option>
                    <option>Skincare</option>
                  </select>
                  <button className="ap-small-btn">Add category</button>
                </div>
              </div>

              {/* RIGHT */}
              <div className="ap-right">
                <div className="ap-label">Description</div>
                <textarea
                  className="ap-textarea"
                  placeholder="Enter product description..."
                  name="description"
                  value={form.description}
                  onChange={handleChange}
                />

                <div className="ap-label">
                  Stock Quantity *
                  {errors.stock && <span style={{ color: 'red', marginLeft: '10px' }}>{errors.stock}</span>}
                </div>
                <input
                  className={`ap-input ${errors.stock ? 'input-error' : ''}`}
                  placeholder="0"
                  name="stock"
                  value={form.stock}
                  onChange={handleStockChange}
                />

                <div className="ap-label">
                  Price *
                  {errors.price && <span style={{ color: 'red', marginLeft: '10px' }}>{errors.price}</span>}
                </div>
                <input
                  className={`ap-input ${errors.price ? 'input-error' : ''}`}
                  placeholder="0"
                  name="price"
                  value={formatNumberWithDot(form.price)}
                  onChange={handlePriceChange}
                />

                <div className="ap-label">
                  Recommended for
                  {errors.skinType && <span style={{ color: 'red', marginLeft: '10px' }}>{errors.skinType}</span>}
                </div>
                <div className="ap-flex-row">
                  <select
                    className={`ap-input ${errors.skinType ? 'input-error' : ''}`}
                    name="skinType"
                    value={form.skinType}
                    onChange={handleChange}
                  >
                    <option value="">Select skin type</option>
                    <option>Dry</option>
                    <option>Oily</option>
                    <option>Normal</option>
                  </select>
                  <button className="ap-small-btn">Add skin type</button>
                </div>

                <div className="ap-actions">
                  <button className="ap-btn-cancel" onClick={() => navigate('/admin/products')} disabled={isSubmitting}>
                    Cancel
                  </button>
                  <button className="ap-btn-confirm" onClick={handleSubmit} disabled={isSubmitting}>
                    {isSubmitting ? 'Đang tạo...' : 'Confirm'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AddProductPage;
