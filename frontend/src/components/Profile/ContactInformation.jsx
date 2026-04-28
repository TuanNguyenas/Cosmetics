import React, { useState, useEffect } from "react";
import { getInformation, updateInformation } from "../../api/authService";
import { validateEmail, validatePhone, validatePostalCode } from "../../utils/validate.js";

export default function ContactInformation() {
  const [email, setEmail] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [phone, setPhone] = useState("");
  const [country, setCountry] = useState("");
  const [address, setAddress] = useState("");
  const [city, setCity] = useState("");
  const [postalCode, setPostalCode] = useState("");
  
  const [loading, setLoading] = useState(false);
  const [loadingData, setLoadingData] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  
  // Validation errors cho từng field
  const [fieldErrors, setFieldErrors] = useState({
    email: "",
    phone: "",
    postalCode: ""
  });

  const userId = localStorage.getItem('userId') || sessionStorage.getItem('userId');

  useEffect(() => {
    if (userId) {
      loadUserData();
    } else {
      setError("Không tìm thấy thông tin user. Vui lòng đăng nhập lại");
      setLoadingData(false);
    }
  }, [userId]);

  const loadUserData = async () => {
    try {
      setLoadingData(true);
      setError("");
      
      const userData = await getInformation(userId);
      
      console.log("✅ User data loaded:", userData);
      
      setEmail(userData.email || "");
      setFirstName(userData.firstName || "");
      setLastName(userData.lastName || "");
      setPhone(userData.phone || "");
      setCountry(userData.country || "");
      setAddress(userData.address || "");
      setCity(userData.city || "");
      setPostalCode(userData.postalCode || "");
      
    } catch (err) {
      console.error("❌ Error loading user info:", err);
      
      if (err.response?.status === 401) {
        setError("Phiên đăng nhập hết hạn. Vui lòng đăng nhập lại");
        setTimeout(() => {
          localStorage.clear();
          sessionStorage.clear();
          window.location.href = "/signin";
        }, 2000);
      } else if (err.response?.status === 400) {
        setError(err.response?.data?.message || "Yêu cầu không hợp lệ");
      } else if (err.response?.status === 404) {
        setError("Không tìm thấy thông tin người dùng");
      } else {
        setError(err.response?.data?.message || "Không thể tải thông tin người dùng");
      }
    } finally {
      setLoadingData(false);
    }
  };

  // Validate từng field khi user nhập
  const handleEmailBlur = () => {
    if (email && email.trim()) {
      const emailError = validateEmail(email.trim());
      setFieldErrors(prev => ({ ...prev, email: emailError || "" }));
    } else {
      setFieldErrors(prev => ({ ...prev, email: "" }));
    }
  };

  const handlePhoneBlur = () => {
    if (phone && phone.trim()) {
      const phoneError = validatePhone(phone.trim());
      setFieldErrors(prev => ({ ...prev, phone: phoneError || "" }));
    } else {
      setFieldErrors(prev => ({ ...prev, phone: "" }));
    }
  };

  const handlePostalCodeBlur = () => {
    if (postalCode && postalCode.trim()) {
      const postalError = validatePostalCode(postalCode.trim());
      setFieldErrors(prev => ({ ...prev, postalCode: postalError || "" }));
    } else {
      setFieldErrors(prev => ({ ...prev, postalCode: "" }));
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    // Reset field errors
    setFieldErrors({ email: "", phone: "", postalCode: "" });

    // Validation email (bắt buộc)
    if (!email || !email.trim()) {
      setError("❌ Email không được để trống");
      return;
    }

    const emailError = validateEmail(email.trim());
    if (emailError) {
      setFieldErrors(prev => ({ ...prev, email: emailError }));
      setError("❌ Vui lòng kiểm tra lại thông tin email");
      return;
    }

    // Validation phone (nếu có nhập)
    if (phone && phone.trim()) {
      const phoneError = validatePhone(phone.trim());
      if (phoneError) {
        setFieldErrors(prev => ({ ...prev, phone: phoneError }));
        setError("❌ Vui lòng kiểm tra lại số điện thoại");
        return;
      }
    }

    // Validation postal code (nếu có nhập)
    if (postalCode && postalCode.trim()) {
      const postalError = validatePostalCode(postalCode.trim());
      if (postalError) {
        setFieldErrors(prev => ({ ...prev, postalCode: postalError }));
        setError("❌ Vui lòng kiểm tra lại mã bưu chính");
        return;
      }
    }

    if (!userId) {
      setError("❌ Không tìm thấy thông tin user. Vui lòng đăng nhập lại");
      return;
    }

    try {
      setLoading(true);
      
      // Chuẩn bị dữ liệu - chỉ gửi các trường có giá trị
      const updateData = {};
      
      if (email && email.trim()) updateData.email = email.trim();
      if (firstName && firstName.trim()) updateData.firstName = firstName.trim();
      if (lastName && lastName.trim()) updateData.lastName = lastName.trim();
      if (phone && phone.trim()) updateData.phone = phone.trim();
      if (country && country.trim()) updateData.country = country.trim();
      if (address && address.trim()) updateData.address = address.trim();
      if (city && city.trim()) updateData.city = city.trim();
      if (postalCode && postalCode.trim()) updateData.postalCode = postalCode.trim();

      console.log("🔄 Updating with data:", updateData);
      
      const updatedUser = await updateInformation(userId, updateData);
      
      console.log("✅ Update successful:", updatedUser);

      // Cập nhật lại form với dữ liệu từ server
      setEmail(updatedUser.email || "");
      setFirstName(updatedUser.firstName || "");
      setLastName(updatedUser.lastName || "");
      setPhone(updatedUser.phone || "");
      setCountry(updatedUser.country || "");
      setAddress(updatedUser.address || "");
      setCity(updatedUser.city || "");
      setPostalCode(updatedUser.postalCode || "");

      setSuccess("✅ Cập nhật thông tin thành công!");
      
      setTimeout(() => setSuccess(""), 3000);
      
    } catch (err) {
      console.error("❌ Error updating user:", err);
      
      if (err.response?.status === 400) {
        const errorMsg = err.response?.data?.message || "Dữ liệu không hợp lệ";
        setError(`❌ ${errorMsg}`);
      } else if (err.response?.status === 401) {
        setError("⚠️ Phiên đăng nhập hết hạn. Vui lòng đăng nhập lại");
        setTimeout(() => {
          localStorage.clear();
          sessionStorage.clear();
          window.location.href = "/signin";
        }, 2000);
      } else if (err.response?.status === 404) {
        setError("❌ Không tìm thấy người dùng");
      } else {
        setError(err.response?.data?.message || "❌ Có lỗi xảy ra. Vui lòng thử lại");
      }
    } finally {
      setLoading(false);
    }
  };

  if (loadingData) {
    return (
      <div className="bg-white rounded-md shadow-sm p-5 w-full max-w-2xl mx-auto">
        <div className="flex items-center justify-center py-12">
          <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-pink-200"></div>
          <span className="ml-3 text-gray-600">Đang tải thông tin...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-md shadow-sm p-5 w-full max-w-2xl mx-auto">
      <h1 className="text-gray-900 font-semibold mb-4 text-xl">Contact Information</h1>
      
      {/* Thông báo lỗi chung */}
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded mb-4 flex items-center">
          <svg className="w-5 h-5 mr-2 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd"/>
          </svg>
          <span>{error}</span>
        </div>
      )}
      
      {/* Thông báo thành công */}
      {success && (
        <div className="bg-green-50 border border-green-200 text-green-600 px-4 py-3 rounded mb-4 flex items-center">
          <svg className="w-5 h-5 mr-2 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd"/>
          </svg>
          <span>{success}</span>
        </div>
      )}

      <form onSubmit={handleSave} className="space-y-4">
        {/* Email */}
        <div>
          <label className="block text-gray-700 text-sm font-medium mb-1">
            Email <span className="text-red-500">*</span>
          </label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            onBlur={handleEmailBlur}
            className={`w-full border rounded px-3 py-2 focus:outline-none focus:ring-2 transition-all ${
              fieldErrors.email 
                ? 'border-red-300 focus:ring-red-200' 
                : 'border-gray-300 focus:ring-pink-200'
            }`}
            required
            disabled={loading}
            placeholder="your.email@example.com"
          />
          {fieldErrors.email && (
            <p className="text-red-500 text-xs mt-1">{fieldErrors.email}</p>
          )}
        </div>
        
        {/* First Name & Last Name */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-gray-700 text-sm font-medium mb-1">First Name</label>
            <input
              type="text"
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
              className="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-pink-200 transition-all"
              disabled={loading}
              placeholder="John"
            />
          </div>
          <div>
            <label className="block text-gray-700 text-sm font-medium mb-1">Last Name</label>
            <input
              type="text"
              value={lastName}
              onChange={(e) => setLastName(e.target.value)}
              className="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-pink-200 transition-all"
              disabled={loading}
              placeholder="Doe"
            />
          </div>
        </div>

        {/* Phone Number */}
        <div>
          <label className="block text-gray-700 text-sm font-medium mb-1">
            Phone Number
            <span className="text-gray-400 text-xs ml-1">(10 số, bắt đầu bằng 0)</span>
          </label>
          <input
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            onBlur={handlePhoneBlur}
            className={`w-full border rounded px-3 py-2 focus:outline-none focus:ring-2 transition-all ${
              fieldErrors.phone 
                ? 'border-red-300 focus:ring-red-200' 
                : 'border-gray-300 focus:ring-pink-200'
            }`}
            placeholder="0123456789"
            disabled={loading}
          />
          {fieldErrors.phone && (
            <p className="text-red-500 text-xs mt-1">{fieldErrors.phone}</p>
          )}
        </div>

        {/* Country */}
        <div>
          <label className="block text-gray-700 text-sm font-medium mb-1">Country</label>
          <input
            type="text"
            value={country}
            onChange={(e) => setCountry(e.target.value)}
            className="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-pink-200 transition-all"
            disabled={loading}
            placeholder="Vietnam"
          />
        </div>

        {/* Address */}
        <div>
          <label className="block text-gray-700 text-sm font-medium mb-1">Address</label>
          <input
            type="text"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            className="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-pink-200 transition-all"
            disabled={loading}
            placeholder="123 Main Street"
          />
        </div>

        {/* City & Postal Code */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-gray-700 text-sm font-medium mb-1">City</label>
            <input
              type="text"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              className="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-pink-200 transition-all"
              disabled={loading}
              placeholder="Ho Chi Minh"
            />
          </div>
          <div>
            <label className="block text-gray-700 text-sm font-medium mb-1">
              Postal Code
              <span className="text-gray-400 text-xs ml-1">(5-6 số)</span>
            </label>
            <input
              type="text"
              value={postalCode}
              onChange={(e) => setPostalCode(e.target.value)}
              onBlur={handlePostalCodeBlur}
              className={`w-full border rounded px-3 py-2 focus:outline-none focus:ring-2 transition-all ${
                fieldErrors.postalCode 
                  ? 'border-red-300 focus:ring-red-200' 
                  : 'border-gray-300 focus:ring-pink-200'
              }`}
              disabled={loading}
              placeholder="70000"
              maxLength="6"
            />
            {fieldErrors.postalCode && (
              <p className="text-red-500 text-xs mt-1">{fieldErrors.postalCode}</p>
            )}
          </div>
        </div>

        {/* Buttons */}
        <div className="flex gap-3 pt-4">
          <button
            type="submit"
            disabled={loading}
            className="bg-pink-200 text-white px-6 py-2.5 rounded-md hover:bg-pink-300 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 flex items-center justify-center font-medium shadow-sm hover:shadow-md"
          >
            {loading ? (
              <>
                <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Saving...
              </>
            ) : (
              <>
                <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
                Save Changes
              </>
            )}
          </button>

          <button
            type="button"
            onClick={loadUserData}
            disabled={loading || loadingData}
            className="bg-gray-200 text-gray-700 px-6 py-2.5 rounded-md hover:bg-gray-300 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 font-medium shadow-sm hover:shadow-md"
          >
            <svg className="w-4 h-4 inline mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
            Reset
          </button>
        </div>
      </form>
    </div>
  );
}