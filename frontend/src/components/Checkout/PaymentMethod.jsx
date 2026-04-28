// src/components/Checkout/PaymentMethod.jsx
import React, { useState, useEffect } from "react";
// import { toast } from "react-hot-toast";

const PaymentMethod = ({ onNext, onBack, customerInfo }) => {
  const [selectedMethod, setSelectedMethod] = useState("VNPAY");
  const [loading, setLoading] = useState(false);
  const [cartItems, setCartItems] = useState([]);
  const [totalAmount, setTotalAmount] = useState(0);

  useEffect(() => {
    const storedCart = localStorage.getItem("cart");
    if (storedCart) {
      try {
        const items = JSON.parse(storedCart);
        setCartItems(items);
        const total = items.reduce((sum, item) => sum + (item.price || 0) * (item.quantity || 0), 0);
        setTotalAmount(total);
      } catch (error) {
        // toast.error("Không thể tải giỏ hàng");
      }
    }
  }, []);

  const mapCartToOrderItems = () => cartItems.map((item) => ({
    productOptionId: item.productOptionId,
    quantity: item.quantity,
  }));

  const handlePayment = async () => {
    if (cartItems.length === 0) {
      // toast.error("Giỏ hàng trống!");
      return;
    }
    setLoading(true);

    const orderRequest = {
      userId: customerInfo.userId || null,
      customerName: customerInfo.name || "Khách lẻ",
      customerPhone: customerInfo.phone || "",
      customerEmail: customerInfo.email || "",
      shippingAddress: customerInfo.address || "",
      notes: customerInfo.notes || "",
      items: mapCartToOrderItems(),
      paymentMethod: selectedMethod,
    };

    try {
      const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8080/api/v1";
      const response = await fetch(`${API_URL}/payment/orders`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(orderRequest),
      });
      const result = await response.json();
      
      if (result.success) {
        // Check if requires redirect (VNPay payment)
        if (result.requiresRedirect && result.data?.payUrl) {
          localStorage.setItem("pendingOrderId", result.data.orderId);
          window.location.href = result.data.payUrl;
        } else {
          // Traditional order completed, move to next step (confirmation/success page)
          localStorage.setItem("completedOrderId", result.data.id);
          localStorage.removeItem("cart"); // Clear cart after successful order
          onNext(); // Navigate to confirmation page
        }
      } else {
        // toast.error(result.message || "Không thể tạo đơn hàng");
        console.error("Order creation failed:", result.message);
      }
    } catch (error) {
      // toast.error("Lỗi kết nối!");
      console.error("Payment error:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      <h3 className="text-xl font-semibold mb-6">Phương thức thanh toán</h3>
      <div className="space-y-3 mb-6">
        {["CASH", "CREDIT_CARD", "VNPAY", "ZALOPAY"].map((method) => (
          <label key={method} className={`flex items-center p-4 border rounded-lg cursor-pointer transition-all ${selectedMethod === method ? "border-pink-500 bg-pink-50" : "border-gray-300 hover:bg-gray-50"}`}>
            <input type="radio" name="payment" value={method} checked={selectedMethod === method} onChange={(e) => setSelectedMethod(e.target.value)} className="mr-3 text-pink-600" />
            <span>{method === "CASH" ? "Tiền mặt" : method === "CREDIT_CARD" ? "Thẻ tín dụng" : method === "VNPAY" ? "VNPay" : "ZaloPay"}</span>
          </label>
        ))}
      </div>
      <div className="bg-gray-50 p-4 rounded-lg mb-6">
        <h4 className="font-medium mb-2">Tóm tắt ({cartItems.length} sản phẩm)</h4>
        <div className="text-sm space-y-1">
          {cartItems.map((item, idx) => (
            <div key={idx} className="flex justify-between">
              <span>{item.name} x{item.quantity}</span>
              <span>{((item.price || 0) * item.quantity).toLocaleString("vi-VN")} VND</span>
            </div>
          ))}
        </div>
        <div className="border-t mt-3 pt-3 flex justify-between font-semibold">
          <span>Tổng:</span>
          <span className="text-pink-600">{totalAmount.toLocaleString("vi-VN")} VND</span>
        </div>
      </div>
      <div className="flex gap-3">
        <button onClick={onBack} className="flex-1 border py-3 rounded-lg text-gray-700">← Quay lại</button>
        <button onClick={handlePayment} disabled={loading || cartItems.length === 0} className={`flex-1 py-3 rounded-lg text-white ${loading ? "bg-gray-400" : "bg-pink-500"}`}>
          {loading ? "Đang xử lý..." : "Thanh toán"}
        </button>
      </div>
    </div>
  );
};

export default PaymentMethod;