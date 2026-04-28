// components/Payment/CheckoutOrderSummary.jsx
import React from 'react';
import { formatPrice } from '../../utils/priceFormatter';
import CheckoutCartItem from '../Card/CheckoutCartItem.jsx';
import { useProductWithDiscount } from '../../hooks/useProductWithDiscount.js';

const CheckoutOrderSummary = ({
  shippingMethod,
  onPayNow,
  selectedPaymentMethod,
  isLoading,
  cartItems,
  updateQuantity,    // ← Đảm bảo nhận được từ FinalCheckOut
  removeFromCart,    // ← Đảm bảo nhận được
  calculateSubtotal,
  currentView        // ← Thêm prop để biết đang ở view nào (optional)
}) => {
  // ✅ Dùng hook để fetch khuyến mãi
  const { productsWithDiscount, isLoading: isLoadingDiscount } = useProductWithDiscount(cartItems);
  console.log('=== CHECKOUT DEBUG ===');
  console.log('1. cartItems:', cartItems);
  console.log('2. productsWithDiscount:', productsWithDiscount);
  console.log('3. isLoadingDiscount:', isLoadingDiscount);
  // Tính subtotal với giá đã giảm
  const calculateDiscountedSubtotal = () => {
    if (!productsWithDiscount || productsWithDiscount.length === 0) return 0;
    
    return productsWithDiscount.reduce((total, item) => {
      const actualPrice = item.discountedPrice || item.price;
      return total + (actualPrice * item.quantity);
    }, 0);
  };

  // Tính tổng tiền tiết kiệm
  const calculateTotalSaved = () => {
    if (!productsWithDiscount || productsWithDiscount.length === 0) return 0;
    
    return productsWithDiscount.reduce((total, item) => {
      if (item.discountedPrice && item.discountedPrice < item.price) {
        const savedPerItem = (item.price - item.discountedPrice) * item.quantity;
        return total + savedPerItem;
      }
      return total;
    }, 0);
  };

  const shippingCost = shippingMethod === 'fast' ? 30000 : 30000;
  const subtotal = calculateDiscountedSubtotal();
  const totalSaved = calculateTotalSaved();
  const total = subtotal + shippingCost;

  const handleUpdateQuantity = async (cartProductId, newQuantity) => {
    if (newQuantity < 1) return;
    await updateQuantity(cartProductId, newQuantity);
  };

  const handleRemove = async (cartProductId) => {
    await removeFromCart(cartProductId);
  };

  return (
    <div className="bg-white p-6 rounded-lg shadow-sm h-fit sticky top-6">
      <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
        Order Summary
        {isLoadingDiscount && <span className="text-sm">🔄</span>}
      </h2>

      <div className="space-y-3 mb-6 max-h-96 overflow-y-auto">
        {cartItems.length === 0 ? (
          <p className="text-gray-500 text-center py-4">Giỏ hàng trống</p>
        ) : (
          productsWithDiscount.map(item => (
            <CheckoutCartItem
              key={item.cartProductId}
              item={item}
              discountedPrice={item.discountedPrice}      // ← Có sẵn từ hook
              discountPercentage={item.discountPercentage} // ← Có sẵn từ hook
              onRemove={handleRemove}
              onUpdateQuantity={handleUpdateQuantity}
            />
          ))
        )}
      </div>

      <div className="border-t pt-4 space-y-2 text-sm">
        <div className="flex justify-between">
          <span>Tạm tính</span>
          <span>{formatPrice(subtotal)}</span>
        </div>
        
        {/* Hiển thị số tiền tiết kiệm */}
        {totalSaved > 0 && (
          <div className="flex justify-between text-green-600">
            <span className="flex items-center gap-1">
              🎉 Tiết kiệm
            </span>
            <span className="font-semibold">-{formatPrice(totalSaved)}</span>
          </div>
        )}
        
        <div className="flex justify-between">
          <span>Phí vận chuyển</span>
          <span>{formatPrice(shippingCost)}</span>
        </div>
        
        <div className="flex justify-between font-semibold text-base pt-2 border-t">
          <span>Tổng cộng</span>
          <span className="text-pink-500">{formatPrice(total)}</span>
        </div>
      </div>

      {/* Hiển thị nút thanh toán - giữ cả hai logic */}
      {/* Logic 1: Nếu có currentView, chỉ hiển thị khi ở payment view */}
      {currentView ? (
        currentView === 'payment' && selectedPaymentMethod && (
          <button
            onClick={onPayNow}
            disabled={isLoading || cartItems.length === 0 || isLoadingDiscount}
            className={`mt-6 w-full py-3 rounded-md font-medium transition-colors ${
              isLoading || cartItems.length === 0 || isLoadingDiscount
                ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                : 'bg-pink-500 text-white hover:bg-pink-600'
            }`}
          >
            {isLoading ? 'Đang xử lý...' : isLoadingDiscount ? 'Đang tải...' : 'Thanh toán ngay'}
          </button>
        )
      ) : (
        // Logic 2: Nếu không có currentView, hiển thị luôn (tương thích ngược)
        <button
          onClick={onPayNow}
          disabled={isLoading || cartItems.length === 0 || !selectedPaymentMethod || isLoadingDiscount}
          className={`mt-6 w-full py-3 rounded-md font-medium transition-colors ${
            isLoading || cartItems.length === 0 || !selectedPaymentMethod || isLoadingDiscount
              ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
              : 'bg-pink-500 text-white hover:bg-pink-600'
          }`}
        >
          {isLoading ? 'Đang xử lý...' : isLoadingDiscount ? 'Đang tải...' : 'Thanh toán ngay'}
        </button>
      )}
    </div>
  );
};

export default CheckoutOrderSummary;