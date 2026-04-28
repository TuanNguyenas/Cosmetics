// src/components/Checkout/OrderSummary.jsx
import React from "react";

const OrderSummary = ({ items, subtotal, shipping, total }) => {
  return (
    <div>
      {items.map((item, i) => (
        <div key={i} className="flex items-center gap-3 mb-4 pb-4 border-b">
          <img src={item.image} alt={item.name} className="w-16 h-16 object-cover rounded" />
          <div className="flex-1">
            <p className="font-medium">{item.name}</p>
            <p className="text-sm text-gray-500">x{item.quantity}</p>
          </div>
          <p className="font-medium">${item.price.toFixed(2)}</p>
        </div>
      ))}

      <div className="space-y-2 text-sm">
        <div className="flex justify-between">
          <span>Subtotal</span>
          <span>${subtotal.toFixed(2)}</span>
        </div>
        <div className="flex justify-between">
          <span>Shipping</span>
          <span>${shipping.toFixed(2)}</span>
        </div>
        <div className="flex justify-between font-semibold text-base pt-2 border-t">
          <span>Estimated Total</span>
          <span>${total.toFixed(2)}</span>
        </div>
      </div>
    </div>
  );
};

export default OrderSummary;