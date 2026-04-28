import { useState, useEffect } from "react";
import GoogleButton from "../../Button/Google";
import { useNavigate } from "react-router-dom";
import { login } from "../../../api/authService";
import { Eye, EyeOff } from "lucide-react";
import { setUserIdForCart } from "../../../api/cartService";
import Toast from "../../Toast/Toast";

const SignInForm = () => {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [toast, setToast] = useState({ message: "", type: "success", isVisible: false });
  const navigate = useNavigate();

  // Function to show toast notification
  const showToast = (message, type = "success") => {
    setToast({ message, type, isVisible: true });
  };

  const hideToast = () => {
    setToast(prev => ({ ...prev, isVisible: false }));
  };

  // Kiểm tra thông báo từ localStorage khi component mount (từ trang đăng ký)
  useEffect(() => {
    const toastMessage = localStorage.getItem("authToastMessage");
    const toastType = localStorage.getItem("authToastType");

    if (toastMessage) {
      setToast({ message: toastMessage, type: toastType || "success", isVisible: true });
      // Xóa thông báo khỏi localStorage sau khi đã lấy
      localStorage.removeItem("authToastMessage");
      localStorage.removeItem("authToastType");
    }
  }, []);

  const handleChange = (field, value) => {
    if (field === "username") setUsername(value);
    if (field === "password") setPassword(value);
  };

  // Helper to store or clear credentials based on rememberMe
  const storeCredentials = (res) => {
    // if (rememberMe) {
      localStorage.setItem("token", res.token);
      localStorage.setItem("role", res.role);
      localStorage.setItem("userId", res.id);
    // } else {
    //   sessionStorage.setItem("token", res.token);
    //   sessionStorage.setItem("role", res.role);
    //   sessionStorage.setItem("userId", res.id);
    //   // Remove from localStorage if present
    //   localStorage.removeItem("token");
    //   localStorage.removeItem("role");
    //   localStorage.removeItem("userId");
    // }
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      const res = await login(username, password);
      storeCredentials(res);
      setUserIdForCart(res.id, localStorage.getItem("cartToken"));
      // Lưu thông báo vào localStorage để hiển thị trên trang home
      localStorage.setItem("authToastMessage", "Đăng nhập thành công!");
      localStorage.setItem("authToastType", "success");
      navigate("/");
    } catch (error) {
      const errorMessage = error?.response?.data?.message || "Đăng nhập thất bại!";
      showToast(errorMessage, "error");
      console.error(error);
    }
  };

  return (
    <div className="relative">
      <div className="w-[420px] max-w-full rounded-[8px] p-8 bg-white flex flex-col gap-8 shadow-lg">
        <div>
          <h2 className="text-5xl font-bold text-[#000000] mb-1">Sign in</h2>
        </div>
        <form className="flex flex-col gap-6" onSubmit={handleLogin}>
          <div className="flex flex-col gap-2 p-3 p-3 bg-white border-0 border-b border-gray-300 rounded-none focus:outline-none focus:bg-[#fee2e3] focus:border-b-[#fee2e3] text-base padding-0">
            <input
              type="username"
              value={username}
              onChange={(e) => handleChange("username", e.target.value)}
              placeholder="Enter your username ..."
              required
            />
          </div>

          <div className="flex flex-col gap-2">
   
            <div className="relative p-3 bg-white border-0 border-b border-gray-300 rounded-none focus:outline-none focus:bg-[#fee2e3] focus:border-b-[#fee2e3] text-base padding-0">
              <input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => handleChange("password", e.target.value)}
                placeholder="Enter your password..."
                required
              />
              <span
                className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer text-gray-500 text-sm select-none"
                onClick={() => setShowPassword((prev) => !prev)}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </span>
            </div>
          </div>
          <div className="flex justify-between items-center w-full">
            {/* <div className="flex items-center">
              <input
                type="checkbox"
                id="rememberMe"
                checked={rememberMe}
                onChange={e => setRememberMe(e.target.checked)}
              />
              <label htmlFor="rememberMe" className="ml-2 text-sm text-black-400">
                Remember Me
              </label>
            </div> */}
            <div className="text-sm text-black-400 hover:underline cursor-pointer font-bold">
              Forgot Password ?
            </div>
          </div>
          <button
            type="submit"
            className="w-full bg-[#000000] text-white py-3 rounded-md text-lg font-semibold hover:bg-[#f5a3b7] transition cursor-pointer"
          >
            Sign in
          </button>
        </form>
        <div className="text-sm text-gray-400 mt-2">
          Don't have an account yet ?{" "}
          <span
            className="text-[#f5a3b7] font-semibold cursor-pointer hover:underline"
            onClick={() => navigate("/signup")}
          >
            Sign up
          </span>
        </div>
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

export default SignInForm;
