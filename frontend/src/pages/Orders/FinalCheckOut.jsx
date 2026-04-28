import React, { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useCart } from '../../context/CartContext.tsx';
import { usePayment } from '../../context/PaymentContext.tsx';
import { useToast } from '../../context/ToastContext.tsx';
import { getInformation } from '../../api/authService.js';
import { formatPrice } from '../../utils/priceFormatter.js';
import CheckoutHeader from '../../components/Checkout/CheckoutHeader.jsx';
import CheckoutForm from '../../components/Checkout/CheckoutForm.jsx';
import PaymentMethodSelector from '../../components/Payment/PaymentMethodSelector.jsx';
import CheckoutOrderSummary from '../../components/Payment/CheckoutOrderSummary.jsx';

const FinalCheckOut = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const currentView = searchParams.get('view') || 'information'; // Sửa lỗi chính tả: 'infomation' → 'information'

  const { cartItems, calculateSubtotal, fetchCart, isLoading: cartIsLoading, updateQuantity, removeFromCart } = useCart();
  const { selectedPaymentMethod, fetchPaymentMethods, createOrder, isLoading } = usePayment();
  const { showToast } = useToast();

  const [userInfo, setUserInfo] = useState(null); // Khai báo lại userInfo
  const [isLoadingUser, setIsLoadingUser] = useState(true);
  const [shippingMethod, setShippingMethod] = useState('fast');

  // === Load user info & payment methods ===
  useEffect(() => {
    const loadUserInfo = async () => {
      try {
        const userId = localStorage.getItem('userId');
        if (userId) {
          const response = await getInformation(userId);
          setUserInfo(response);
        }
      } catch (error) {
        console.error('Error loading user info:', error);
      } finally {
        setIsLoadingUser(false);
      }
    };

    loadUserInfo();
    fetchPaymentMethods();
  }, [fetchPaymentMethods]);

  // === Load cart ===
  useEffect(() => {
    fetchCart().catch(err => {
      console.error('Failed to load cart data in checkout:', err);
    });
  }, [fetchCart]);

  // === Handle form submit (Information → Shipping) ===
  const handleCheckoutSubmit = (formData) => {
    localStorage.setItem("checkoutData", JSON.stringify({ formData, cartItems }));
    goToView('shipping');
  };

  // === Navigation ===
  const goToView = (view) => {
    setSearchParams({ view });
  };

  // === Render views ===
  const renderCurrentView = () => {
    switch (currentView) {
      case 'information': return renderInformationView();
      case 'shipping': return renderShippingView();
      case 'payment': return renderPaymentView();
      default: return renderInformationView();
    }
  };

  const renderInformationView = () => (
    <div className="bg-white p-6 rounded-lg shadow-sm">
      <h2 className="text-lg font-medium mb-4">Contact Information</h2>
      <CheckoutForm onSubmit={handleCheckoutSubmit} />
    </div>
  );

  // === Shipping View State ===
  const [contact, setContact] = useState(() => {
    const saved = JSON.parse(localStorage.getItem("checkoutData"));
    return saved?.formData?.email || "user@gmail.com";
  });
  const [isEditingContact, setIsEditingContact] = useState(false);
  const [emailError, setEmailError] = useState("");
  const [address, setAddress] = useState(() => {
    const saved = JSON.parse(localStorage.getItem("checkoutData"));
    if (saved?.formData) {
      const { address, ward, city, country } = saved.formData;
      return [address, ward, city, country].filter(Boolean).join(", ");
    }
    return "";
  });

  const handleSaveContact = () => {
    const emailRegex = /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.(com|net|org|edu|gov|vn|co|info|biz)(\.[a-z]{2})?$/i;
    if (!emailRegex.test(contact)) {
      setEmailError("Invalid email address");
      return;
    }
    setEmailError("");
    setIsEditingContact(false);
    const savedData = JSON.parse(localStorage.getItem("checkoutData")) || {};
    localStorage.setItem("checkoutData", JSON.stringify({
      ...savedData,
      formData: { ...(savedData.formData || {}), email: contact }
    }));
  };

  const renderShippingView = () => (
    <div className="bg-white rounded-2xl p-8 shadow-sm">
      {/* Contact & Address */}
      <div className="border-b pb-3 mb-6 text-sm text-gray-600">
        <div className="flex justify-between mb-2">
          <div className="flex-1">
            <strong>Contact:</strong>{" "}
            {isEditingContact ? (
              <div className="flex flex-col w-2/3 ml-2">
                <input
                  type="email"
                  value={contact}
                  onChange={(e) => setContact(e.target.value)}
                  className={`border-b focus:outline-none ${emailError ? "border-red-400" : "border-gray-300 focus:border-pink-400"}`}
                />
                {emailError && <p className="text-red-500 text-xs mt-1">{emailError}</p>}
              </div>
            ) : (
              <span>{contact}</span>
            )}
          </div>
          {isEditingContact ? (
            <button onClick={handleSaveContact} className="text-pink-500 hover:underline">Save</button>
          ) : (
            <button onClick={() => setIsEditingContact(true)} className="text-pink-500 hover:underline">Change</button>
          )}
        </div>
        <div className="flex justify-between">
          <span><strong>Ship to:</strong> {address || "Chưa có địa chỉ"}</span>
          <button onClick={() => goToView('information')} className="text-pink-500 hover:underline">Change</button>
        </div>
      </div>

      {/* Shipping Method */}
      <div className="mb-8">
        <h2 className="font-semibold mb-4 text-lg">Shipping Method</h2>
        <div className="space-y-3">
          {['fast', 'standard'].map(method => (
            <label key={method} className="flex justify-between items-center border rounded-xl p-4 hover:border-pink-300 cursor-pointer transition">
              <div className="flex items-center gap-3">
                <input
                  type="radio"
                  name="shippingMethod"
                  value={method}
                  checked={shippingMethod === method}
                  onChange={() => setShippingMethod(method)}
                  className="accent-pink-500 w-4 h-4"
                />
                <div>
                  <p className="font-medium text-gray-800">
                    {method === 'fast' ? 'Fast delivery' : 'Standard delivery'}
                  </p>
                  <p className="text-sm text-gray-500">
                    {method === 'fast' ? 'Can be delivered today' : 'Will be delivered within one day'}
                  </p>
                </div>
              </div>
              <span className="font-medium">{method === 'fast' ? '30.000 VND' : '30.000 VND'}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Buttons */}
      <div className="flex justify-between items-center mt-8">
        <button onClick={() => goToView('information')} className="text-gray-500 text-sm hover:text-pink-400">
          ← Return To Information
        </button>
        <button onClick={() => goToView('payment')} className="bg-pink-400 text-white px-8 py-3 rounded-md hover:bg-pink-500 transition">
          Continue To Payment
        </button>
      </div>
    </div>
  );

  const renderPaymentView = () => (
    <div className="space-y-6">
      <div className="bg-white p-6 rounded-lg shadow-sm">
        <PaymentMethodSelector />
      </div>
      <button
        onClick={() => goToView('shipping')}
        className="w-full py-3 bg-gray-300 hover:bg-gray-400 text-gray-700 font-medium rounded-lg transition-colors"
      >
        Back to Shipping
      </button>
    </div>
  );

  // === Handle Pay Now ===
  const handlePayNow = async () => {
    if (!selectedPaymentMethod) {
      showToast('Vui lòng chọn phương thức thanh toán', 'error');
      return;
    }

    const savedData = JSON.parse(localStorage.getItem('checkoutData'));
    const formData = savedData?.formData || {};

    const customerName = [formData.firstName, formData.lastName].filter(Boolean).join(' ').trim();
    const customerPhone = formData.phone;
    const customerEmail = formData.email;

    if (!customerName || !customerPhone || !customerEmail) {
      showToast('Vui lòng điền đầy đủ thông tin liên hệ', 'error');
      return;
    }

    const shippingAddress = [formData.address, formData.ward, formData.city, formData.country, formData.postalCode]
      .filter(Boolean).join(', ') || 'N/A';

    try {
      const orderData = {
        paymentMethod: selectedPaymentMethod,
        customerName,
        customerPhone,
        customerEmail,
        shippingAddress
      };

      // Kiểm tra nếu phương thức thanh toán là VNPAY thì gọi API VNPay,
      // ngược lại dùng flow createOrder cũ
      if (selectedPaymentMethod === 'VNPAY') {
        const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080/api/v1';
        const response = await fetch(`${API_URL}/payment/orders`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(orderData),
        });

        const result = await response.json();
        console.log('VNPay order result:', result);
        console.log('orderData:', result.data, result.data?.payUrl);

        if (result.success && result.requiresRedirect && result.data?.payUrl) {
          // Lưu order để check status sau và chuyển sang trang thanh toán VNPay
          localStorage.setItem('pendingOrderId', result.data.orderId);
          window.location.href = result.data.payUrl;
        } else if (result.success) {
          // Đơn hàng tạo thành công nhưng không cần redirect
          showToast(`Đặt hàng thành công! Mã đơn hàng: ${result.data.orderNumber}`, 'success');
          localStorage.removeItem('cartToken');
          localStorage.removeItem('checkoutData');
          setTimeout(() => {
            window.location.href = '/';
          }, 2000);
        } else {
          showToast(result.message || 'Đặt hàng thất bại. Vui lòng thử lại.', 'error');
        }
      } else {
        // Flow cũ cho các phương thức thanh toán khác
        const order = await createOrder(orderData);
        showToast(`Đặt hàng thành công! Mã đơn hàng: ${order.orderNumber}`, 'success');
        localStorage.removeItem('cartToken');
        localStorage.removeItem('checkoutData');

        // Chờ một chút để người dùng thấy toast trước khi chuyển trang
        setTimeout(() => {
          window.location.href = '/';
        }, 2000);
      }
    } catch (error) {
      console.error('Error creating order:', error);
      showToast('Đặt hàng thất bại. Vui lòng thử lại.', 'error');
    }
  };

  // === Loading ===
  // if (cartIsLoading || isLoadingUser) {
  //   return (
  //     <div className="min-h-screen bg-gray-50 flex items-center justify-center">
  //       <div className="text-center">
  //         <div className="text-2xl mb-4">Loading...</div>
  //         <p>Loading your cart and information...</p>
  //       </div>
  //     </div>
  //   );
  // }

  return (
    <div className="min-h-screen bg-pink-50">
      <CheckoutHeader />
      <main className="flex justify-center py-10 px-4">
        <div className="max-w-6xl w-full flex flex-col md:flex-row gap-8">
          {/* Left: Steps */}
          <div className="flex-1 space-y-6">
            <div className="flex items-center space-x-4 text-sm">
              {['information', 'shipping', 'payment'].map((step, i) => (
                <React.Fragment key={step}>
                  {i > 0 && <span className="text-gray-300">&gt;</span>}
                  <button
                    onClick={() => goToView(step)}
                    className={`${currentView === step ? 'text-pink-500 font-medium' : 'text-gray-500 hover:text-pink-400'}`}
                  >
                    {step.charAt(0).toUpperCase() + step.slice(1)}
                  </button>
                </React.Fragment>
              ))}
            </div>
            {renderCurrentView()}
          </div>

          {/* Right: Order Summary */}
          <CheckoutOrderSummary
            shippingMethod={shippingMethod}
            onPayNow={handlePayNow}
            selectedPaymentMethod={selectedPaymentMethod}
            isLoading={isLoading}
            cartItems={cartItems}
            updateQuantity={updateQuantity}
            removeFromCart={removeFromCart}
            calculateSubtotal={calculateSubtotal}
            currentView={currentView}
          />
        </div>
      </main>
    </div>
  );
};

export default FinalCheckOut;