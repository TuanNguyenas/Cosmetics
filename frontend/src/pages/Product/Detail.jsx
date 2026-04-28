import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { getProductById, getProductReviews, addProductReview } from '../../api/productService';
import { useCart } from "../../context/CartContext";
import HeaderDes from '../../components/Header/HeaderDes';
import PriceDisplay from '../../components/price/PriceDisplay.jsx';
import './Detail.css';
import img1 from "../../assets/images/img1.png";
import img2 from "../../assets/images/img2.png";
import img3 from "../../assets/images/img3.png";
import img4 from "../../assets/images/img4.png";
import img5 from "../../assets/images/img5.png";
import img6 from "../../assets/images/img6.png";
import img7 from "../../assets/images/img7.png";
import img8 from "../../assets/images/img8.png";

const defaultImages = [img1, img2, img3, img4, img5, img6, img7, img8];

const Detail = () => {
  const { id } = useParams();
  const { addProductToCart, isLoading } = useCart();
  const [selectedImage, setSelectedImage] = useState(0);
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [imageLoading, setImageLoading] = useState(true);
  const [expandedSections, setExpandedSections] = useState({
    whatMakesItGood: true,
    keyIngredients: true,
    ingredients: false,
    howToUse: false
  });
  const [showHeader, setShowHeader] = useState(true);
  const [isHovering, setIsHovering] = useState(false);
  
  // Cart functionality states
  const [quantity, setQuantity] = useState(1);
  const [addToCartMessage, setAddToCartMessage] = useState('');
  const [showAddToCartMessage, setShowAddToCartMessage] = useState(false);

  // Reviews states
  const [reviews, setReviews] = useState([]);
  const [reviewsLoading, setReviewsLoading] = useState(true);
  const [reviewsError, setReviewsError] = useState(null);
  const [reviewsPage, setReviewsPage] = useState(0);
  const [reviewsTotalPages, setReviewsTotalPages] = useState(0);
  const [reviewsTotalElements, setReviewsTotalElements] = useState(0);
  const reviewsSize = 5;

  // Review form/modal states
  const [isReviewModalOpen, setIsReviewModalOpen] = useState(false);
  const [reviewStar, setReviewStar] = useState(0);
  const [hoverStar, setHoverStar] = useState(0);
  const [reviewComment, setReviewComment] = useState('');
  const [reviewImages, setReviewImages] = useState([]);
  const [isSubmittingReview, setIsSubmittingReview] = useState(false);
  const [reviewSubmitMessage, setReviewSubmitMessage] = useState('');

  // Animate Header visibility based on scroll position
  useEffect(() => {
    const handleScroll = () => {
      if (isHovering) return;
      if (window.scrollY > 0) {
        setShowHeader(false);
      } else {
        setShowHeader(true);
      }
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [isHovering]);

  const handleMouseEnter = () => {
    setIsHovering(true);
    setShowHeader(true);
  };
  const handleMouseLeave = () => {
    setIsHovering(false);
  };

  // Fetch product data when component mounts
  useEffect(() => {
    const fetchProduct = async () => {
      try {
        setLoading(true);
        setImageLoading(true);
        setError(null);
        
        const response = await getProductById(id);
        console.log('Product data received:', response); // Debug log
        
        setProduct(response);
        
        // Reset về hình ảnh có ID nhỏ nhất khi navigate đến
        setSelectedImage(0);
        
      } catch (err) {
        console.error('Lỗi khi tải sản phẩm:', err);
        setError('Không thể tải thông tin sản phẩm');
      } finally {
        setLoading(false);
        // Đảm bảo imageLoading được reset sau khi tải xong product data
        setTimeout(() => setImageLoading(false), 500);
      }
    };

    if (id && id !== 'undefined' && id !== 'null') {
      fetchProduct();
    } else {
      setError('ID sản phẩm không hợp lệ');
      setLoading(false);
      setImageLoading(false);
    }
  }, [id]);

  // Get product images from API response, sorted by imageId (lowest ID first)
  const getProductImages = () => {
    if (product?.images && product.images.length > 0) {
      // Sắp xếp hình ảnh theo imageId tăng dần (ID thấp nhất đầu tiên)
      const sortedImages = [...product.images].sort((a, b) => (a.imageId || 0) - (b.imageId || 0));
      return sortedImages.map(img => img.url);
    }
    if (product?.thumbnail) {
      return [product.thumbnail];
    }
    // Fallback cho cosmetics placeholder
    return ['/api/placeholder/400/400?text=No+Image'];
  };

  const productImages = getProductImages();
  
  // Show navigation arrows only if there are multiple images
  const showNavigation = productImages.length > 1;
  
  // Show thumbnails if there are images
  const showThumbnails = productImages.length > 0;
  
  // Get current selected image for display
  const currentImage = productImages.length > 0 ? productImages[selectedImage] : '/api/placeholder/400/400?text=No+Image';

  // Fetch reviews when product ID changes
  useEffect(() => {
    const fetchReviews = async () => {
      if (!id || id === 'undefined' || id === 'null') {
        return;
      }

      try {
        setReviewsLoading(true);
        setReviewsError(null);
        
        const response = await getProductReviews(id, reviewsPage, reviewsSize);
        console.log('Reviews data received:', response); // Debug log
        
        if (response && response.reviews) {
          setReviews(response.reviews);
          setReviewsTotalPages(response.totalPages || 0);
          setReviewsTotalElements(response.totalElements || 0);
        } else {
          setReviews([]);
        }
      } catch (err) {
        console.error('Lỗi khi tải reviews:', err);
        setReviewsError('Không thể tải đánh giá');
        setReviews([]);
      } finally {
        setReviewsLoading(false);
      }
    };

    fetchReviews();
  }, [id, reviewsPage]);

  // Calculate average rating from reviews
  const calculateAverageRating = () => {
    if (reviews.length === 0) return 0;
    const sum = reviews.reduce((acc, review) => acc + (review.star || 0), 0);
    return sum / reviews.length;
  };

  const averageRating = calculateAverageRating();
  const roundedRating = Math.round(averageRating * 10) / 10;

  const toggleSection = (section) => {
    setExpandedSections(prev => ({
      ...prev,
      [section]: !prev[section]
    }));
  };

  const nextImage = () => {
    setSelectedImage((prev) => (prev + 1) % productImages.length);
  };

  const prevImage = () => {
    setSelectedImage((prev) => (prev - 1 + productImages.length) % productImages.length);
  };

  const renderStars = (rating) => {
    return [...Array(5)].map((_, index) => (
      <span key={index} className={`star ${index < rating ? 'filled' : 'empty'}`}>
        ★
      </span>
    ));
  };

  const getInitials = (name) => {
    return name.split(' ').map(n => n[0]).join('');
  };

  // Handle add to cart functionality
  const handleAddToCart = async () => {
    if (!product) {
      setAddToCartMessage('Không tìm thấy thông tin sản phẩm');
      setShowAddToCartMessage(true);
      setTimeout(() => setShowAddToCartMessage(false), 3000);
      return;
    }

    // Lấy productId từ URL params (id từ useParams)
    const productId = id ? Number(id) : null;
    
    if (!productId) {
      setAddToCartMessage('Sản phẩm không có ID hợp lệ');
      setShowAddToCartMessage(true);
      setTimeout(() => setShowAddToCartMessage(false), 3000);
      return;
    }

    try {
      setAddToCartMessage('');
      console.log(`✅ Adding ${product.name}, ${productId} to cart`);
      
      await addProductToCart(productId, quantity);
      
      setAddToCartMessage('Đã thêm sản phẩm vào giỏ hàng thành công!');
      setShowAddToCartMessage(true);
      setTimeout(() => setShowAddToCartMessage(false), 3000);
      
    } catch (error) {
      console.error(`❌ Failed to add ${product.name} to cart:`, error);
      setAddToCartMessage('Có lỗi xảy ra khi thêm sản phẩm vào giỏ hàng');
      setShowAddToCartMessage(true);
      setTimeout(() => setShowAddToCartMessage(false), 3000);
    }
  };

  // Handle quantity change
  const handleQuantityChange = (newQuantity) => {
    if (newQuantity >= 1 && newQuantity <= (product?.remainingQuantity || 999)) {
      setQuantity(newQuantity);
    }
  };

  // Loading state
  if (loading) {
    return (
      <div className="product-detail">
        <div className="loading-container">
          <div className="loading-spinner"></div>
          <p>Đang tải thông tin sản phẩm...</p>
        </div>
      </div>
    );
  }

  // Error state
  if (error || !product) {
    return (
      <div className="product-detail">
        <div className="error-container">
          <h2>Lỗi</h2>
          <p>{error || 'Không tìm thấy sản phẩm'}</p>
        </div>
      </div>
    );
  }

  // Format price
  // const formatPrice = (price) => {
  //   return new Intl.NumberFormat('vi-VN', {
  //     style: 'currency',
  //     currency: 'VND'
  //   }).format(price);
  // };

  return (
    <div className="product-detail">
      {/* Header */}
      <div
        className={`fixed top-0 left-0 w-full z-50 transition-transform duration-300 ${
          showHeader
            ? "translate-y-0 pointer-events-auto"
            : "-translate-y-full pointer-events-none"
        }`}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
      >
        <HeaderDes />
      </div>
      
      <div className="product-container">
        {/* Left Section - Image Gallery */}
        <div className="image-gallery">
          <div className="main-image-container">
            {showNavigation && (
              <button className="nav-arrow nav-arrow-left" onClick={prevImage}>
                <span>‹</span>
              </button>
            )}
            
            <div className="main-image-wrapper">
              {imageLoading && (
                <div className="image-loading">
                  <div className="loading-spinner"></div>
                  <p>Đang tải ảnh...</p>
                </div>
              )}
              <img 
                src={currentImage} 
                alt={product.name || "Sản phẩm"}
                className="main-image"
                style={{ display: imageLoading ? 'none' : 'block' }}
                onLoad={() => {
                  console.log('Image loaded successfully:', currentImage);
                  setImageLoading(false);
                }}
                onError={(e) => {
                  console.error('Image failed to load:', currentImage);
                  e.target.src = '/api/placeholder/400/400?text=Image+Error';
                  e.target.onerror = null;
                  setImageLoading(false);
                }}
              />
            </div>
            
            {showNavigation && (
              <button className="nav-arrow nav-arrow-right" onClick={nextImage}>
                <span>›</span>
              </button>
            )}
          </div>
          
          {showThumbnails && (
            <div className="thumbnail-container">
              {productImages.map((image, index) => (
                <img
                  key={index}
                  src={image}
                  alt={`Product view ${index + 1}`}
                  className={`thumbnail ${selectedImage === index ? 'active' : ''}`}
                  onClick={() => {
                    setSelectedImage(index);
                    setImageLoading(true);
                  }}
                  onError={(e) => {
                    e.target.src = '/api/placeholder/80/80?text=Error';
                    e.target.onerror = null;
                  }}
                />
              ))}
            </div>
          )}
        </div>

        {/* Right Section - Product Information */}
        <div className="product-info">
          <h1 className="product-title">{product.name}</h1>
          
          <div className="rating-section">
            <div className="stars">
              {renderStars(Math.round(averageRating))}
            </div>
            <span className="review-count">{reviewsTotalElements} {reviewsTotalElements === 1 ? 'review' : 'reviews'}</span>
          </div>
          
          {/* Giá sản phẩm với khuyến mãi */}
            <PriceDisplay
              price={product.price}
              discountedPrice={product.discountedPrice}
              discountPercentage={product.discountPercentage}
              layout="vertical"
            />
          
          {/* description */}
          <div className="description">
            {product.description}
          </div>
          
          <div className="size-info">Số lượng còn lại: {product.remainingQuantity}</div>
          <div className="brand-info">Thương hiệu: {product.brand}</div>
          
          <div className="recommended-for">
            <h3>RECOMMENDED FOR</h3>
            <div className="recommendation-items">
              <div className="recommendation-item">
                <span className="icon">✓</span>
                <span>All Skin Types</span>
              </div>
              <div className="recommendation-item">
                <span className="icon">💧</span>
                <span>Combo to Dry</span>
              </div>
              <div className="recommendation-item">
                <span className="icon">🌿</span>
                <span>Dryness</span>
              </div>
            </div>
          </div>
          
          {/* Add to Cart Message */}
          {showAddToCartMessage && (
            <div className={`add-to-cart-message ${addToCartMessage.includes('thành công') ? 'success' : 'error'}`}>
              {addToCartMessage}
            </div>
          )}
          
          <div className="action-buttons">
            <button 
              className={`add-to-cart ${isLoading ? 'loading' : ''}`}
              onClick={handleAddToCart}
              disabled={isLoading || !product.remainingQuantity}
            >
              {isLoading ? 'Adding...' : 'Add To Cart'}
            </button>
            <button className="wishlist">♡</button>
          </div>
          
          <div className="collapsible-sections">
            <div className="collapsible-section">
              <div 
                className="section-header"
                onClick={() => toggleSection('whatMakesItGood')}
              >
                <h3>WHAT MAKES IT GOOD</h3>
                <span className="chevron">{expandedSections.whatMakesItGood ? '⌄' : '›'}</span>
              </div>
              {expandedSections.whatMakesItGood && (
                <div className="section-content">
                  A clear, water-jelly cream with Cherry Blossom and Niacinamide that 
                  delivers a burst of hydration and glow for visibly brighter, dewy skin.
                </div>
              )}
            </div>
            
            <div className="collapsible-section">
              <div 
                className="section-header"
                onClick={() => toggleSection('keyIngredients')}
              >
                <h3>Key Ingredients</h3>
                <span className="chevron">{expandedSections.keyIngredients ? '⌄' : '›'}</span>
              </div>
              {expandedSections.keyIngredients && (
                <div className="section-content">
                  <ul>
                    <li>Cherry Blossom Flavonoids: visibly soothing</li>
                    <li>Niacinamide: visibly brightening</li>
                    <li>Sugar Beet Betaine: hydrating</li>
                  </ul>
                </div>
              )}
            </div>
            
            <div className="collapsible-section">
              <div 
                className="section-header"
                onClick={() => toggleSection('ingredients')}
              >
                <h3>INGREDIENTS</h3>
                <span className="chevron">{expandedSections.ingredients ? '⌄' : '›'}</span>
              </div>
              {expandedSections.ingredients && (
                <div className="section-content">
                  Full ingredients list would be displayed here.
                </div>
              )}
            </div>
            
            <div className="collapsible-section">
              <div 
                className="section-header"
                onClick={() => toggleSection('howToUse')}
              >
                <h3>HOW TO USE</h3>
                <span className="chevron">{expandedSections.howToUse ? '⌄' : '›'}</span>
              </div>
              {expandedSections.howToUse && (
                <div className="section-content">
                  Usage instructions would be displayed here.
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Reviews Section */}
      <div className="reviews-section">
        <div className="reviews-container">
          {/* Reviews Header */}
          <div className="reviews-header">
            <div className="title-with-decoration">
              <span className="decoration">❦</span>
              <h1 className="reviews-title">READ THE REVIEWS</h1>
              <span className="decoration">❦</span>
            </div>
            <a href="#" className="see-all-link">See All</a>
            
            <div className="overall-rating">
              <div className="rating-stars">
                {renderStars(Math.round(averageRating))}
              </div>
              <span className="review-count">{reviewsTotalElements} {reviewsTotalElements === 1 ? 'review' : 'reviews'}</span>
            </div>
            
            <button 
              className="write-review-btn" 
              onClick={async () => {
                const userId = localStorage.getItem('userId');
                if (!userId) {
                  alert('Vui lòng đăng nhập để viết đánh giá');
                  return;
                }
                // Mở modal để user có thể viết review
                // Nếu chưa mua sản phẩm, sẽ hiển thị thông báo khi submit
                setIsReviewModalOpen(true);
              }}
            >
              Write a Review
            </button>
          </div>

          {/* Reviews List */}
          {reviewsLoading ? (
            <div className="reviews-loading">
              <div className="loading-spinner"></div>
              <p>Đang tải đánh giá...</p>
            </div>
          ) : reviewsError ? (
            <div className="reviews-error">
              <p>{reviewsError}</p>
            </div>
          ) : reviews.length === 0 ? (
            <div className="reviews-empty">
              <p>Chưa có đánh giá nào cho sản phẩm này.</p>
            </div>
          ) : (
            <div className="reviews-list">
              {reviews.map((review, index) => (
                <div key={review.reviewId} className="review-item">
                  <div className="review-header-info">
                    <div className="reviewer-info">
                      <div className="profile-icon">
                        <span className="initials">{getInitials(review.name || 'User')}</span>
                      </div>
                      <div className="reviewer-details">
                        <span className="reviewer-name">{review.name || 'User'}</span>
                        <span className="verified-badge">Verified Reviewer</span>
                      </div>
                    </div>
                  </div>
                  
                  <div className="review-rating">
                    {renderStars(review.star || 0)}
                  </div>
                  
                  <p className="review-content">{review.comment || ''}</p>
                  
                  {review.images && review.images.length > 0 && (
                    <div className="review-images">
                      {review.images.map((image, imgIndex) => (
                        <img 
                          key={imgIndex} 
                          src={image} 
                          alt={`Review ${imgIndex + 1}`}
                          className="review-image"
                          onError={(e) => {
                            e.target.src = '/api/placeholder/80/80?text=Error';
                            e.target.onerror = null;
                          }}
                        />
                      ))}
                    </div>
                  )}
                  
                  {index < reviews.length - 1 && <hr className="review-separator" />}
                </div>
              ))}
            </div>
          )}
          
          {/* Pagination Controls */}
          {reviewsTotalPages > 1 && (
            <div className="reviews-pagination">
              <button 
                onClick={() => setReviewsPage(prev => Math.max(0, prev - 1))}
                disabled={reviewsPage === 0}
                className="pagination-btn"
              >
                Trước
              </button>
              <span className="pagination-info">
                Trang {reviewsPage + 1} / {reviewsTotalPages}
              </span>
              <button 
                onClick={() => setReviewsPage(prev => Math.min(reviewsTotalPages - 1, prev + 1))}
                disabled={reviewsPage >= reviewsTotalPages - 1}
                className="pagination-btn"
              >
                Sau
              </button>
            </div>
          )}
        </div>
      </div>
      {/* Review Modal */}
      {isReviewModalOpen && (
      <div className="review-modal-overlay" onClick={() => !isSubmittingReview && setIsReviewModalOpen(false)}>
        <div className="review-modal" onClick={(e) => e.stopPropagation()}>
          <div className="review-modal-header">
            <h3>Viết đánh giá</h3>
            <button className="modal-close" onClick={() => !isSubmittingReview && setIsReviewModalOpen(false)}>×</button>
          </div>
          <div className="review-modal-body">
            <label className="input-label">Chọn số sao</label>
            <div className="star-input">
              {[1,2,3,4,5].map((s) => (
                <span
                  key={s}
                  className={`star ${ (hoverStar || reviewStar) >= s ? 'filled' : 'empty'}`}
                  onMouseEnter={() => setHoverStar(s)}
                  onMouseLeave={() => setHoverStar(0)}
                  onClick={() => setReviewStar(s)}
                >
                  ★
                </span>
              ))}
            </div>

            <label className="input-label" htmlFor="review-comment">Nội dung</label>
            <textarea
              id="review-comment"
              className="text-input"
              placeholder="Chia sẻ cảm nhận của bạn..."
              value={reviewComment}
              onChange={(e) => setReviewComment(e.target.value)}
              rows={4}
            />

            <label className="input-label" htmlFor="review-images">Hình ảnh (tùy chọn)</label>
            <input
              id="review-images"
              type="file"
              accept="image/*"
              multiple
              onChange={(e) => setReviewImages(e.target.files)}
            />

            {reviewSubmitMessage && (
              <div className={`review-submit-message ${reviewSubmitMessage.includes('thành công') ? 'success' : 'error'}`}>
                {reviewSubmitMessage}
              </div>
            )}
          </div>
          <div className="review-modal-footer">
            <button
              className="btn-secondary"
              onClick={() => !isSubmittingReview && setIsReviewModalOpen(false)}
              disabled={isSubmittingReview}
            >
              Hủy
            </button>
            <button
              className={`btn-primary ${isSubmittingReview ? 'loading' : ''}`}
              onClick={async () => {
                const userId = localStorage.getItem('userId');
                if (!userId) {
                  setReviewSubmitMessage('Vui lòng đăng nhập để gửi đánh giá');
                  setTimeout(() => setReviewSubmitMessage(''), 3000);
                  return;
                }
                if (!reviewStar) {
                  setReviewSubmitMessage('Vui lòng chọn số sao');
                  setTimeout(() => setReviewSubmitMessage(''), 3000);
                  return;
                }
                try {
                  setIsSubmittingReview(true);
                  setReviewSubmitMessage('');
                  await addProductReview(id, userId, {
                    star: reviewStar,
                    comment: reviewComment,
                    images: reviewImages,
                  });
                  setReviewSubmitMessage('Gửi đánh giá thành công!');
                  // refresh reviews
                  const refreshed = await getProductReviews(id, 0, reviewsSize);
                  setReviewsPage(0);
                  setReviews(refreshed?.reviews || []);
                  setReviewsTotalPages(refreshed?.totalPages || 0);
                  setReviewsTotalElements(refreshed?.totalElements || 0);
                  // reset form
                  setReviewStar(0);
                  setHoverStar(0);
                  setReviewComment('');
                  setReviewImages([]);
                  // auto close after a moment
                  setTimeout(() => setIsReviewModalOpen(false), 800);
                } catch (err) {
                  console.error('Submit review error:', err);
                  // Kiểm tra error message từ backend
                  // Backend có thể trả về error trong response.data hoặc response.data.message
                  const errorMessage = err.response?.data?.message || 
                                     err.response?.data?.error || 
                                     err.response?.data || 
                                     err.message || 
                                     '';
                  const errorString = typeof errorMessage === 'string' ? errorMessage : JSON.stringify(errorMessage);
                  
                  if (errorString.includes('mua sản phẩm') || errorString.includes('Bạn cần mua')) {
                    setReviewSubmitMessage('Bạn cần mua sản phẩm này trước khi có thể đánh giá');
                  } else if (errorString.includes('đã đánh giá') || errorString.includes('already reviewed')) {
                    setReviewSubmitMessage('Bạn đã đánh giá sản phẩm này rồi');
                  } else {
                    setReviewSubmitMessage('Có lỗi khi gửi đánh giá. Vui lòng thử lại');
                  }
                } finally {
                  setIsSubmittingReview(false);
                }
              }}
              disabled={isSubmittingReview}
            >
              {isSubmittingReview ? 'Đang gửi...' : 'Gửi đánh giá'}
            </button>
          </div>
        </div>
        </div>
      )}
    </div>
  );
};

export default Detail;

