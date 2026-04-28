// src/components/Checkout/CheckoutHeader.jsx
import React from "react";
import { useNavigate } from "react-router-dom";

export default function CheckoutHeader() {
  const navigate = useNavigate();

  return (
    <header className="w-full bg-white shadow-sm px-6 py-4 flex justify-around items-center">
      <button
        onClick={() => navigate("/")}
        className="text-sm text-gray-700 hover:text-pink-500"
      >
        ← Home
      </button>
      <h1 className="text-lg font-semibold">
        <span className="text-pink-500">Des</span> Beauty
      </h1>
    </header>
  );
}
