import React, { useEffect, useState } from "react";
import { useCart } from "../../context/CartContext.tsx";
import { Link } from "react-router-dom";
import { getDiscountedProducts } from "../../api/productService"; 

// 🔹 Ảnh mặc định nếu sản phẩm chưa có thumbnail
import img1 from "../../assets/images/img1.png";
import img2 from "../../assets/images/img2.png";
import img3 from "../../assets/images/img3.png";
import img4 from "../../assets/images/img4.png";
import img5 from "../../assets/images/img5.png";
import img6 from "../../assets/images/img6.png";
import img7 from "../../assets/images/img7.png";
import img8 from "../../assets/images/img8.png";

const defaultImages = [img1, img2, img3, img4, img5, img6, img7, img8];

const DiscountedProducts = () => {
  const [products, setProducts] = useState([]);
  const [currentPage, setCurrentPage] = useState(0);
  const itemsPerPage = 4;
  const { addProductToCart, isLoading } = useCart();

  useEffect(() => {
    const loadDiscountedProducts = async () => {
      try {
        // 🔥 Gọi API lấy sản phẩm đang giảm giá
        const response = await getDiscountedProducts(0, 12);
        
        console.log("🔥 Discounted products response:", response);

        const list = Array.isArray(response.items) 
          ? response.items 
          : Array.isArray(response) 
          ? response 
          : [];

        const mapped = list.map((p, index) => {
          const productId = p.productId || p.id;
          
          return {
            id: productId || index + 1,
            productId: productId || p.id || index + 1,
            name: p.name || "-",
            description: p.description || "",
            price: p.price || 0,
            originalPrice: p.originalPrice || p.price, // ✅ Giá gốc
            finalPrice: p.finalPrice || p.price,       // ✅ Giá sau giảm
            discount: p.discount || 0,                  // ✅ % giảm giá
            discountValue: p.discountValue || 0,        // ✅ Số tiền giảm
            image: p.thumbnail || defaultImages[Math.floor(Math.random() * defaultImages.length)],
            rating: p.rating || 0,
            brand: p.brand || "",
          };
        });

        setProducts(mapped);
      } catch (error) {
        console.error("Error loading discounted products:", error);
        setProducts([]);
      }
    };

    loadDiscountedProducts();
  }, []);

  const totalPages = Math.ceil(products.length / itemsPerPage);
  const paginatedProducts = products.slice(
    currentPage * itemsPerPage,
    (currentPage + 1) * itemsPerPage
  );

  const handlePageChange = (index) => setCurrentPage(index);

  const handleAddToBag = async (product) => {
    try {
      const productId = product?.productId || product?.id;
      if (!productId) {
        console.error("Product ID không hợp lệ:", product);
        return;
      }
      await addProductToCart(productId, 1);
    } catch (error) {
      console.error("Error adding to cart:", error);
      alert("Không thể thêm sản phẩm vào giỏ hàng.");
    }
  };

  return (
    <div className="py-8 px-8" style={{ backgroundColor: "#fff8f8", padding: "0px 100px" }}>
      <div className="flex flex-col items-center mb-4" style={{ marginTop: "40px" }}>
        <h2 className="text-2xl font-semibold text-center">HOT DEALS</h2>
        <div className="mt-2">
          <Link
            to="/products?type=discounted"
            className="text-sm text-pink-500 hover:underline text-center"
          >
            See all
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {paginatedProducts.map((product) => {
          const productId = product?.productId || product?.id;
          const hasDiscount = product.finalPrice < product.originalPrice;
          const discountPercent = hasDiscount
            ? Math.round(((product.originalPrice - product.finalPrice) / product.originalPrice) * 100)
            : 0;

          return (
            <div
              key={productId}
              className="flex flex-col h-full bg-white p-4 rounded-lg shadow-md text-center hover:shadow-lg transition duration-300 relative"
            >
              {/* 🔥 Badge giảm giá */}
              {hasDiscount && (
                <div className="absolute top-2 right-2 bg-red-500 text-white px-3 py-1 rounded-full text-sm font-bold z-10">
                  -{discountPercent}%
                </div>
              )}

              <Link to={`/product/detail/${productId}`}>
                <img
                  src={product.image}
                  alt={product.name}
                  className="w-full h-64 object-contain mb-4 cursor-pointer"
                />
              </Link>

              <Link to={`/product/detail/${productId}`}>
                <h3 className="text-lg font-medium mb-2 text-start hover:text-pink-600 cursor-pointer">
                  {product.name}
                </h3>
              </Link>

              <p className="text-sm text-gray-600 mb-2 text-start line-clamp-2">
                {product.description}
              </p>

              {/* 🔥 Hiển thị giá gốc và giá giảm */}
              <div className="mb-2 text-start">
                {hasDiscount ? (
                  <>
                    <p className="text-sm text-gray-400 line-through">
                      {product.originalPrice.toLocaleString()} VNĐ
                    </p>
                    <p className="text-lg font-bold text-red-600">
                      {product.finalPrice.toLocaleString()} VNĐ
                    </p>
                    <p className="text-xs text-green-600 font-semibold">
                      Tiết kiệm: {(product.originalPrice - product.finalPrice).toLocaleString()} VNĐ
                    </p>
                  </>
                ) : (
                  <p className="text-md font-bold">
                    {product.price.toLocaleString()} VNĐ
                  </p>
                )}
              </div>

              <button
                onClick={() => handleAddToBag(product)}
                disabled={isLoading}
                className="mt-auto w-full hover:bg-pink-400 transition duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
                style={{
                  backgroundColor: "#fee2e3",
                  color: "black",
                  borderRadius: "10px",
                  lineHeight: "41px",
                }}
              >
                {isLoading ? "Adding..." : "Add to Bag"}
              </button>
            </div>
          );
        })}
      </div>

      {/* Pagination dots */}
      {totalPages > 1 && (
        <div className="flex justify-center mt-4">
          {Array.from({ length: totalPages }, (_, index) => (
            <button
              key={index}
              className={`w-3 h-3 mx-1 rounded-full ${
                currentPage === index ? "bg-pink-600" : "bg-gray-300"
              }`}
              onClick={() => handlePageChange(index)}
            ></button>
          ))}
        </div>
      )}

      {/* Empty state */}
      {products.length === 0 && (
        <div className="text-center py-12">
          <p className="text-gray-500 text-lg">Hiện không có sản phẩm giảm giá nào</p>
        </div>
      )}
    </div>
  );
};

export default DiscountedProducts;