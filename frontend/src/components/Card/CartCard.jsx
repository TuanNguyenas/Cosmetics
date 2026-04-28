import React, { useState } from "react";
import CartQtyForm from "./CartQtyForm";
import { FaXmark } from "react-icons/fa6";
import { formatPrice } from "../../utils/priceFormatter";
import ConfirmDialog from "../Dialog/ConfirmDialog";

const CartCard = ({ 
  name, 
  image, 
  price, 
  discountedPrice,      // ← NEW: Giá sau giảm
  discountPercentage,   // ← NEW: % giảm
  quantity, 
  onQuantityChange, 
  deleteCartProduct, 
  ...props 
}) => {
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);

  const handleDeleteClick = () => {
    setShowConfirmDialog(true);
  };

  const handleConfirmDelete = () => {
    setShowConfirmDialog(false);
    if (deleteCartProduct) {
      deleteCartProduct();
    }
  };

  const handleCancelDelete = () => {
    setShowConfirmDialog(false);
  };

  // Kiểm tra có khuyến mãi không
  const hasDiscount = discountedPrice && discountedPrice < price;
  const actualPrice = hasDiscount ? discountedPrice : price;

  return (
    <div style={{ 
      display: "flex", 
      justifyContent: "space-between", 
      alignItems: "center", 
      padding: "5px", 
      flexDirection: "row", 
      borderBottom: "1px solid #e5e7eb", 
      paddingBottom: "10px" 
    }} {...props}>
      <div>
        <img 
          src={image} 
          alt={name} 
          style={{ width: "60px", height: "60px", objectFit: "cover", borderRadius: "4px" }}
          onError={(e) => {
            e.target.src = '/api/placeholder/60/60?text=No+Image';
          }}
        />
      </div>
      
      <div style={{ 
        display: "flex", 
        flexDirection: "column", 
        gap: "5px", 
        flex: 1, 
        marginLeft: "10px", 
        marginRight: "10px" 
      }}>
        <div style={{ fontWeight: "bold", fontSize: "14px", color: "#000000" }}>{name}</div>
        
        {/* Giá với khuyến mãi */}
        {hasDiscount ? (
          <div style={{ display: "flex", alignItems: "center", gap: "6px", flexWrap: "wrap" }}>
            <span style={{ 
              fontSize: "15px", 
              fontWeight: "700", 
              color: "#ef4444" 
            }}>
              {formatPrice(discountedPrice)}
            </span>
            <span style={{ 
              fontSize: "12px", 
              color: "#9ca3af", 
              textDecoration: "line-through" 
            }}>
              {formatPrice(price)}
            </span>
            {discountPercentage && (
              <span style={{
                background: "linear-gradient(135deg, #ef4444 0%, #dc2626 100%)",
                color: "white",
                padding: "2px 6px",
                borderRadius: "8px",
                fontSize: "10px",
                fontWeight: "600"
              }}>
                -{discountPercentage}%
              </span>
            )}
          </div>
        ) : (
          <div style={{ fontSize: "15px", fontWeight: "700", color: "#1f2937" }}>
            {formatPrice(price)}
          </div>
        )}
        
        {/* Total */}
        <div style={{ color: "#666", fontSize: "13px" }}>
          Total: <strong style={{ color: "#1f2937" }}>{formatPrice(quantity * actualPrice)}</strong>
        </div>
        
        <div style={{ display: "flex", flexDirection: "row", alignItems: "center" }}>
          <CartQtyForm 
            initialQty={quantity}
            onChange={onQuantityChange}
          />
          <FaXmark 
            style={{ 
              cursor: "pointer", 
              marginLeft: "10px", 
              color: "#666",
              fontSize: "16px",
              transition: "color 0.2s ease"
            }} 
            onClick={handleDeleteClick}
            onMouseEnter={(e) => e.target.style.color = "#dc2626"}
            onMouseLeave={(e) => e.target.style.color = "#666"}
            title="Remove item from cart"
          />
        </div>
      </div>

      <ConfirmDialog
        isOpen={showConfirmDialog}
        onConfirm={handleConfirmDelete}
        onCancel={handleCancelDelete}
        title="Remove Item"
        message={`Are you sure you want to remove "${name}" from your cart?`}
        confirmText="Remove"
        cancelText="Keep"
      />
    </div>
  );
};

export default CartCard;