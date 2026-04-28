// components/Checkout/CheckoutCartItem.jsx
import React from 'react';
import { formatPrice } from '../../utils/priceFormatter';

const CheckoutCartItem = ({ 
  item, 
  discountedPrice,      // ← THÊM prop này
  discountPercentage,   // ← THÊM prop này
  onRemove, 
  onUpdateQuantity 
}) => {
  // Kiểm tra có khuyến mãi không
  const hasDiscount = discountedPrice && discountedPrice < item.price;
  const actualPrice = hasDiscount ? discountedPrice : item.price;

  const handleDecrease = () => {
    if (item.quantity > 1) {
      onUpdateQuantity(item.cartProductId, item.quantity - 1);
    } else {  
      onRemove(item.cartProductId);
    }
  };

  const handleIncrease = () => {
    onUpdateQuantity(item.cartProductId, item.quantity + 1);
  };

  return (
    <div className="flex items-center space-x-4 py-3">
      <div className="relative">
        <img
          src={item.image}
          alt={item.name}
          className="w-16 h-16 object-cover rounded-lg"
          onError={(e) => {
            e.target.src = '/api/placeholder/64/64?text=No+Image';
          }}
        />
        <span className="absolute -top-2 -right-2 bg-gray-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
          {item.quantity}
        </span>
      </div>
      
      <div className="flex-1">
        <h3 className="font-medium text-sm">{item.name}</h3>
        
        {/* ✅ THÊM: Hiển thị giá với khuyến mãi */}
        {hasDiscount ? (
          <div className="flex items-center gap-2 flex-wrap mt-1">
            <span className="text-red-500 font-semibold text-sm">
              {formatPrice(discountedPrice)}
            </span>
            <span className="text-gray-400 line-through text-xs">
              {formatPrice(item.price)}
            </span>
            {discountPercentage && (
              <span className="bg-gradient-to-r from-red-500 to-red-600 text-white text-xs font-semibold px-2 py-0.5 rounded">
                -{discountPercentage}%
              </span>
            )}
          </div>
        ) : (
          <p className="text-gray-500 text-sm mt-1">
            {formatPrice(item.price)}
          </p>
        )}
        
        <p className="text-gray-400 text-xs mt-1">
          × {item.quantity}
        </p>
      </div>
      
      <div className="text-right flex flex-col items-end space-y-1">
        {/* ✅ SỬA: Tổng tính theo giá đã giảm */}
        <p className="font-medium text-sm">{formatPrice(actualPrice * item.quantity)}</p>
        
        {/* Nút tăng/giảm số lượng */}
        <div className="flex items-center gap-1">
          <button
            onClick={handleDecrease}
            className="w-6 h-6 rounded-full bg-gray-200 hover:bg-gray-300 flex items-center justify-center text-sm font-bold"
            title="Giảm số lượng"
          >
            −
          </button>
          <span className="w-8 text-center text-sm font-medium">{item.quantity}</span>
          <button
            onClick={handleIncrease}
            className="w-6 h-6 rounded-full bg-gray-200 hover:bg-gray-300 flex items-center justify-center text-sm font-bold"
            title="Tăng số lượng"
          >
            +
          </button>
        </div>

        {/* Nút xóa */}
        {onRemove && (
          <button 
            onClick={() => onRemove(item.cartProductId)}
            className="text-gray-400 hover:text-red-500 text-sm transition-colors"
            title="Xóa sản phẩm"
          >
            ×
          </button>
        )}
      </div>
    </div>
  );
};

export default CheckoutCartItem;