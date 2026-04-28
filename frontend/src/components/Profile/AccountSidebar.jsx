import { Link, useLocation, useNavigate } from "react-router-dom";

export default function AccountSidebar({ onSelectView, onSelectStatus }) {
  const location = useLocation();
  const navigate = useNavigate();
  
  const handleOrdersClick = () => {
    navigate("/profile/orders");
  };

  const handleStatusClick = (status) => {
    // Navigate to orders page first
    navigate("/profile/orders");
    // Then call the status filter callback if available
    if (onSelectStatus) {
      // Use setTimeout to ensure navigation happens first
      setTimeout(() => {
        onSelectStatus(status);
      }, 100);
    }
  };

  // Hàm xử lý khi click vào view (tương thích với HEAD)
  const handleViewClick = (view) => {
    if (onSelectView) {
      onSelectView(view);
    }
  };

  // Hàm xử lý khi click vào status với view (tương thích với HEAD)
  const handleViewAndStatusClick = (view, status) => {
    if (onSelectView) {
      onSelectView(view);
    }
    if (onSelectStatus) {
      onSelectStatus(status);
    }
  };
  
  return (
    <div className="bg-white rounded-md shadow-sm p-5">
      <h2 className="text-gray-900 font-semibold mb-4">Account</h2>

      <nav className="space-y-1 text-sm">
        {/* Profile actions - giữ cả hai cách */}
        {/* Cách 1: Sử dụng Link (từ main) */}
        <Link 
          to="/profile/detail"
          className={`w-full text-left px-3 py-2 rounded hover:bg-gray-50 block ${
            location.pathname === "/profile/detail" ? "bg-pink-50 text-pink-600 font-medium" : ""
          }`}
        >
          Information Detail
        </Link>
        
        {/* Cách 2: Sử dụng button với onSelectView (từ HEAD) - chỉ hiển thị nếu có onSelectView */}
        {onSelectView && (
          <>
            <button
              className="w-full text-left px-3 py-2 rounded hover:bg-gray-50"
              onClick={() => handleViewClick("CONTACT")}
            >
              Contact information
            </button>
          </>
        )}

        {/* Orders Link */}
        <div className="pt-2">
          <Link
            to="/profile/orders"
            className={`flex items-center justify-between cursor-pointer px-3 py-2 rounded hover:bg-gray-50 ${
              location.pathname === "/profile/orders" ? "bg-pink-50 text-pink-600 font-medium" : "text-gray-900"
            }`}
          >
            <span className="font-medium">Orders</span>
            <svg className="h-4 w-4 text-gray-400" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
              <path fillRule="evenodd" d="M7.21 14.77a.75.75 0 01.02-1.06L11.164 10 7.23 6.29a.75.75 0 111.04-1.08l4.5 4.25a.75.75 0 010 1.08l-4.5 4.25a.75.75 0 01-1.06-.02z" clipRule="evenodd" />
            </svg>
          </Link>
        </div>

        {/* Orders status expanded - giữ cả hai cách */}
        {/* Cách 1: Sử dụng onSelectView và onSelectStatus (từ HEAD) */}
        {onSelectView && (
          <div>
            <details className="group" open>
              <summary className="flex items-center justify-between cursor-pointer px-3 py-2 rounded">
                <span className="font-medium text-pink-400">Orders status</span>
                <svg className="h-4 w-4 text-pink-300 rotate-180 group-open:rotate-0 transition-transform" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                  <path fillRule="evenodd" d="M5.23 7.21a.75.75 0 011.06.02L10 10.94l3.71-3.71a.75.75 0 111.06 1.06l-4.24 4.24a.75.75 0 01-1.06 0L5.21 8.29a.75.75 0 01.02-1.08z" clipRule="evenodd" />
                </svg>
              </summary>
              <div className="mt-1 space-y-1">
                <button
                  onClick={() => handleViewAndStatusClick("ORDERS", "PENDING")}
                  className="w-full text-left px-3 py-1.5 rounded text-gray-500 hover:bg-gray-50"
                >
                  Pending confirmation
                </button>

                <button
                  onClick={() => handleViewAndStatusClick("ORDERS", "CONFIRMED")}
                  className="w-full text-left px-3 py-1.5 rounded text-gray-500 hover:bg-gray-50"
                >
                  Confirmed
                </button>

                <button
                  onClick={() => handleViewAndStatusClick("ORDERS", "DELIVERED")}
                  className="w-full text-left px-3 py-1.5 rounded text-gray-500 hover:bg-gray-50"
                >
                  Delivered
                </button>

                <button
                  onClick={() => handleViewAndStatusClick("ORDERS", "CANCELLED")}
                  className="w-full text-left px-3 py-1.5 rounded text-gray-500 hover:bg-gray-50"
                >
                  Cancelled
                </button>
              </div>
            </details>
          </div>
        )}

        {/* Cách 2: Sử dụng navigate và onSelectStatus (từ main) - chỉ hiển thị khi ở orders page */}
        {location.pathname === "/profile/orders" && !onSelectView && (
          <div>
            <details className="group" open>
              <summary className="flex items-center justify-between cursor-pointer px-3 py-2 rounded">
                <span className="font-medium text-pink-400">Orders status</span>
                <svg className="h-4 w-4 text-pink-300 rotate-180 group-open:rotate-0 transition-transform" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                  <path fillRule="evenodd" d="M5.23 7.21a.75.75 0 011.06.02L10 10.94l3.71-3.71a.75.75 0 111.06 1.06l-4.24 4.24a.75.75 0 01-1.06 0L5.21 8.29a.75.75 0 01.02-1.08z" clipRule="evenodd" />
                </svg>
              </summary>
              <div className="mt-1 space-y-1">
                <button 
                  onClick={() => handleStatusClick("PENDING")} 
                  className="w-full text-left px-3 py-1.5 rounded text-gray-500 hover:bg-gray-50"
                >
                  Pending confirmation
                </button>
                <button 
                  onClick={() => handleStatusClick("CONFIRMED")} 
                  className="w-full text-left px-3 py-1.5 rounded text-gray-500 hover:bg-gray-50"
                >
                  Confirmed
                </button>
                <button 
                  onClick={() => handleStatusClick("DELIVERED")} 
                  className="w-full text-left px-3 py-1.5 rounded text-gray-500 hover:bg-gray-50"
                >
                  Delivered
                </button>
                <button 
                  onClick={() => handleStatusClick("CANCELLED")} 
                  className="w-full text-left px-3 py-1.5 rounded text-gray-500 hover:bg-gray-50"
                >
                  Cancelled
                </button>
              </div>
            </details>
          </div>
        )}
      </nav>
    </div>
  );
}
