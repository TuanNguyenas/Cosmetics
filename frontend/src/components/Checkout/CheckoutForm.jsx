// src/components/Checkout/CheckoutForm.jsx
import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { validateEmail, validatePhone, validatePostalCode } from "../../utils/validate";

export default function CheckoutForm({ onSubmit }) {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    email: "",
    deliveryMethod: "ship",
    firstName: "",
    lastName: "",
    country: "Viet Nam",
    address: "",
    city: "",
    postalCode: "",
    phone: "",
  });

  const [errors, setErrors] = useState({});

  // Load data from localStorage
  useEffect(() => {
    const saved = localStorage.getItem("checkoutData");
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (parsed.formData) {
          setFormData((prev) => ({ ...prev, ...parsed.formData }));
        }
      } catch (e) {}
    }
  }, []);

  const validateForm = () => {
    const newErrors = {};

    // Email
    const emailError = validateEmail(formData.email);
    if (emailError) newErrors.email = emailError;

    if (formData.deliveryMethod === "ship") {
      // Phone
      const phoneError = validatePhone(formData.phone);
      if (phoneError) newErrors.phone = phoneError;

      // Postal code
      if (!formData.postalCode.trim()) {
        newErrors.postalCode = "Vui lòng nhập mã bưu chính";
      } else {
        const postalError = validatePostalCode(formData.postalCode);
        if (postalError) newErrors.postalCode = postalError;
      }

      // Name & address
      if (!formData.firstName.trim()) newErrors.firstName = "Vui lòng nhập họ";
      if (!formData.lastName.trim()) newErrors.lastName = "Vui lòng nhập tên";
      if (!formData.address.trim()) newErrors.address = "Vui lòng nhập địa chỉ";
      if (!formData.city.trim()) newErrors.city = "Vui lòng nhập thành phố";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    const shippingAddress = `${formData.address}, ${formData.city}, ${formData.country}`;
    const checkoutData = {
      contactEmail: formData.email,
      shippingAddress,
      formData: formData,
      cartItems: JSON.parse(localStorage.getItem("checkoutData") || "{}").cartItems || [],
    };
    localStorage.setItem("checkoutData", JSON.stringify(checkoutData));

    if (onSubmit) onSubmit(formData);
    navigate("/final_checkout?view=shipping");
  };

  return (
    <div className="flex-1 bg-white rounded-2xl p-8 shadow-sm">
      <h2 className="font-semibold mb-4">Contact Information</h2>
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Email */}
        <div>
          <label className="block mb-1 font-medium">Email</label>
          <input
            type="email"
            name="email"
            value={formData.email}
            onChange={handleChange}
            placeholder="Email"
            className="w-full border border-gray-300 rounded-md p-2"
          />
          {errors.email && <p className="text-red-500 text-sm">{errors.email}</p>}
        </div>

        {/* Delivery */}
        <div>
          <label className="block mb-1 font-medium">Delivery Method</label>
          <div className="flex gap-4">
            <label className="flex items-center gap-2">
              <input
                type="radio"
                name="deliveryMethod"
                value="ship"
                checked={formData.deliveryMethod === "ship"}
                onChange={handleChange}
              />
              Ship
            </label>
            <label className="flex items-center gap-2">
              <input
                type="radio"
                name="deliveryMethod"
                value="pickup"
                checked={formData.deliveryMethod === "pickup"}
                onChange={handleChange}
              />
              Pick Up
            </label>
          </div>
        </div>

        {/* Address */}
        {formData.deliveryMethod === "ship" && (
          <div>
            <h2 className="font-semibold mb-2">Shipping Address</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-3">
              <div>
                <label className="block mb-1 font-medium">First Name</label>
                <input
                  type="text"
                  name="firstName"
                  value={formData.firstName}
                  onChange={handleChange}
                  placeholder="First Name"
                  className="border border-gray-300 rounded-md p-2 w-full"
                />
                {errors.firstName && <p className="text-red-500 text-sm">{errors.firstName}</p>}
              </div>
              <div>
                <label className="block mb-1 font-medium">Last Name</label>
                <input
                  type="text"
                  name="lastName"
                  value={formData.lastName}
                  onChange={handleChange}
                  placeholder="Last Name"
                  className="border border-gray-300 rounded-md p-2 w-full"
                />
                {errors.lastName && <p className="text-red-500 text-sm">{errors.lastName}</p>}
              </div>
            </div>

            <div className="mb-3">
              <label className="block mb-1 font-medium">Country</label>
              <input
                type="text"
                name="country"
                value={formData.country}
                readOnly
                className="w-full border border-gray-300 rounded-md p-2 bg-gray-50"
              />
            </div>

            <div className="mb-3">
              <label className="block mb-1 font-medium">Address</label>
              <input
                type="text"
                name="address"
                value={formData.address}
                onChange={handleChange}
                placeholder="Address"
                className="w-full border border-gray-300 rounded-md p-2"
              />
              {errors.address && <p className="text-red-500 text-sm">{errors.address}</p>}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-3">
              <div>
                <label className="block mb-1 font-medium">City</label>
                <input
                  type="text"
                  name="city"
                  value={formData.city}
                  onChange={handleChange}
                  placeholder="City"
                  className="border border-gray-300 rounded-md p-2 w-full"
                />
                {errors.city && <p className="text-red-500 text-sm">{errors.city}</p>}
              </div>
              <div>
                <label className="block mb-1 font-medium">Postal Code</label>
                <input
                  type="text"
                  name="postalCode"
                  value={formData.postalCode}
                  onChange={handleChange}
                  placeholder="Postal Code"
                  className="border border-gray-300 rounded-md p-2 w-full"
                />
                {errors.postalCode && <p className="text-red-500 text-sm">{errors.postalCode}</p>}
              </div>
            </div>

            <div>
              <label className="block mb-1 font-medium">Phone Number</label>
              <input
                type="tel"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                placeholder="Phone Number"
                className="w-full border border-gray-300 rounded-md p-2"
              />
              {errors.phone && <p className="text-red-500 text-sm">{errors.phone}</p>}
            </div>
          </div>
        )}

        <button
          type="submit"
          className="w-full bg-pink-400 text-white py-3 rounded-md hover:bg-pink-500 transition"
        >
          Continue To Shipping
        </button>
      </form>
    </div>
  );
}
