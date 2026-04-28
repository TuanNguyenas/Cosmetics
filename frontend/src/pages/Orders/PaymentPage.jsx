// src/pages/Orders/PaymentPage.jsx
import React, { useState, useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import CheckoutHeader from "../../components/Checkout/CheckoutHeader";
import CheckoutCart from "../../components/Checkout/CheckoutCart";
import Breadcrumb from "../../components/Checkout/Breadcrumb";
// import { toast } from "react-hot-toast";

export default function PaymentPage() {
  const navigate = useNavigate();
  const [cartItems, setCartItems] = useState([]);
  const [contact, setContact] = useState("");
  const [address, setAddress] = useState("");
  const [shippingMethod, setShippingMethod] = useState("");
  const [shippingFee, setShippingFee] = useState(0);
  const [total, setTotal] = useState(0);
  const [selectedMethod, setSelectedMethod] = useState("vnpay");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const savedData = localStorage.getItem("checkoutData");
    if (!savedData) {
    //   toast.error("Không tìm thấy thông tin đơn hàng");
      navigate("/checkout");
      return;
    }

    try {
      const data = JSON.parse(savedData);
      setCartItems(data.cartItems || []);
      setContact(data.formData?.email || "user@gmail.com");
      setAddress(
        [data.formData?.address, data.formData?.ward, data.formData?.city, data.formData?.country]
          .filter(Boolean)
          .join(", ")
      );
      setShippingMethod(data.shippingMethod === "fast" ? "Fast Shipping" : "Standard Shipping");
      setShippingFee(data.shippingFee || 5.0);
      setTotal(data.total || 0);
    } catch (error) {
    //   toast.error("Lỗi đọc dữ liệu");
      navigate("/checkout");
    }
  }, [navigate]);

  const subtotal = useMemo(() => {
    return cartItems.reduce((sum, i) => sum + i.price * i.quantity, 0);
  }, [cartItems]);

  useEffect(() => {
    setTotal(subtotal + shippingFee);
  }, [subtotal, shippingFee]);

  const increaseQty = (id) =>
    setCartItems((prev) =>
      prev.map((i) => (i.id === id ? { ...i, quantity: i.quantity + 1 } : i))
    );

  const decreaseQty = (id) =>
    setCartItems((prev) =>
      prev
        .map((i) => (i.id === id ? { ...i, quantity: Math.max(1, i.quantity - 1) } : i))
        .filter((i) => i.quantity > 0)
    );

  const removeItem = (id) => setCartItems((prev) => prev.filter((i) => i.id !== id));

  // TÍCH HỢP VNPAY
  const handleVNPayPayment = async () => {
    if (cartItems.length === 0) {
    //   toast.error("Giỏ hàng trống!");
      return;
    }

    setLoading(true);

    const orderRequest = {
      userId: 1,
      customerName: contact.split("@")[0] || "Khách lẻ",
      customerPhone: "0123456789",
      customerEmail: contact,
      shippingAddress: address,
      notes: "",
      items: cartItems.map((item) => ({
        productId: item.productOptionId,
        quantity: item.quantity,
      })),
      paymentMethod: "VNPAY",
    };

    try {
      const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8080/api/v1";
      const response = await fetch(`${API_URL}/payment/vnpay/create`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(orderRequest),
      });

      const result = await response.json();

      if (result.success && result.data?.payUrl) {
        localStorage.setItem("pendingOrderId", result.data.orderId);
        localStorage.setItem("pendingOrderNumber", result.data.orderNumber);
        window.location.href = result.data.payUrl; // Redirect VNPay
      } else {
        // toast.error(result.message || "Không thể tạo thanh toán");
      }
    } catch (error) {
      console.error("Lỗi thanh toán:", error);
    //   toast.error("Lỗi kết nối server!");
    } finally {
      setLoading(false);
    }
  };

  const handlePayment = () => {
    if (selectedMethod === "vnpay") {
      handleVNPayPayment();
    } else {
    //   toast("Chỉ hỗ trợ VNPay hiện tại", { icon: "Warning" });
    }
  };

  return (
    <div className="min-h-screen bg-pink-50">
      <CheckoutHeader />
      <Breadcrumb currentStep="payment" />

      <main className="flex justify-center px-4 py-8">
        <div className="max-w-7xl w-full grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* LEFT */}
          <div className="lg:col-span-2 bg-white rounded-2xl p-8 shadow-sm">
            <div className="border-b pb-6 mb-6 text-sm text-gray-600">
              <div className="flex justify-between mb-2">
                <span><strong>Contact</strong> {contact}</span>
                <button onClick={() => navigate("/checkout")} className="text-pink-500 hover:underline">Change</button>
              </div>
              <div className="flex justify-between mb-2">
                <span><strong>Ship to</strong> {address}</span>
                <button onClick={() => navigate("/checkout")} className="text-pink-500 hover:underline">Change</button>
              </div>
              <div className="flex justify-between">
                <span><strong>Method</strong> {shippingMethod}, ${shippingFee.toFixed(2)}</span>
                <button onClick={() => navigate("/shipping")} className="text-pink-500 hover:underline">Change</button>
              </div>
            </div>

            <h2 className="font-semibold text-lg mb-4">Payment</h2>
            <div className="space-y-3">
              <label className="flex items-center justify-between border rounded-xl p-4 cursor-pointer hover:border-pink-300 transition">
                <div className="flex items-center gap-3">
                  <input type="radio" name="payment" value="cash" checked={selectedMethod === "cash"} onChange={(e) => setSelectedMethod(e.target.value)} className="accent-pink-500 w-5 h-5" />
                  <span className="font-medium">Cast payment</span>
                </div>
              </label>

              <label className="flex items-center justify-between border rounded-xl p-4 cursor-pointer hover:border-pink-300 transition">
                <div className="flex items-center gap-3">
                  <input type="radio" name="payment" value="credit" checked={selectedMethod === "credit"} onChange={(e) => setSelectedMethod(e.target.value)} className="accent-pink-500 w-5 h-5" />
                  <div className="flex items-center gap-2">
                    <span className="font-medium">Credit Card</span>
                    <img src="/visa.png" alt="Visa" className="h-6" />
                  </div>
                </div>
              </label>

              <label className="flex items-center justify-between border rounded-xl p-4 cursor-pointer hover:border-pink-300 transition bg-pink-50">
                <div className="flex items-center gap-3">
                  <input type="radio" name="payment" value="vnpay" checked={selectedMethod === "vnpay"} onChange={(e) => setSelectedMethod(e.target.value)} className="accent-pink-500 w-5 h-5" />
                  <div className="flex items-center gap-2">
                    <img src="/vnpay.png" alt="VNPay" className="h-8" />
                    <span className="font-medium">VNPay</span>
                  </div>
                </div>
              </label>
            </div>

            <div className="flex justify-between items-center mt-8">
              <button onClick={() => navigate("/shipping")} className="text-pink-500 hover:underline text-sm">
                ← Return to Shipping
              </button>
              <button
                onClick={handlePayment}
                disabled={loading}
                className={`px-8 py-3 rounded-md font-medium text-white transition
                  ${loading ? "bg-gray-400" : "bg-pink-500 hover:bg-pink-600"}
                `}
              >
                {loading ? "Processing..." : "Pay Now"}
              </button>
            </div>
          </div>

          {/* RIGHT */}
          <div className="bg-white rounded-2xl shadow-sm h-fit self-start">
            <CheckoutCart cartItems={cartItems} onIncrease={increaseQty} onDecrease={decreaseQty} onRemove={removeItem} />
            <div className="px-6 py-2 text-gray-700 flex justify-between border-t">
              <span>SUBTOTAL</span>
              <span>${subtotal.toFixed(2)}</span>
            </div>
            <div className="px-6 py-2 text-gray-700 flex justify-between">
              <span>SHIPPING</span>
              <span>${shippingFee.toFixed(2)}</span>
            </div>
            <div className="px-6 py-3 border-t font-bold text-lg flex justify-between">
              <span>ESTIMATED TOTAL</span>
              <span className="text-pink-600">${total.toFixed(2)}</span>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}