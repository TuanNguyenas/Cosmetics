import { FaShoppingCart } from "react-icons/fa";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useState, useEffect, useRef, useContext } from "react";
import SidebarCart from "../Sidebar/SidebarCart";
import { isAuthenticated } from "../../api/authService";
import { useCart } from "../../context/CartContext";
import { searchProducts } from "../../api/productService";

const Header = () => {
  const navigate = useNavigate();
  const location = useLocation(); // 👈 để đọc query trên URL
  const cartRef = useRef();
  const [showUserPopup, setShowUserPopup] = useState(false);
  const [showSearch, setShowSearch] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [noResults, setNoResults] = useState(false);
  const [showSidebarCart, setShowSidebarCart] = useState(false);
  const { getTotalQuantity, fetchCart } = useCart();


  // Cập nhật số lượng sản phẩm trong giỏ
  useEffect(() => {
    fetchCart();
  }, [fetchCart]);

  // Đóng popup khi click ra ngoài
  useEffect(() => {
    if (!showUserPopup) return;
    
    const handleClickOutside = (event) => {
      const userIconButton = event.target.closest('button[onClick]');
      const popupMenu = event.target.closest('.absolute.right-0.mt-2');
      
      // Nếu click vào button user icon thì toggle popup (đã xử lý trong handleUserClick)
      // Nếu click ra ngoài cả button và popup thì đóng popup
      if (!userIconButton && !popupMenu) {
        setShowUserPopup(false);
      }
    };
    
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [showUserPopup]);

  const handleGoToCart = () => {
    setShowSidebarCart(false);
    navigate("checkout");
  };

  const handleUserClick = () => {
    if (isAuthenticated()) {
      // Hiển thị popup menu thay vì navigate trực tiếp
      setShowUserPopup(!showUserPopup);
    } else {
      navigate("/signup");
    }
  };

  const handleProfileClick = () => {
    const role = localStorage.getItem("role");
    // Normalize role to uppercase for comparison
    const normalizedRole = role?.toUpperCase();
    
    // Kiểm tra nếu là admin thì navigate đến trang admin
    if (normalizedRole === "ADMIN") {
      navigate("/admin/dashboard");
    } else {
      // Nếu là user thì navigate đến trang profile
      navigate("/profile/detail");
    }
    setShowUserPopup(false);
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("role");
    localStorage.removeItem("userId");
    localStorage.removeItem("cartToken");
    setShowUserPopup(false);
    navigate("/signin");
  };

// Khi bấm Enter hoặc icon tìm kiếm
const handleSearch = async (e) => {
  e.preventDefault();
  const trimmed = searchTerm.trim().replace(/\s+/g, " ");
  if (!trimmed) {
    setSearchResults([]);
    setNoResults(false);
    return;
  }

  try {
    const data = await searchProducts(trimmed);
    const results = Array.isArray(data) ? data : data?.data || [];
    setSearchResults(results);
    setNoResults(results.length === 0);
  } catch (error) {
    console.error("Lỗi khi tìm kiếm sản phẩm:", error);
    setNoResults(true); // coi như lỗi = không có sản phẩm
  }
};

const handleCloseSearch = () => {
    setShowSearch(false);
    setSearchTerm("");
    setSearchResults([]);
  };
  
  return (
    <>
      <header className="bg-white shadow-md py-4">
        <div className="max-w-screen-xl mx-auto px-4 flex items-center justify-between">
          {/* Logo */}
          <Link to="/" className="text-pink-400 text-xl font-bold">
            DES <span style={{ color: "#000000" }}>Beauty</span>
          </Link>

          {/* Navigation Menu */}
          <nav className="flex items-center gap-6 text-gray-600 text-sm font-medium">
            <Link to="/" className="hover:text-pink-400 transition">Home</Link>
            <Link to="/products?type=bestsellers" className="hover:text-pink-400 transition">Bestsellers</Link>
            <Link to="/products" className="hover:text-pink-400 transition">Collection</Link>
            <Link to="/about" className="hover:text-pink-400 transition">About Us</Link>
            <Link to="/blog" className="hover:text-pink-400 transition">Blog</Link>
          </nav>

          {/* Search + Cart + User */}
          <div className="flex items-center gap-4">
            <button
              onClick={() => setShowSearch(true)}
              className="text-gray-600 hover:text-pink-400"
            >
              <svg
                className="w-5 h-5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M21 21l-4.35-4.35m0 0A7.5 7.5 0 1010.5 18a7.5 7.5 0 006.15-3.35z"
                />
              </svg>
            </button>
            <button className="text-gray-600 hover:text-pink-400 relative" onClick={() => setShowSidebarCart(true)}>
              <FaShoppingCart size={20} />
              {getTotalQuantity() > 0 && (
                <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs rounded-full w-4 h-4 flex items-center justify-center">
                  {getTotalQuantity() > 99 ? '99+' : getTotalQuantity()}
                </span>
              )}
            </button>

            {/* User Icon */}
            <div className="relative">
              <button
                className="text-gray-600 hover:text-pink-400"
                onClick={handleUserClick}
              >
                <svg
                  className="w-5 h-5"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M12 11c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 
                    1.79-4 4 1.79 4 4 4zm0 2c-2.67 
                    0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z"
                  />
                </svg>
              </button>

              {/* User Dropdown */}
              {showUserPopup && isAuthenticated() && (
                <div
                  className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg z-50 border border-gray-200"
                  style={{ minWidth: 180 }}
                  onClick={(e) => e.stopPropagation()}
                >
                  <button
                    className="w-full text-left px-4 py-2 text-gray-700 hover:bg-pink-50 text-sm transition-colors"
                    onClick={handleProfileClick}
                  >
                    Thông tin cá nhân
                  </button>
                  <button
                    className="w-full text-left px-4 py-2 text-gray-700 hover:bg-pink-50 text-sm transition-colors"
                    onClick={handleLogout}
                  >
                    Đăng xuất
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>
      
      {/* Cart được xử lý bởi SidebarCart component */}
      {showSearch && (
        <div className="fixed top-0 left-0 w-full bg-white shadow-lg z-50 border-b border-gray-200 animate-fadeIn">
          <div className="max-w-screen-lg mx-auto px-4 py-3 relative">
            <form onSubmit={handleSearch} className="flex items-center gap-2">
             <button
                type="submit"
                className="text-pink-400 hover:text-pink-500"
                title="Tìm kiếm"
              >
                <svg
                  className="w-5 h-5"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M21 21l-4.35-4.35m0 0A7.5 7.5 0 1010.5 18a7.5 7.5 0 006.15-3.35z"
                  />
                </svg>
              </button>
              <input
                type="text"
                placeholder="Tìm kiếm sản phẩm..."
                value={searchTerm}
                onChange={(e) => {
                  const value = e.target.value;
                  // Làm sạch khoảng trắng dư
                  const cleaned = value.replace(/\s+/g, " ").trimStart();
                  setSearchTerm(cleaned);

                  // Khi xóa hết chữ → ẩn kết quả + ẩn dòng “Không có sản phẩm cần tìm”
                  if (cleaned.trim() === "") {
                    setSearchResults([]);
                    setNoResults(false);
                  }
                }}
                className="flex-1 py-2 px-2 border-none outline-none text-gray-800 text-sm"
                autoFocus
              />
              <button type="button" onClick={handleCloseSearch} className="!text-pink-400 hover:!text-pink-500 text-xl font-bold cursor-pointer transition-colors">
                X
              </button>
            </form>
          </div>

          {/* Kết quả */}
          {searchResults.length > 0 && (
          <div className="max-w-screen-lg mx-auto px-4 pb-4 grid grid-cols-2 sm:grid-cols-4 gap-4 text-black">
            {searchResults.map((p, i) => {
              // Lấy productId từ sản phẩm (ưu tiên productId, sau đó id)
              const productId = p.productId || p.id;
              
              const handleProductClick = () => {
                console.log('Product clicked:', p, 'productId:', productId);
                if (productId) {
                  handleCloseSearch();
                  navigate(`/product/detail/${productId}`);
                } else {
                  console.error('Product ID not found:', p);
                }
              };

              // Format price
              const formatPrice = (price) => {
                if (!price) return '0 đ';
                return new Intl.NumberFormat('vi-VN', {
                  style: 'currency',
                  currency: 'VND'
                }).format(price);
              };

              return (
                <div 
                  key={i} 
                  className="border rounded-lg p-3 hover:shadow-md transition cursor-pointer"
                  onClick={handleProductClick}
                >
                  <img 
                    src={p.images?.[0]?.url || p.thumbnail || "/placeholder.jpg"}
                    alt={p.name} 
                    className="w-full h-40 object-cover rounded-md mb-2" 
                  />
                  <h3 className="text-sm font-medium">{p.name}</h3>
                  <p className="text-gray-500 text-xs mt-1">{formatPrice(p.price)}</p>
                </div>
              );
            })}
          </div>
        )}


          {noResults && (
            <p className="text-gray-500 text-center mt-2 inherit mb-4">
              Không có sản phẩm cần tìm
            </p>
          )}
        </div>
      )}


      {/* SidebarCart Overlay */}
      {showSidebarCart && (
        <div style={{
          position: 'fixed',
          top: 0,
          right: 0,
          width: '100vw',
          height: '100vh',
          background: 'rgba(0,0,0,0.3)',
          zIndex: 1000,
          display: 'flex',
          justifyContent: 'flex-end',
        }}
          onClick={() => setShowSidebarCart(false)}
        >
          <div style={{
            height: '100%',
            width: '350px',
            background: 'white',
            boxShadow: '-2px 0 8px rgba(0,0,0,0.1)',
            overflowY: 'auto',
            position: 'relative',
          }}
            onClick={e => e.stopPropagation()}
          >
            <SidebarCart onClose={() => setShowSidebarCart(false)} />
          </div>
        </div>
      )}
    </>
  );
};

export default Header;
