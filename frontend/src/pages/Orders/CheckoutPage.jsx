// *********************** DEPRECATED FILE - CHECKOUT LOGIC MOVED FINAL CHECKOUT ***********************


// src/pages/Orders/CheckoutPage.jsx
import React, { useState } from "react";
import { useNavigate } from "react-router-dom"; 
import bgCatalog from "../../assets/images/bg_cata.png";
import CheckoutForm from "../../components/Checkout/CheckoutForm";
import CheckoutCart from "../../components/Checkout/CheckoutCart";
import CheckoutHeader from "../../components/Checkout/CheckoutHeader";

export default function CheckoutPage() {
  const navigate = useNavigate(); 

  // const DEFAULT_CART = [
  //   { id: 1, name: "Dewy Glow Jelly Cream", price: 19.6, quantity: 1, image: bgCatalog },
  //   { id: 2, name: "Soft Finish", price: 19.6, quantity: 2, image: bgCatalog },
  // ];
  const DEFAULT_CART = JSON.parse(localStorage.getItem("localCart")) || [];
  const [cartItems, setCartItems] = useState(DEFAULT_CART);
  // setCartItems(JSON.parse(localStorage.getItem("cartItems")) || DEFAULT_CART);
  console.log(JSON.parse(localStorage.getItem("localCart")));
  const increaseQty = (id) =>
    setCartItems((p) => p.map((i) => (i.id === id ? { ...i, quantity: i.quantity + 1 } : i)));

  const decreaseQty = (id) =>
    setCartItems((p) =>
      p
        .map((i) => (i.id === id ? { ...i, quantity: Math.max(1, i.quantity - 1) } : i))
        .filter((i) => i.quantity > 0)
    );

  const removeItem = (id) => setCartItems((p) => p.filter((i) => i.id !== id));

  // Logic submit
  const handleCheckoutSubmit = (formData) => {
    console.log("Checkout submitted:", { formData, cartItems });

    // Lưu tạm dữ liệu checkout để dùng lại bên trang Shipping
    localStorage.setItem(
      "checkoutData",
      JSON.stringify({ formData, cartItems })
    );

    // Điều hướng sang trang shipping
    navigate("/shipping");
  };

  return (
    <div className="min-h-screen bg-pink-50">
      <CheckoutHeader />
      <main className="flex justify-center py-10 px-4">
        <div className="max-w-6xl w-full flex flex-col md:flex-row gap-8">
          <CheckoutForm onSubmit={handleCheckoutSubmit} />
          <CheckoutCart
            cartItems={cartItems}
            onIncrease={increaseQty}
            onDecrease={decreaseQty}
            onRemove={removeItem}
          />
        </div>
      </main>
    </div>
  );
}
