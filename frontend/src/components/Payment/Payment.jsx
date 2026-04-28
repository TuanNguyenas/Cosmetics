import React, { useState } from 'react';
import PaymentMethodSelector from './PaymentMethodSelector.jsx';
import PaymentSummary from './PaymentSummary.jsx';
import { usePayment } from '../../context/PaymentContext.tsx';

const Payment = ({ 
  items = null, 
  onOrderCreate = null,
  showSummary = true,
  className = '',
  shippingAddress = null
}) => {
  const { 
    createOrder, 
    selectedPaymentMethod,
    paymentCalculation,
    isLoading,
    error 
  } = usePayment();

  const [isProcessing, setIsProcessing] = useState(false);
  const [orderResult, setOrderResult] = useState(null);
  const [selectedMethod, setSelectedMethod] = useState(null);

  const handleMethodSelect = (method) => {
    setSelectedMethod(method);
  };

  const handleCreateOrder = async () => {
    if (!selectedPaymentMethod || !paymentCalculation) {
      alert('Please select a payment method and wait for calculation to complete');
      return;
    }

    if (!shippingAddress) {
      alert('Shipping address is required to create an order');
      return;
    }

    setIsProcessing(true);
    try {
      const orderData = {
        items: items || [],
        paymentMethod: selectedPaymentMethod,
        shippingAddress: shippingAddress,
        notes: ''
      };

      const order = await createOrder(orderData);
      setOrderResult(order);
      
      if (onOrderCreate) {
        onOrderCreate(order);
      }
      
      alert(`Order created successfully! Order Number: ${order.orderNumber}`);
    } catch (error) {
      console.error('Error creating order:', error);
      alert('Failed to create order. Please try again.');
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className={`payment-container ${className}`}>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Payment Method Selection */}
        <div className="order-2 lg:order-1">
          <PaymentMethodSelector 
            onMethodSelect={handleMethodSelect}
            className="mb-6"
          />
          
          {/* Order Action Button */}
          {shippingAddress && (
            <div className="mt-6">
              <button
                onClick={handleCreateOrder}
                disabled={!selectedPaymentMethod || !paymentCalculation || isProcessing || isLoading}
                className={`
                  w-full py-3 px-4 rounded-lg font-semibold text-white transition-all
                  ${(!selectedPaymentMethod || !paymentCalculation || isProcessing || isLoading)
                    ? 'bg-gray-400 cursor-not-allowed'
                    : 'bg-pink-500 hover:bg-pink-600 active:bg-pink-700'
                  }
                `}
              >
                {isProcessing ? (
                  <div className="flex items-center justify-center">
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                    Processing Order...
                  </div>
                ) : (
                  'Place Order'
                )}
              </button>
              
              {error && (
                <div className="mt-3 p-3 bg-red-50 border border-red-200 rounded-lg">
                  <p className="text-red-800 text-sm">{error}</p>
                </div>
              )}
            </div>
          )}

          {/* Order Success Message */}
          {orderResult && (
            <div className="mt-6 p-4 bg-green-50 border border-green-200 rounded-lg">
              <div className="flex items-center">
                <span className="text-green-500 text-xl mr-3">✅</span>
                <div>
                  <p className="text-green-800 font-semibold">Order Created Successfully!</p>
                  <p className="text-green-700 text-sm mt-1">
                    Order Number: <span className="font-mono">{orderResult.orderNumber}</span>
                  </p>
                  <p className="text-green-600 text-xs mt-1">
                    You will receive a confirmation email shortly.
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Payment Summary */}
        {showSummary && (
          <div className="order-1 lg:order-2">
            <PaymentSummary items={items} />
            
            {/* Selected Payment Method Info */}
            {selectedMethod && (
              <div className="mt-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                <h4 className="font-medium text-blue-900 mb-2">Selected Payment Method</h4>
                <div className="flex items-center">
                  <span className="text-2xl mr-3">
                    {selectedMethod.type === 'MOMO' ? '🟣' : 
                     selectedMethod.type === 'ZALO_PAY' ? '🔵' : 
                     selectedMethod.type === 'CREDIT_CARD' ? '💳' : '💵'}
                  </span>
                  <div>
                    <p className="font-medium text-blue-900">{selectedMethod.name}</p>
                    <p className="text-sm text-blue-700">{selectedMethod.description}</p>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default Payment;