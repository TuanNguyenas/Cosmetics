import React, { useState, useEffect } from "react";
import MainLayout from "../../layouts/MainLayoutDes";
import Banner from "../../components/Landing/Banner";
import NewArrivals from "../../components/Landing/NewArrivals";
import BestSellers from "../../components/Landing/BestSaler";
import DiscountedProducts from "../../components/Landing/DiscountedProducts";
import Toast from "../../components/Toast/Toast";
import BlossomKit from "../../components/Landing/BlossomKit";
import FloralMasks from "../../components/Landing/FloralMasks";
import SkinQuiz from "../../components/Landing/SkinQuiz";
import InstagramFeed from "../../components/Landing/InstagramFeed";

const HomeMain = () => {
  const [toast, setToast] = useState({ message: "", type: "success", isVisible: false });

  useEffect(() => {
    // Kiểm tra xem có thông báo từ localStorage không
    const toastMessage = localStorage.getItem("authToastMessage");
    const toastType = localStorage.getItem("authToastType");

    if (toastMessage) {
      setToast({ message: toastMessage, type: toastType || "success", isVisible: true });
      // Xóa thông báo khỏi localStorage sau khi đã lấy
      localStorage.removeItem("authToastMessage");
      localStorage.removeItem("authToastType");
    }
  }, []);

  const hideToast = () => {
    setToast(prev => ({ ...prev, isVisible: false }));
  };

  return (
    <MainLayout>
      <Banner />
      <DiscountedProducts />
      <NewArrivals />
      <BestSellers />
      <BlossomKit />
      <FloralMasks />
      <SkinQuiz />
      <InstagramFeed />

      {/* Toast Notification */}
      {toast.isVisible && (
        <Toast
          message={toast.message}
          type={toast.type}
          isVisible={toast.isVisible}
          onClose={hideToast}
        />
      )}
    </MainLayout>
  );
};

export default HomeMain;
