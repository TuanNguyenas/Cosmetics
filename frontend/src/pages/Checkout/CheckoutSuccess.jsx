// src/pages/Checkout/CheckoutSuccess.jsx
import React, { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
// import { toast } from "react-hot-toast";

export default function CheckoutSuccess() {
  const location = useLocation();
  const [status, setStatus] = useState("checking");
  const orderId = localStorage.getItem("pendingOrderId");

  useEffect(() => {
    const checkPayment = async () => {
      if (!orderId) {
        setStatus("error");
        // toast.error("Không tìm thấy đơn hàng");
        return;
      }

      try {
        const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8080/api";
        const res = await fetch(`${API_URL}/payment/orders/${orderId}`);
        const data = await res.json();

        if (data.success && data.data?.status === "PAID") {
          setStatus("success");
          // toast.success("Thanh toán thành công!");
          localStorage.removeItem("pendingOrderId");
          localStorage.removeItem("pendingOrderNumber");
        } else {
          setStatus("failed");
          // toast.error("Thanh toán thất bại");
        }
      } catch (err) {
        setStatus("error");
        // toast.error("Lỗi kiểm tra");
      }
    };

    checkPayment();
  }, [orderId]);

  return (
    <div className="min-h-screen bg-pink-50 flex items-center justify-center px-4">
      <div className="bg-white p-8 rounded-2xl shadow-lg text-center max-w-md w-full">
        {status === "checking" && <p>Đang kiểm tra thanh toán...</p>}
        {status === "success" && (
          <>
            <h1 className="text-2xl font-bold text-green-600 mb-4">Thành công!</h1>
            <p>Cảm ơn bạn đã mua sắm tại Des Beauty</p>
            <p className="mt-2">Mã đơn: <strong>#{localStorage.getItem("pendingOrderNumber")}</strong></p>
          </>
        )}
        {status === "failed" && <p className="text-red-600">Thanh toán thất bại</p>}
        {status === "error" && <p className="text-red-600">Lỗi hệ thống</p>}
        <a href="/" className="mt-6 inline-block bg-pink-500 text-white px-6 py-3 rounded-md">Về trang chủ</a>
      </div>
    </div>
  );
}