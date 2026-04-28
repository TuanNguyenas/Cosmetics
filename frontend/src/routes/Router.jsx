import { BrowserRouter, Routes, Route } from "react-router-dom";

// 🔹 Pages
import HelloWorld from "../pages/HelloWorld.jsx";
import PageHomeMain from "../pages/Home/Main.jsx";
import PageSignUp from "../pages/Auth/SignUp.jsx";
import PageSignIn from "../pages/Auth/SignIn.jsx";

// Import ProtectedRoute components
// import ProtectedRoute from "../components/ProtectedRoute";
import AdminProtectedRoute from "../components/AdminProtectedRoute.jsx";
import AdminDashboard from "../pages/Admin/Dashboard.jsx";
// 🔹 Product Pages
import Detail from "../pages/Product/Detail.jsx";
import Catalog from "../pages/Product/Catalog.jsx";

// 🔹 Order / Payment Pages
import CheckoutPage from "../pages/Orders/CheckoutPage.jsx";
import ShippingPage from "../pages/Orders/ShippingPage.jsx";
import FinalCheckOut from "../pages/Orders/FinalCheckOut.jsx";
import CheckoutSuccess from "../pages/Checkout/CheckoutSuccess.jsx";
import VNPayQR from "../pages/Checkout/VNPayQR.jsx";
// 🔹 Profile / Admin Pages
import ProfileDashboard   from "../pages/Profile/Dashboard.jsx";
import OrderManagement from "../pages/Profile/OrderManagement.jsx";
import ProductManagement from "../pages/Profile/ProductManagement.jsx";
import UserProfile from "../pages/Profile/Profile.jsx";
import ProfileDetail from "../pages/Profile/ProfileDetail.jsx";
import AddProductPage from "../pages/Profile/AddProductPage.jsx";
import AdvertisementPage from "../pages/Profile/AdvertisementPage.jsx";
import EditProductPage from "../pages/Profile/EditProductPage.jsx";
// import CustomerManagement from "../pages/Admin/CustomerManagement.jsx";
import CustomerManagementPage from "../pages/Admin/CustomerManagement.jsx";
// // 🔹 Test Components
// import TestSidebarCart from "../components/Test/Cart-test.jsx";

// 🔹 ProtectedRoute
import ProtectedRoute from "../components/ProtectedRoute.jsx";

export default function Router() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Home */}
        <Route path="/" element={<PageHomeMain />} />

        {/* Auth */}
        <Route
          path="/signup"
          element={
            // Nếu sau này cần bảo vệ, chỉ cần bật ProtectedRoute
            // <ProtectedRoute redirectTo="/customer/dashboard">
            <PageSignUp />
            // </ProtectedRoute>
          }
        />
        <Route
          path="/signin"
          element={
              <PageSignIn />
          }
        />

        {/* Products */}
        <Route path="/product/detail/:id" element={<Detail />} />
        <Route path="/products" element={<Catalog />} />

        {/* Orders / Payment */}
        <Route path="/checkout" element={<CheckoutPage />} />
        <Route path="/shipping" element={<ShippingPage />} />
        <Route path="/final_checkout" element={<FinalCheckOut />} />
        <Route
          path="/admin/dashboard"
          element={
            <AdminProtectedRoute>
              <AdminDashboard />
            </AdminProtectedRoute>
          }
        />
        <Route path="/checkout/success" element={<CheckoutSuccess />} />
        <Route path="/checkout/qr" element={<VNPayQR />} />
        {/* Profile / Admin */}
        <Route path="/admin" element={<ProfileDashboard />} />
        <Route path="/admin/orders" element={<OrderManagement />} />
        <Route path="/admin/products" element={<ProductManagement />} />
        {/* <Route path="/admin/customers" element={<CustomerManagement />} /> */}
        <Route path="/profile/orders" element={<UserProfile />} />
        <Route path="/profile/detail" element={<ProfileDetail />} />
        <Route path="/admin/products/add" element={<AddProductPage />} />
        <Route path="/admin/advertisements" element={<AdvertisementPage />} />
        <Route path="/admin/products/edit/:id" element={<EditProductPage />} />
        <Route path="/admin/customers" element={<CustomerManagementPage />} />
        {/* Test */}
        {/* <Route path="/test/cart" element={<TestSidebarCart />} /> */}
      </Routes>
    </BrowserRouter>
  );
}
