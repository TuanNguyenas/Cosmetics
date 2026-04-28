import React, { useEffect } from 'react';
import { usePayment } from '../../context/PaymentContext.tsx';
import { useCart } from '../../context/CartContext.tsx';

const PaymentSummary = ({ items = null, className = '' }) => {
  const {
    paymentCalculation,
    selectedPaymentMethod,
    calculatePayment,
    isLoading,
    error,
    clearError
  } = usePayment();
  
  const { cartItems, calculateSubtotal } = useCart();

  // Use provided items or cart items
  const paymentItems = items || cartItems.map(item => ({
    productId: item.id,
    quantity: item.quantity,
    price: item.price
  }));

  // Calculate payment when payment method or items change
  useEffect(() => {
    if (selectedPaymentMethod && paymentItems.length > 0) {
      calculatePayment(paymentItems, selectedPaymentMethod);
      clearError();
    }
  }, [selectedPaymentMethod, paymentItems, calculatePayment, clearError]);

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND'
    }).format(amount);
  };

  if (!selectedPaymentMethod) {
    return (
      <div className={`payment-summary ${className}`}>
        <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
          <h3 className="text-lg font-semibold mb-3">Payment Summary</h3>
          <p className="text-gray-600 text-center py-4">
            Please select a payment method to see the summary
          </p>
        </div>
      </div>
    );
  }

  if (paymentItems.length === 0) {
    return (
      <div className={`payment-summary ${className}`}>
        <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
          <h3 className="text-lg font-semibold mb-3">Payment Summary</h3>
          <p className="text-gray-600 text-center py-4">
            No items to calculate payment for
          </p>
        </div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className={`payment-summary ${className}`}>
        <div className="bg-white border border-gray-200 rounded-lg p-4">
          <h3 className="text-lg font-semibold mb-3">Payment Summary</h3>
          <div className="flex items-center justify-center py-6">
            <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-pink-500"></div>
            <span className="ml-2 text-gray-600">Calculating...</span>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className={`payment-summary ${className}`}>
        <div className="bg-white border border-red-200 rounded-lg p-4">
          <h3 className="text-lg font-semibold mb-3">Payment Summary</h3>
          <div className="bg-red-50 border border-red-200 rounded-lg p-3">
            <div className="flex items-center">
              <span className="text-red-400 mr-2">⚠️</span>
              <div>
                <p className="text-red-800 font-medium text-sm">Calculation Error</p>
                <p className="text-red-600 text-xs mt-1">{error}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Fallback calculation if API calculation is not available
  const fallbackSubtotal = paymentItems.reduce((total, item) => total + (item.price * item.quantity), 0);
  const subtotal = paymentCalculation?.subtotal || fallbackSubtotal;
  const processingFee = paymentCalculation?.processingFee || 0;
  const total = paymentCalculation?.total || (subtotal + processingFee);

  return (
    <div className={`payment-summary ${className}`}>
      <div className="bg-white border border-gray-200 rounded-lg p-4">
        <h3 className="text-lg font-semibold mb-4">Payment Summary</h3>
        
        <div className="space-y-3">
          {/* Items list */}
          <div className="border-b border-gray-100 pb-3">
            <p className="text-sm font-medium text-gray-700 mb-2">
              Items ({paymentItems.length})
            </p>
            <div className="max-h-32 overflow-y-auto">
              {paymentItems.map((item, index) => (
                <div key={`${item.productId}-${index}`} className="flex justify-between text-sm py-1">
                  <span className="text-gray-600">
                    Item {item.productId} × {item.quantity}
                  </span>
                  <span className="text-gray-900">
                    {formatCurrency(item.price * item.quantity)}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Subtotal */}
          <div className="flex justify-between">
            <span className="text-gray-600">Subtotal:</span>
            <span className="font-medium">{formatCurrency(subtotal)}</span>
          </div>

          {/* Processing Fee */}
          {processingFee > 0 && (
            <div className="flex justify-between">
              <span className="text-gray-600">Processing Fee:</span>
              <span className="text-orange-600">+ {formatCurrency(processingFee)}</span>
            </div>
          )}

          {/* Shipping Fee (placeholder) */}
          <div className="flex justify-between">
            <span className="text-gray-600">Shipping:</span>
            <span className="text-green-600">Free</span>
          </div>

          {/* Total */}
          <div className="border-t border-gray-200 pt-3">
            <div className="flex justify-between items-center">
              <span className="text-lg font-semibold">Total:</span>
              <span className="text-xl font-bold text-pink-600">
                {formatCurrency(total)}
              </span>
            </div>
          </div>

          {/* Payment method info */}
          <div className="bg-gray-50 rounded-lg p-3 mt-4">
            <div className="flex justify-between items-center text-sm">
              <span className="text-gray-600">Payment Method:</span>
              <span className="font-medium text-gray-900">
                {paymentCalculation?.paymentMethod || selectedPaymentMethod}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PaymentSummary;