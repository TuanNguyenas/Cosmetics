import React from 'react';
import './PriceDisplay.css';

const PriceDisplay = ({ 
  price, 
  discountedPrice, 
  discountPercentage,
  layout = 'vertical' // 'vertical' cho Detail, 'horizontal' cho Card
}) => {
  const formatPrice = (price) => {
    return new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND'
    }).format(price);
  };

  const hasDiscount = discountedPrice && discountedPrice < price;
  
  // Tự động tính phần trăm giảm giá nếu API không trả về
  const calculateDiscountPercentage = () => {
    if (discountPercentage) return discountPercentage;
    if (hasDiscount) {
      return Math.round(((price - discountedPrice) / price) * 100);
    }
    return 0;
  };
  
  const finalDiscountPercentage = calculateDiscountPercentage();

  if (layout === 'vertical') {
    // Layout cho trang Detail (dọc)
    const savedAmount = hasDiscount ? price - discountedPrice : 0;
    
    return (
      <div className="price-container-vertical">
        {hasDiscount ? (
          <>
            {/* Dòng 1: Giá gốc + Badge % */}
            <div className="price-row-original">
              <span className="original-price">
                {formatPrice(price)}
              </span>
            </div>
            
            {/* Dòng 2: Giá sau giảm - NỔI BẬT */}
            <div className="discounted-price">
              {formatPrice(discountedPrice)}
            </div>
            
            {/* Dòng 3: Tiết kiệm bao nhiêu tiền */}
            {savedAmount > 0 && (
              <div className="saved-amount">
                Bạn tiết kiệm được {formatPrice(savedAmount)}
              </div>
            )}
            
            {/* Dòng 4: Phần trăm giảm giá */}
            {finalDiscountPercentage > 0 && (
              <div className="discount-percentage-info">
                Đang giảm {finalDiscountPercentage}% so với giá gốc
              </div>
            )}
          </>
        ) : (
          <div className="regular-price">{formatPrice(price)}</div>
        )}
      </div>
    );
  }

  // Layout cho Product Card (ngang)
  return (
    <div className="price-container-horizontal">
      {hasDiscount ? (
        <>
          <div className="price-main">
            <span className="discounted-price-card">
              {formatPrice(discountedPrice)}
            </span>
            <span className="original-price-card">
              {formatPrice(price)}
            </span>
          </div>
          {finalDiscountPercentage > 0 && (
            <span className="discount-badge-card">
              -{finalDiscountPercentage}%
            </span>
          )}
        </>
      ) : (
        <span className="regular-price-card">{formatPrice(price)}</span>
      )}
    </div>
  );
};

export default PriceDisplay;