import React, { useEffect, useState } from 'react';
import { usePayment } from '../../context/PaymentContext.tsx';

const PaymentMethodSelector = ({ onMethodSelect, className = '' }) => {
  const {
    paymentMethods,
    selectedPaymentMethod,
    selectPaymentMethod,
    isLoading,
    error,
    fetchPaymentMethods,
    clearError
  } = usePayment();

  // Fetch payment methods when component mounts
  useEffect(() => {
    if (paymentMethods.length === 0) {
      fetchPaymentMethods();
    }
  }, [fetchPaymentMethods, paymentMethods.length]);

  // Notify parent component when payment method is selected (optional)
  useEffect(() => {
    if (selectedPaymentMethod && onMethodSelect) {
      // Handle both old format (with id) and new format (with method)
      const method = paymentMethods.find(m => (m.id === selectedPaymentMethod) || (m.method === selectedPaymentMethod));
      onMethodSelect(method);
    }
  }, [selectedPaymentMethod, paymentMethods, onMethodSelect]);

  // Highlight effect state
  const [highlightedMethod, setHighlightedMethod] = useState(null);

  // Inject highlight animation style on mount (fix for SSR and style duplication)
  useEffect(() => {
    if (typeof window !== 'undefined' && !document.getElementById('payment-highlight-style')) {
      const style = document.createElement('style');
      style.id = 'payment-highlight-style';
      style.innerHTML = `
        @keyframes paymentHighlight {
          0% { background-color: #f472b6; }
          50% { background-color: #f9a8d4; }
          100% { background-color: #fdf2f8; }
        }
        .animate-payment-highlight {
          animation: paymentHighlight 0.6s cubic-bezier(0.4,0,0.2,1);
        }
      `;
      document.head.appendChild(style);
    }
  }, []);

  const handleMethodChange = (methodId) => {
    console.log('🎯 Selecting payment method:', methodId);
    console.log('🎯 Current selected method:', selectedPaymentMethod);
    selectPaymentMethod(methodId);
    clearError();
    setHighlightedMethod(methodId);
    setTimeout(() => {
      setHighlightedMethod(null);
    }, 500); // Highlight for 500ms
  };

  const getPaymentIcon = (methodType) => {
    switch (methodType) {
      case 'CASH':
      case 'CASH_ON_DELIVERY':
        return '💵';
      case 'CREDIT_CARD':
      case 'BANK_CARD':
        return (
          <div className="flex items-center">
            <span className="text-red-500 font-bold mr-2">●●</span>
            <span className="text-blue-500 font-bold">VISA</span>
          </div>
        );
      case 'MOMO':
      case 'E_WALLET':
        return (
          <div className="w-6 h-6 bg-pink-500 rounded flex items-center justify-center text-white text-xs font-bold">
            M
          </div>
        );
      case 'ZALO_PAY':
        return (
          <div className="w-6 h-6 bg-blue-500 rounded flex items-center justify-center text-white text-xs font-bold">
            Z
          </div>
        );
      default:
        return '💳';
    }
  };

  if (isLoading) {
    return (
      <div className={`payment-methods ${className}`}>
        <h3 className="text-lg font-semibold mb-4">Payment Method</h3>
        <div className="flex items-center justify-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-pink-500"></div>
          <span className="ml-2 text-gray-600">Loading payment methods...</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className={`payment-methods ${className}`}>
        <h3 className="text-lg font-semibold mb-4">Payment Method</h3>
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <div className="flex items-center">
            <div className="text-red-400">⚠️</div>
            <div className="ml-2">
              <p className="text-red-800 font-medium">Error loading payment methods</p>
              <p className="text-red-600 text-sm mt-1">{error}</p>
            </div>
          </div>
          <button 
            onClick={fetchPaymentMethods}
            className="mt-3 px-4 py-2 bg-red-100 hover:bg-red-200 text-red-700 rounded-md text-sm font-medium transition-colors"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className={`payment-methods ${className}`}>
      <h3 className="text-lg font-semibold mb-4">Payment Method</h3>
      
      {paymentMethods.length === 0 ? (
        <div className="text-center py-8 text-gray-500">
          <p>No payment methods available</p>
          <button 
            onClick={fetchPaymentMethods}
            className="mt-2 px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-md text-sm font-medium transition-colors"
          >
            Refresh
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {paymentMethods
            .filter(method => method.isActive !== false) // Handle both old format and new format
            .map((method) => {
              const methodId = method.id || method.method;
              const methodName = method.name || method.displayName;
              const methodType = method.type || method.method;
              
              const isSelected = selectedPaymentMethod === methodId;
              
              return (
                <div
                  key={methodId}
                  onClick={() => handleMethodChange(methodId)}
                  className={`
                    flex items-center p-4 border-2 rounded-lg cursor-pointer transition-all
                    ${isSelected
                      ? `border-pink-500 bg-pink-50 ring-2 ring-pink-200 ${highlightedMethod === methodId ? 'animate-payment-highlight' : ''}`
                      : 'border-gray-200 hover:border-gray-300 bg-white'
                    }
                  `}
                >

                  
                  <div className="flex items-center justify-between w-full">
                    <div className="flex items-center">
                      {/* Payment method icon */}
                      <div className="flex-shrink-0 mr-3">
                        {typeof getPaymentIcon(methodType) === 'string' ? (
                          <span className="text-2xl">{getPaymentIcon(methodType)}</span>
                        ) : (
                          getPaymentIcon(methodType)
                        )}
                      </div>
                      
                      {/* Payment method details */}
                      <div>
                        <div className="font-medium text-gray-900">{methodName}</div>
                        {method.description && (
                          <div className="text-sm text-gray-500">{method.description}</div>
                        )}
                        {/* Handle both processingFee and transactionFee */}
                        {((method.processingFee && method.processingFee > 0) || (method.transactionFee && method.transactionFee > 0)) && (
                          <div className="text-xs text-orange-600 mt-1">
                            Processing fee: {
                              method.processingFeeType === 'PERCENTAGE' 
                                ? `${method.processingFee}%`
                                : `${(method.processingFee || method.transactionFee).toLocaleString('vi-VN')} VND`
                            }
                          </div>
                        )}
                      </div>
                    </div>
                    
                    {/* Radio button indicator */}
                    <div className={`
                      w-5 h-5 rounded-full border-2 flex items-center justify-center
                      ${isSelected
                        ? 'border-pink-500 bg-pink-500'
                        : 'border-gray-300'
                      }
                    `}>
                      {isSelected && (
                        <div className="w-2 h-2 rounded-full bg-white"></div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
        </div>
      )}
      
      {selectedPaymentMethod && (
        <div className="mt-4 p-3 bg-green-50 border border-green-200 rounded-lg">
          <div className="flex items-center text-green-800">
            <span className="text-green-500 mr-2">✓</span>
            <span className="text-sm font-medium">
              {paymentMethods.find(m => (m.id === selectedPaymentMethod) || (m.method === selectedPaymentMethod))?.name || 
               paymentMethods.find(m => (m.id === selectedPaymentMethod) || (m.method === selectedPaymentMethod))?.displayName} selected
            </span>
          </div>
        </div>
      )}
      
      {/* Credit Card Form (only show when BANK_CARD is selected) */}
      {selectedPaymentMethod === 'BANK_CARD' && (
        <div className="mt-4 space-y-3">
          <input
            type="text"
            placeholder="Card Number"
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-pink-500"
          />
          <input
            type="text"
            placeholder="Card Name"
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-pink-500"
          />
          <div className="grid grid-cols-2 gap-3">
            <input
              type="text"
              placeholder="Expiration Date (MM/YY)"
              className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-pink-500"
            />
            <input
              type="text"
              placeholder="Security Code"
              className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-pink-500"
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default PaymentMethodSelector;