import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { registerCustomer } from "../../../api/authService";
import backGround from "../../../assets/images/bg_cata.png";
import Toast from "../../Toast/Toast";

const SignUpForm = () => {
  const [form, setForm] = useState({
    name: "",
    username: "",
    email: "",
    password: "",
    agree: false,
  });
  const [errors, setErrors] = useState({
    email: "",
    password: "",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [toast, setToast] = useState({ message: "", type: "success", isVisible: false });

  const navigate = useNavigate();

  // Function to show toast notification
  const showToast = (message, type = "success") => {
    setToast({ message, type, isVisible: true });
  };

  const hideToast = () => {
    setToast(prev => ({ ...prev, isVisible: false }));
  };

  // Email validation function
  const validateEmail = (email) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email) return "Email không được để trống!";
    if (!emailRegex.test(email)) return "Email không hợp lệ!";
    return "";
  };

  // Password validation function
  const validatePassword = (password) => {
    const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)[A-Za-z\d]{8,}$/;
    if (!password) return "Mật khẩu không được để trống!";
    if (!passwordRegex.test(password)) {
      return "Mật khẩu phải có ít nhất 8 ký tự, bao gồm chữ hoa, chữ thường và số!";
    }
    return "";
};

  // Handle input changes and validate
  const handleChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));

    // Validate email or password when they change
    if (field === "email") {
      setErrors((prev) => ({ ...prev, email: validateEmail(value) }));
    } else if (field === "password") {
      setErrors((prev) => ({ ...prev, password: validatePassword(value) }));
    }
  };


  const handleSubmit = async (e) => {
    e.preventDefault();

    // Validate email and password before submission
    const emailError = validateEmail(form.email);
    const passwordError = validatePassword(form.password);

    setErrors({ email: emailError, password: passwordError });

    // Check for errors or agreement
    if (emailError || passwordError) {
      showToast("Vui lòng kiểm tra lại email và mật khẩu!", "error");
      return;
    }

    if (!form.agree) {
      showToast("Bạn phải đồng ý với điều khoản!", "error");
      return;
    }

    try {
      await registerCustomer({
        firstName: form.name,
        username: form.username,
        email: form.email,
        password: form.password,
      });
      // Lưu thông báo vào localStorage để hiển thị trên trang signin
      localStorage.setItem("authToastMessage", "Đăng ký thành công!");
      localStorage.setItem("authToastType", "success");
      navigate("/signin");
    } catch (error) {
      const errorMessage = error?.response?.data?.message || "Đăng ký thất bại!";
      showToast(errorMessage, "error");
    }
  };

  return (
    <div className="min-h-screen flex">
      {/* Left Side: Banner */}
      <div className="w-3/5 bg-pink-100 flex flex-col justify-center items-center">
      <div className="justify-center items-center flex flex-col" style={{ marginTop: '200px' }}>
        <h1 className="text-6xl font-bold mb-8">
          <span className="text-pink-400">DES</span> Beauty
        </h1>
        <img
          src={backGround}
          alt="Banner"
          className="w-full rounded-lg shadow-lg"
        />
        </div>
      </div>

      {/* Right Side: Form */}
      <div className="w-2/5 flex items-center justify-center bg-gray-100">
        <form
          className="bg-white p-10 rounded-lg shadow-md w-full flex flex-col justify-center gap-5"
          onSubmit={handleSubmit}
          style={{ minHeight: "100%" }}
        >
          <h2 className="text-4xl font-bold mb-8">Sign Up</h2>
          <div className="mb-4">
            <input
              type="text"
              placeholder="Your name"
              value={form.name}
              onChange={(e) => handleChange("name", e.target.value)}
              className="w-full border-b border-gray-300 py-2 px-1 outline-none bg-transparent"
              required
            />
          </div>
          <div className="mb-4">
            <input
              type="text"
              placeholder="Username"
              value={form.username}
              onChange={(e) => handleChange("username", e.target.value)}
              className="w-full border-b border-gray-300 py-2 px-1 outline-none bg-transparent"
              required
            />
          </div>
          <div className="mb-4">
            <input
              type="email"
              placeholder="Email address"
              value={form.email}
              onChange={(e) => handleChange("email", e.target.value)}
              className={`w-full border-b border-gray-300 py-2 px-1 outline-none bg-transparent ${
                errors.email ? "border-red-500" : ""
              }`}
              required
            />
            {errors.email && (
              <p className="text-red-500 text-sm mt-1">{errors.email}</p>
            )}
          </div>
          <div className="mb-4 relative">
            <input
              type={showPassword ? "text" : "password"}
              placeholder="Password"
              value={form.password}
              onChange={(e) => handleChange("password", e.target.value)}
              className={`w-full border-b border-gray-300 py-2 px-1 outline-none bg-transparent ${
                errors.password ? "border-red-500" : ""
              }`}
              required
            />
            <span
              className="absolute right-2 top-2 cursor-pointer"
              onClick={() => setShowPassword((v) => !v)}
            >
              {showPassword ? "🙈" : "👁️"}
            </span>
            {errors.password && (
              <p className="text-red-500 text-sm mt-1">{errors.password}</p>
            )}
          </div>
          <div className="mb-6 flex items-center">
            <input
              type="checkbox"
              id="policy"
              className="mr-2"
              checked={form.agree}
              onChange={(e) => handleChange("agree", e.target.checked)}
              required
            />
            <label htmlFor="policy" className="text-sm">
              I agree with <span className="font-semibold">Privacy Policy</span> and{" "}
              <span className="font-semibold">Terms of Use</span>
            </label>
          </div>
          <button
            type="submit"
            className="w-full bg-black text-white py-3 rounded-lg font-semibold text-lg hover:bg-pink-400 transition"
          >
            Sign Up
          </button>
          <p className="text-center text-sm text-gray-500 mt-4">
            Already have an account?{" "}
            <span
              className="text-pink-400 font-semibold cursor-pointer"
              onClick={() => navigate("/signin")}
            >
              Sign In
            </span>
          </p>
        </form>
      </div>

      {/* Toast Notification */}
      {toast.isVisible && (
        <Toast
          message={toast.message}
          type={toast.type}
          isVisible={toast.isVisible}
          onClose={hideToast}
        />
      )}
    </div>
  );
};

export default SignUpForm;