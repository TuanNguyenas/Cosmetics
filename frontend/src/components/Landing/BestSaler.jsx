import React, { useEffect, useState } from "react";
import { filterProducts } from "../../api/productService";
import { useCart } from "../../context/CartContext.tsx";
import { useNavigate, Link } from "react-router-dom";
import img1 from "../../assets/images/img1.png";
import img2 from "../../assets/images/img2.png";
import img3 from "../../assets/images/img3.png";
import img4 from "../../assets/images/img4.png";
import img5 from "../../assets/images/img5.png";
import img6 from "../../assets/images/img6.png";
import img7 from "../../assets/images/img7.png";
import img8 from "../../assets/images/img8.png";

const defaultImages = [img1, img2, img3, img4, img5, img6, img7, img8];

const BestSellers = ({ prependProduct = null }) => {
  const [products, setProducts] = useState([]);
  const [currentPage, setCurrentPage] = useState(0);
  const itemsPerPage = 4;
  const navigate = useNavigate();
  const { addProductToCart, isLoading } = useCart();

  useEffect(() => {
    const loadProducts = async () => {
      try {
        const res = await filterProducts({}, 0, 12);
        console.log("🔥 Response from filterProducts:", res);

        // 🔹 Chỉ lấy mảng sản phẩm từ res.items
        const list = Array.isArray(res.items) ? res.items : [];
        console.log("🔥 Mảng list sản phẩm:", list);

        // 🔹 Mapped sản phẩm: dùng productId từ API (ưu tiên productId, sau đó id)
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
            brand: p.brand || "",
          };
        });

        // 🔹 Kết hợp sản phẩm mới nếu có
        const final = [];
        if (prependProduct) final.push(prependProduct);

        setProducts([...final, ...mapped]);
      } catch (error) {
        console.error("Error loading products", error);
        setProducts([]);
      }
    };

    loadProducts();
  }, [prependProduct]);

  // 🔹 Phân trang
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
      console.log(`✅ Adding ${product.name}, ${productId} to cart`);
      await addProductToCart(productId, 1); // Add 1 quantity by default
    } catch (error) {
      console.error(`❌ Failed to add ${product.name} to cart:`, error);
      alert('Failed to add product to cart. Please try again.');
    }
  };

  return (
    <div className="py-8 px-8" style={{ backgroundColor: "#fff8f8", padding: "0px 100px" }}>
      {/* Tiêu đề */}
      <div className="flex flex-col items-center mb-4 " style={{marginTop: "40px"}}>
        <h2 className="text-2xl font-semibold text-center">BEST SELLERS</h2>
        <div className="mt-2">
          <Link to="/products?type=bestsellers" className="text-sm text-pink-500 hover:underline text-center">
            See all
          </Link>
        </div>
      </div>

      {/* Danh sách sản phẩm */}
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
                <img src={product.image} alt={product.name} className="w-full h-64 object-contain mb-4 cursor-pointer" />
              </Link>
              <Link to={`/product/detail/${productId}`}>
                <h3 className="text-lg font-medium mb-2 text-start hover:text-pink-600 cursor-pointer">{product.name}</h3>
              </Link>
              <p className="text-sm text-gray-600 mb-2 text-start">{product.description}</p>
              <p className="text-md font-bold mb-2 text-start">{product.price.toLocaleString()} VNĐ</p>
              <button
                onClick={() => handleAddToBag(product)}
                disabled={isLoading}
                className="mt-auto w-full hover:bg-pink-400 transition duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
                style={{ backgroundColor: '#fee2e3', color: 'black', borderRadius: '10px', lineHeight: "41px" }}
              >
                {isLoading ? 'Adding...' : 'Add to Bag'}
              </button>
            </div>
          );
        })}
      </div>

      {/* Phân trang */}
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

export default BestSellers;
