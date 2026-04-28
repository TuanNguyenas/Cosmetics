import React from 'react';
import './Product.css';

const Product = ({ 
  product, 
  onAddToCart,
  onViewDetail,
  isAdding = false,
}) => {
  // Lấy ảnh sản phẩm (ưu tiên images -> thumbnail -> default)
  const getProductImage = () => {
    if (product?.images && product.images.length > 0) {
      return product.images[0].url;
    }
    if (product?.thumbnail) {
      return product.thumbnail;
    }
    return '/api/placeholder/289/289';
  };

  // Format giá
  const formatPrice = (price) => {
    return new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND'
    }).format(price);
  };
const testProduct = {
  ...product,
  price: 999000,
  discountedPrice: 499000,
  discountPercentage: 50
};
  // Kiểm tra có khuyến mãi không
  const hasDiscount = () => {
    return product?.discountedPrice && product.discountedPrice < product.price;
  };

  // Tính phần trăm giảm giá
  const calculateDiscountPercentage = () => {
    if (product?.discountPercentage) return product.discountPercentage;
    if (hasDiscount()) {
      return Math.round(((product.price - product.discountedPrice) / product.price) * 100);
    }
    return 0;
  };


  // Click Add to Cart
  const handleAddToCart = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (onAddToCart) {
      onAddToCart(product);
    }
  };

  // Click vào card (ảnh hoặc tên) -> xem chi tiết
  const handleViewDetail = (e) => {
    e.preventDefault();
    e.stopPropagation();
    const productId = product?.productId || product?.id;
    if (onViewDetail && productId) {
      onViewDetail();
    } else {
      console.warn('onViewDetail is missing or Product ID is missing:', product);
    }
  };

  const discountPercent = calculateDiscountPercentage();

  return (
    <div className="product-card">
      {/* Ảnh sản phẩm */}
      <div 
        className="product-image-container cursor-pointer"
        onClick={handleViewDetail}
      >
        <img 
          src={getProductImage()} 
          alt={product?.name || "Sản phẩm"} 
          className="product-image"
          onError={(e) => {
            e.target.src = '/api/placeholder/289/289';
            e.target.onerror = null;
          }}
        />
      </div>

      {/* Thông tin sản phẩm */}
      <div className="product-info">
        <h3 
          className="product-name cursor-pointer"
          onClick={handleViewDetail}
        >
          {product?.name || 'Product Name'}
        </h3>

        {/* Rating */}
        <div className="product-rating">
          <div className="stars">
            {[...Array(5)].map((_, i) => (
              <span 
                key={i} 
                className={`star ${i < Math.floor(product.rating || 0) ? 'filled' : ''}`}
              >
                ★
              </span>
            ))}
          </div>
          <span className="review-count">({product?.rating || 0})</span>
        </div>

        <div className="product-subtitle">{product?.description || 'Product description'}</div>
        
        {/* Giá sản phẩm với khuyến mãi */}
        <div className="product-price-container">
          {hasDiscount() ? (
            <>
              <div className="price-row">
                
                <span className="original-price">
                  {formatPrice(product.price)}
                </span>
                {discountPercent > 0 && (
                <span className="discount-badge">
                  -{discountPercent}%
                </span>
              )}
              <span className="discounted-price">
                  {formatPrice(product.discountedPrice)}
                </span>
              </div>
              
            </>
          ) : (
            <div className="product-price">{formatPrice(product?.price || 0)}</div>
          )}
        </div>
      </div>

      {/* Nút Add to Cart */}
      <button 
        className="add-to-cart-btn"
        onClick={handleAddToCart}
        disabled={isAdding}
      >
        {isAdding ? 'Adding...' : 'Add to bag'}
      </button>
    </div>
  );
};

export default Product;