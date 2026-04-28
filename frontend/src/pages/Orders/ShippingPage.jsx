// *********************** DEPRECATED FILE - CHECKOUT LOGIC MOVED FINAL CHECKOUT ***********************

// src/pages/Orders/ShippingPage.jsx
import React, { useState, useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import CheckoutHeader from "../../components/Checkout/CheckoutHeader";
import CheckoutCart from "../../components/Checkout/CheckoutCart";
import { validateEmail } from "../../utils/validate";
import Breadcrumb from "../../components/Checkout/Breadcrumb";

export default function ShippingPage() {
  const navigate = useNavigate();
  const [emailError, setEmailError] = useState("");
  const [shippingMethod, setShippingMethod] = useState("fast");
  const [cartItems, setCartItems] = useState([]);
  const [address, setAddress] = useState("");

  // Thông tin contact
  const [contact, setContact] = useState("user@gmail.com");
  const [isEditingContact, setIsEditingContact] = useState(false);

  // Lấy dữ liệu từ localStorage khi vào trang
  useEffect(() => {
    const savedData = localStorage.getItem("checkoutData");
    if (savedData) {
      const parsed = JSON.parse(savedData);
      setCartItems(parsed.cartItems || []);
      if (parsed.formData?.email) {
        setContact(parsed.formData.email);
      }
      if (parsed.formData) {
        const { address, ward, city, country } = parsed.formData;
        const fullAddress = [address, ward, city, country]
          .filter(Boolean)
          .join(", ");
        setAddress(fullAddress);
      }
    } else {
      navigate("/checkout");
    }
  }, [navigate]);

  // Tính phí ship theo phương thức
  const shippingFee = useMemo(() => {
    return shippingMethod === "fast" ? 5.0 : 2.0;
  }, [shippingMethod]);

  // Tính subtotal
  const subtotal = useMemo(() => {
    return cartItems.reduce((sum, i) => sum + i.price * i.quantity, 0);
  }, [cartItems]);

  // Tổng cộng (subtotal + ship)
  const total = subtotal + shippingFee;

  // Hàm tăng/giảm/xoá item
  const increaseQty = (id) =>
    setCartItems((prev) =>
      prev.map((i) => (i.id === id ? { ...i, quantity: i.quantity + 1 } : i))
    );

  const decreaseQty = (id) =>
    setCartItems((prev) =>
      prev
        .map((i) =>
          i.id === id ? { ...i, quantity: Math.max(1, i.quantity - 1) } : i
        )
        .filter((i) => i.quantity > 0)
    );

  const removeItem = (id) =>
    setCartItems((prev) => prev.filter((i) => i.id !== id));

  // Lưu contact khi bấm Save
const handleSaveContact = () => {
  const error = validateEmail(contact);
  if (error) {
    setEmailError("Invalid email address");
    setIsEditingContact(true);
    return;
  }
  setEmailError("");
  setIsEditingContact(false);

  const savedData = JSON.parse(localStorage.getItem("checkoutData")) || {};
  localStorage.setItem(
    "checkoutData",
    JSON.stringify({
      ...savedData,
      formData: { ...(savedData.formData || {}), email: contact },
    })
  );
};


  // Khi bấm tiếp tục sang bước thanh toán
const handleContinue = () => {
  const error = validateEmail(contact);
  if (error) {
    setEmailError("Invalid email address");
    setIsEditingContact(true);
    return; // Không tiếp tục nếu email không hợp lệ
  }

  const savedData = JSON.parse(localStorage.getItem("checkoutData")) || {};
  localStorage.setItem(
    "checkoutData",
    JSON.stringify({
      ...savedData,
      cartItems,
      shippingMethod,
      shippingFee,
      total,
      formData: { ...(savedData.formData || {}), email: contact },
    })
  );
  navigate("/payment");
};


  return (
    <div className="min-h-screen bg-pink-50">
      <CheckoutHeader />
      {/* Breadcrumb */}
      <Breadcrumb />

      {/* main */}
      <main className="flex justify-center px-4">
        <div className="max-w-7xl w-full grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* LEFT SIDE (2/3 width) */}
          <div className="lg:col-span-2 bg-white rounded-2xl p-8 shadow-sm">
            {/* Contact Info */}
            <div className="border-b pb-3 mb-6 text-sm text-gray-600">
              {/* CONTACT */}
              <div className="flex justify-between mb-2">
                <div className="flex-1">
                  <strong>Contact:</strong>{" "}
                  {isEditingContact ? (
                    <div className="flex flex-col w-2/3 ml-2">
                      <input
                        type="text"
                        value={contact}
                        onChange={(e) => setContact(e.target.value)}
                        className={`border-b focus:outline-none ${
                          emailError
                            ? "border-red-400 focus:border-red-400"
                            : "border-gray-300 focus:border-pink-400"
                        }`}
                      />
                      {emailError && (
                        <p className="text-red-500 text-sm">{emailError}</p>
                      )}
                    </div>
                  ) : (
                    <span>{contact}</span>
                  )}
                </div>
                {isEditingContact ? (
                  <button
                    onClick={handleSaveContact}
                    className="text-pink-500 hover:underline"
                  >
                    Save
                  </button>
                ) : (
                  <button
                    onClick={() => setIsEditingContact(true)}
                    className="text-pink-500 hover:underline"
                  >
                    Change
                  </button>
                )}
              </div>

              {/* ADDRESS */}
              <div className="flex justify-between">
                <span>
                  <strong>Ship to:</strong> {address || "Chưa có địa chỉ"}
                </span>
                <button
                  onClick={() => navigate("/checkout")}
                  className="text-pink-500 hover:underline"
                >
                  Change
                </button>
              </div>
            </div>

            {/* Shipping Method */}
            <div className="mb-8">
              <h2 className="font-semibold mb-4 text-lg">Shipping Method</h2>
              <div className="space-y-3">
                <label className="flex justify-between items-center border rounded-xl p-4 hover:border-pink-300 cursor-pointer transition">
                  <div className="flex items-center gap-3">
                    <input
                      type="radio"
                      name="shippingMethod"
                      value="fast"
                      checked={shippingMethod === "fast"}
                      onChange={() => setShippingMethod("fast")}
                      className="accent-pink-500 w-4 h-4"
                    />
                    <div>
                      <p className="font-medium text-gray-800">Fast delivery</p>
                      <p className="text-sm text-gray-500">
                        Can be delivered today
                      </p>
                    </div>
                  </div>
                  <span className="font-medium">$5.00</span>
                </label>

                <label className="flex justify-between items-center border rounded-xl p-4 hover:border-pink-300 cursor-pointer transition">
                  <div className="flex items-center gap-3">
                    <input
                      type="radio"
                      name="shippingMethod"
                      value="standard"
                      checked={shippingMethod === "standard"}
                      onChange={() => setShippingMethod("standard")}
                      className="accent-pink-500 w-4 h-4"
                    />
                    <div>
                      <p className="font-medium text-gray-800">
                        Standard delivery
                      </p>
                      <p className="text-sm text-gray-500">
                        Will be delivered within one day
                      </p>
                    </div>
                  </div>
                  <span className="font-medium">$2.00</span>
                </label>
              </div>
            </div>

            {/* Buttons */}
            <div className="flex justify-between items-center mt-8">
              <button
                onClick={() => navigate("/checkout")}
                className="text-gray-500 text-sm hover:text-pink-400"
              >
                ← Return To Information
              </button>
              <button
                onClick={handleContinue}
                className="bg-pink-400 text-white px-8 py-3 rounded-md hover:bg-pink-500 transition"
              >
                Continue To Payment
              </button>
            </div>
          </div>

          {/* RIGHT SIDE (1/3 width) */}
          <div className="bg-white rounded-2xl shadow-sm h-fit self-start">
            <CheckoutCart
              cartItems={cartItems}
              onIncrease={increaseQty}
              onDecrease={decreaseQty}
              onRemove={removeItem}
            />

            {/* Shipping fee */}
            <div className="flex justify-between items-center px-6 py-2 text-gray-700">
              <span>Shipping Fee</span>
              <span className="font-semibold">${shippingFee.toFixed(2)}</span>
            </div>

            {/* Total */}
            <div className="flex justify-between items-center px-6 py-3 text-gray-800">
              <span className="font-semibold">TOTAL</span>
              <span className="font-bold text-lg">${total.toFixed(2)}</span>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
