import React, { useEffect, useState } from "react";
import { FaXmark } from "react-icons/fa6";
import CartCard from "../Card/CartCard";
import { useCart } from "../../context/CartContext";
import { formatPrice } from "../../utils/priceFormatter";
import ProductSuggestionsCarousel from "../Suggest/ProductSuggestionsCarousel";
import { getProductById } from "../../api/productService"; // ← Import API

const CoreContent = ({ onClose }) => {
  const { 
    cartItems, 
    isLoading, 
    updateQuantity, 
    removeItem, 
    calculateSubtotal
  } = useCart();

  // State lưu thông tin khuyến mãi và thông tin sản phẩm đầy đủ cho từng sản phẩm
  const [productsWithDiscount, setProductsWithDiscount] = useState({});
  const [productsInfo, setProductsInfo] = useState({}); // ← NEW: Lưu thông tin sản phẩm (name, image, etc.)
  const [isFetchingDiscount, setIsFetchingDiscount] = useState(false);

  // Fetch thông tin khuyến mãi và thông tin sản phẩm đầy đủ cho các sản phẩm trong giỏ
  useEffect(() => {
    if (!cartItems || cartItems.length === 0) {
      setProductsInfo({});
      return;
    }

    // Khởi tạo productInfo với dữ liệu từ cartItems ngay từ đầu để đảm bảo hiển thị ngay
    const initialProductInfo = {};
    cartItems.forEach(item => {
      initialProductInfo[item.cartProductId] = {
        name: item.name || "Sản phẩm",
        image: item.image || "https://dummyimage.com/80x80/daeaf3/333.png&text=No+Image"
      };
    });
    setProductsInfo(initialProductInfo);

    const fetchProductInfo = async () => {
      setIsFetchingDiscount(true);
      try {
        const discountData = {};
        const productInfoData = {};
        
        // Gọi API song song cho tất cả sản phẩm
        await Promise.all(
          cartItems.map(async (item) => {
            try {
              // Lấy productId từ cartItem (ưu tiên productId, sau đó id)
              const productId = item.productId || item.id;
              if (!productId) {
                console.warn(`No productId found for cart item:`, item);
                // Vẫn lưu thông tin từ cartItems nếu không có productId
                productInfoData[item.cartProductId] = {
                  name: item.name || "Sản phẩm",
                  image: item.image || "https://dummyimage.com/80x80/daeaf3/333.png&text=No+Image"
                };
                return;
              }

              console.log(`Fetching product info for productId: ${productId}, cartProductId: ${item.cartProductId}`);
              const productDetail = await getProductById(productId);
              console.log(`Product detail fetched:`, productDetail);
              
              // Lưu thông tin khuyến mãi
              discountData[item.cartProductId] = {
                discountedPrice: productDetail.discountedPrice,
                discountPercentage: productDetail.discountPercentage,
                originalPrice: productDetail.price
              };

              // Luôn lưu thông tin sản phẩm đầy đủ từ API (ưu tiên API, fallback về cartItems)
              productInfoData[item.cartProductId] = {
                name: productDetail.name || item.name || "Sản phẩm",
                image: productDetail.thumbnail || productDetail.images?.[0]?.url || item.image || "https://dummyimage.com/80x80/daeaf3/333.png&text=No+Image"
              };
              
              console.log(`Product info saved for ${item.cartProductId}:`, productInfoData[item.cartProductId]);
            } catch (error) {
              console.error(`Failed to fetch product info for cartProductId ${item.cartProductId}, productId: ${item.productId || item.id}:`, error);
              // Fallback: sử dụng thông tin từ cartItems nếu fetch thất bại
              productInfoData[item.cartProductId] = {
                name: item.name || "Sản phẩm",
                image: item.image || "https://dummyimage.com/80x80/daeaf3/333.png&text=No+Image"
              };
            }
          })
        );

        setProductsWithDiscount(discountData);
        setProductsInfo(productInfoData);
      } catch (error) {
        console.error('Error fetching product info:', error);
      } finally {
        setIsFetchingDiscount(false);
      }
    };

    fetchProductInfo();
  }, [cartItems]);

  // Tính giá thực tế (có khuyến mãi)
  const getActualPrice = (cartProductId, originalPrice) => {
    const discount = productsWithDiscount[cartProductId];
    if (discount && discount.discountedPrice && discount.discountedPrice < discount.originalPrice) {
      return discount.discountedPrice;
    }
    return originalPrice;
  };

  // Tính subtotal với giá khuyến mãi
  const calculateDiscountedSubtotal = () => {
    if (!cartItems || cartItems.length === 0) return 0;
    
    return cartItems.reduce((total, item) => {
      const actualPrice = getActualPrice(item.cartProductId, item.price);
      return total + (actualPrice * item.quantity);
    }, 0);
  };

  // Update quantity handler
  const handleQuantityChange = (cartProductId, newQty) => {
    updateQuantity(cartProductId, newQty);
  };

  const handleCheckout = () => {
    window.location.href = "/final_checkout";
  };

  const handleDeleteCartProduct = (cartProductId) => {
    removeItem(cartProductId);
  };

  return (
    <div style={{ 
      backgroundColor: "white", 
      padding: "8px", 
      minWidth: "320px",
      maxWidth: "380px",
      height: "100vh",
      maxHeight: "100vh",
      display: "flex",
      flexDirection: "column",
      opacity: isLoading ? 0.7 : 1,
      transition: 'opacity 0.2s ease',
      boxShadow: "-2px 0 10px rgba(0, 0, 0, 0.1)"
    }}>
      <div style={{ 
        display: "flex", 
        justifyContent: "space-between", 
        alignItems: "center", 
        padding: "8px 5px", 
        flexDirection: "row", 
        borderBottom: "2px solid #e5e7eb", 
        paddingBottom: "12px",
        marginBottom: "10px"
      }}>
        <h2 style={{ 
          fontSize: "24px", 
          fontWeight: "bold", 
          color: "black", 
          width: "fit-content", 
          padding: "0", 
          margin: "0",
          display: 'flex',
          alignItems: 'center',
          gap: '8px'
        }}>
          CART
          {(isLoading || isFetchingDiscount) && <span style={{ fontSize: '14px' }}>🔄</span>}
        </h2>
        <FaXmark 
          style={{ cursor: 'pointer', fontSize: '20px' }} 
          onClick={onClose}
        />
      </div>
      
      <div style={{ 
        flex: 1,
        overflowY: 'auto',
        paddingRight: '5px'
      }}
      className="cart-scrollbar">
        <div style={{ maxHeight: 'none' }}>
          {cartItems && cartItems.length > 0 ? (
            cartItems.map((product) => {
              const discountInfo = productsWithDiscount[product.cartProductId];
              const productInfo = productsInfo[product.cartProductId] || {};
              const hasDiscount = discountInfo && 
                                 discountInfo.discountedPrice && 
                                 discountInfo.discountedPrice < discountInfo.originalPrice;
              
              // Sử dụng name và image từ productInfo nếu có, fallback về product từ cartItems
              // Đảm bảo luôn có giá trị, không bao giờ undefined hoặc null
              const displayName = (productInfo.name && productInfo.name.trim()) || 
                                  (product.name && product.name.trim()) || 
                                  "Sản phẩm";
              const displayImage = productInfo.image || 
                                  product.image || 
                                  "https://dummyimage.com/80x80/daeaf3/333.png&text=No+Image";
              
              console.log(`Rendering cart item ${product.cartProductId}:`, {
                productInfo,
                productName: product.name,
                displayName,
                productId: product.productId || product.id
              });
              
              return (
                <CartCard
                  key={product.cartProductId}
                  name={displayName}
                  image={displayImage}
                  price={product.price}
                  discountedPrice={hasDiscount ? discountInfo.discountedPrice : null}
                  discountPercentage={hasDiscount ? discountInfo.discountPercentage : null}
                  quantity={product.quantity}
                  onQuantityChange={(newQty) => handleQuantityChange(product.cartProductId, newQty)}
                  deleteCartProduct={() => handleDeleteCartProduct(product.cartProductId)}
                />
              );
            })
          ) : (
            <div style={{ padding: '40px 20px', textAlign: 'center', color: '#666' }}>
              {isLoading ? '🔄 Loading cart...' : 'Your cart is empty'}
            </div>
          )}
        </div>

        {cartItems.length > 0 && (
          <div style={{ 
            borderTop: "1px solid #e5e7eb",
            paddingTop: "15px",
            marginTop: "15px"
          }}>
            <p style={{ 
              fontSize: "16px", 
              fontWeight: "600", 
              color: "#374151", 
              marginBottom: "12px",
              margin: "0 0 12px 0"
            }}>
              You might also like:
            </p>
            <div style={{
              overflowY: "auto",
              paddingRight: "5px"
            }}
            className="cart-scrollbar">
              <ProductSuggestionsCarousel />
            </div>
          </div>
        )}
      </div>

      {cartItems.length > 0 && (
        <div style={{ 
          display: "flex", 
          flexDirection: "row", 
          color: "gray", 
          alignItems: "center", 
          justifyContent: "space-between",
          borderTop: "2px solid #e5e7eb",
          paddingTop: "15px",
          marginTop: "15px",
          backgroundColor: "#f9fafb",
          padding: "15px 8px",
          margin: "15px -8px 0 -8px",
          borderRadius: "0",
          flexShrink: 0
        }}>
          <p style={{ fontSize: "16px", fontWeight: "600" }}>Subtotal:</p>
          <p style={{ 
            fontWeight: 'bold', 
            fontSize: "18px",
            color: '#ef4444'
          }}>
            {formatPrice(calculateDiscountedSubtotal())}
          </p>
        </div>
      )}
      
      <button onClick={handleCheckout} style={{ 
        backgroundColor: "#f47dfbff", 
        color: "white", 
        padding: "10px 15px", 
        border: "none", 
        borderRadius: "5px", 
        cursor: "pointer",
        marginTop: "10px"
      }}>
        Checkout
      </button>
    </div>
  );
};

export default function SidebarCart({ onClose }){
  return(
      <CoreContent onClose={onClose} />
  );
}