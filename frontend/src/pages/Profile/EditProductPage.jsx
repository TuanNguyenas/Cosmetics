import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import AdminSidebar from '../../components/Layout/AdminSidebar';
import AdminNavbar from '../../components/Layout/AdminNavbar';
import '../../components/Layout/AddProduct.css';
import myImg from '../../assets/images/upload.png';
import { getProductById, updateProduct } from '../../api/productService';
import { useToast } from '../../context/ToastContext';

const EditProductPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [imagePreview, setImagePreview] = useState(null);
  const [thumbnailFile, setThumbnailFile] = useState(null);
  const [originalThumbnail, setOriginalThumbnail] = useState(null);
  const [originalData, setOriginalData] = useState(null); // Lưu dữ liệu gốc để so sánh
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

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        setLoading(true);
        const product = await getProductById(id);
        console.log('Product data:', product);
        
        // Lưu dữ liệu gốc để so sánh
        const original = {
          name: product.name || '',
          description: product.description || '',
          stock: String(product.remainingQuantity || product.totalQuantity || ''),
          price: product.price ? String(product.price) : '',
          brand: product.brand || '',
        };
        setOriginalData(original);
        
        // Pre-fill form với dữ liệu sản phẩm
        setForm({
          name: original.name,
          description: original.description,
          stock: original.stock,
          price: original.price,
          category: original.brand,
          skinType: '',
          brand: original.brand,
        });

        // Set thumbnail preview
        if (product.thumbnail) {
          setOriginalThumbnail(product.thumbnail);
          setImagePreview(product.thumbnail);
        } else if (product.images && product.images.length > 0) {
          const firstImage = product.images[0].url || product.images[0];
          setOriginalThumbnail(firstImage);
          setImagePreview(firstImage);
        }
      } catch (error) {
        console.error('Error fetching product:', error);
        showToast('Không thể tải thông tin sản phẩm: ' + (error.response?.data?.message || error.message), 'error');
        navigate('/admin/products');
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      fetchProduct();
    }
  }, [id, navigate]);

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
    if (!form.category && !form.brand) newErrors.category = 'Category/Brand is required';
    if (!form.stock) newErrors.stock = 'Stock Quantity is required';
    if (!form.price) newErrors.price = 'Price is required';

    // Include existing stock/price validation errors
    if (errors.stock) newErrors.stock = errors.stock;
    if (errors.price) newErrors.price = errors.price;

    setErrors(newErrors);

    if (Object.keys(newErrors).length > 0) return;

    setIsSubmitting(true);
    try {
      if (!originalData) {
        showToast('Không thể lấy dữ liệu gốc. Vui lòng tải lại trang.', 'error');
        setIsSubmitting(false);
        return;
      }

      // So sánh và chỉ lấy các trường đã thay đổi
      const changes = {};
      const currentBrand = form.brand || form.category || '';
      
      if (form.name !== originalData.name) {
        changes.name = form.name;
      }
      if (form.description !== originalData.description) {
        changes.description = form.description || '';
      }
      if (currentBrand !== originalData.brand) {
        changes.brand = currentBrand;
      }
      if (form.price !== originalData.price) {
        changes.price = form.price;
      }
      if (form.stock !== originalData.stock) {
        const stockValue = parseInt(form.stock) || 0;
        changes.totalQuantity = stockValue;
        changes.remainingQuantity = stockValue;
      }
      
      // Kiểm tra xem có thay đổi nào không
      const hasThumbnailChange = thumbnailFile !== null;
      const hasDataChanges = Object.keys(changes).length > 0;
      
      if (!hasDataChanges && !hasThumbnailChange) {
        showToast('Không có thay đổi nào để cập nhật.', 'error');
        setIsSubmitting(false);
        return;
      }

      console.log('Changed fields:', changes);
      console.log('Thumbnail file:', thumbnailFile);

      // Chỉ tạo FormData nếu có thay đổi
      const formData = new FormData();
      
      // Chỉ append các trường đã thay đổi
      if (changes.name !== undefined) {
        formData.append('name', changes.name);
      }
      if (changes.description !== undefined) {
        formData.append('description', changes.description);
      }
      if (changes.brand !== undefined) {
        formData.append('brand', changes.brand);
      }
      if (changes.price !== undefined) {
        formData.append('price', String(changes.price));
      }
      if (changes.totalQuantity !== undefined) {
        formData.append('totalQuantity', String(changes.totalQuantity));
        formData.append('remainingQuantity', String(changes.remainingQuantity));
      }
      
      // Chỉ append thumbnailFile nếu có file mới
      if (thumbnailFile) {
        formData.append('thumbnailFile', thumbnailFile);
      }

      const result = await updateProduct(id, formData, true);
      console.log('Product updated successfully:', result);

      showToast('Cập nhật thông tin sản phẩm thành công!', 'success');
      navigate('/admin/products');
    } catch (error) {
      console.error('Error updating product:', error);
      showToast('Lỗi khi cập nhật sản phẩm: ' + (error.response?.data?.message || error.message), 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="al-shell">
        <AdminSidebar />
        <div className="al-main">
          <AdminNavbar />
          <div className="al-content" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '400px' }}>
            <div>Đang tải thông tin sản phẩm...</div>
          </div>
        </div>
      </div>
    );
  }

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
            <h1 className="ap-title">Edit Product</h1>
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
                  <input type="file" hidden onChange={handleUpload} accept="image/*" />
                </label>
                {originalThumbnail && !thumbnailFile && (
                  <div style={{ marginTop: '10px', fontSize: '12px', color: '#666' }}>
                    Đang sử dụng ảnh hiện tại
                  </div>
                )}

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
                  Brand
                </div>
                <input
                  className="ap-input"
                  placeholder="Brand name"
                  name="brand"
                  value={form.brand}
                  onChange={handleChange}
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
                    {isSubmitting ? 'Đang cập nhật...' : 'Update Product'}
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

export default EditProductPage;

