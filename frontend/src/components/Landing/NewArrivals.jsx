import React, { useEffect, useState } from "react";
import { filterProducts } from "../../api/productService";
import { useCart } from "../../context/CartContext.tsx";
import { Link } from "react-router-dom";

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

const NewArrivals = ({ prependProduct = null }) => {
  const [products, setProducts] = useState([]);
  const [currentPage, setCurrentPage] = useState(0);
  const itemsPerPage = 4;
  const { addProductToCart, isLoading } = useCart();

  useEffect(() => {
    const loadProducts = async () => {
      try {
        const res = await filterProducts({}, 0, 12);
        console.log("🔥 Response from filterProducts:", res);

        const list = Array.isArray(res.items) ? res.items : [];
        console.log("🔥 Mảng list sản phẩm:", list);

        const mapped = list.map((p, index) => {
          // Lấy productId từ API (ưu tiên productId, sau đó id)
          const productId = p.productId || p.id;
          return {
            id: productId || index + 1, // Sử dụng productId từ API
            productId: productId || p.id || index + 1, // Đảm bảo có productId
            name: p.name || "-",
            description: p.description || "",
            price: p.price || 0,
            image: p.thumbnail || defaultImages[Math.floor(Math.random() * defaultImages.length)],
            rating: p.rating || 0,
            brand: p.brand || "",
          };
        });

        const final = [];
        if (prependProduct) final.push(prependProduct);

        setProducts([...final, ...mapped]);
      } catch (error) {
        console.error("Error loading products:", error);
        setProducts([]);
      }
    };

    loadProducts();

    const onNew = (e) => {
      const newProduct = e?.detail?.product;
      if (newProduct) setProducts((prev) => [newProduct, ...prev]);
    };
    window.addEventListener("newProductAdded", onNew);

    return () => window.removeEventListener("newProductAdded", onNew);
  }, [prependProduct]);

  const totalPages = Math.ceil(products.length / itemsPerPage);
  const paginatedProducts = products.slice(
    currentPage * itemsPerPage,
    (currentPage + 1) * itemsPerPage
  );

  const handlePageChange = (index) => setCurrentPage(index);

  const handleAddToBag = async (product) => {
    try {
      // Lấy productId từ product (ưu tiên productId, sau đó id)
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
      <div className="flex flex-col items-center mb-4" style={{marginTop: "40px"}}>
        <h2 className="text-2xl font-semibold text-center">NEW ARRIVALS</h2>
        <div className="mt-2">
          <Link
            to="/products?type=newarrivals"
            className="text-sm text-pink-500 hover:underline text-center"
          >
            See all
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {paginatedProducts.map((product) => {
          // Lấy productId từ product (ưu tiên productId, sau đó id)
          const productId = product?.productId || product?.id;
          return (
            <div
              key={productId}
              className="flex flex-col h-full bg-white p-4 rounded-lg shadow-md text-center hover:shadow-lg transition duration-300"
            >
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
              <div className="mt-2 text-yellow-500 text-start">
                {"★".repeat(Math.floor(product.rating))} {product.rating === 0 ? "(0)" : ""}
              </div>
              <p className="text-sm text-gray-600 mb-2 text-start">{product.description}</p>
              <p className="text-md font-bold mb-2 text-start">{product.price.toLocaleString()} VNĐ</p>
              <button
                onClick={() => handleAddToBag(product)}
                disabled={isLoading}
                className="mt-auto w-full hover:bg-pink-400 transition duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
                style={{ backgroundColor: "#fee2e3", color: "black", borderRadius: "10px", lineHeight: "41px" }}
              >
                {isLoading ? "Adding..." : "Add to Bag"}
              </button>
            </div>
          );
        })}
      </div>

      <div className="flex justify-center mt-4">
        {Array.from({ length: totalPages }, (_, index) => (
          <button
            key={index}
            className={`w-3 h-3 mx-1 rounded-full ${currentPage === index ? "bg-pink-600" : "bg-gray-300"}`}
            onClick={() => handlePageChange(index)}
          ></button>
        ))}
      </div>
    </div>
  );
};

export default NewArrivals;
