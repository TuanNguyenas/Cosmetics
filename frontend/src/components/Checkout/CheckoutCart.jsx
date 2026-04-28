// src/components/Checkout/CheckoutCart.jsx
import React from "react";

export default function CheckoutCart({ cartItems, onIncrease, onDecrease, onRemove }) {
  console.log("CheckoutCart rendered", cartItems);
  const subtotal = cartItems.reduce((sum, i) => sum + i.price * i.quantity, 0);

  return (
    <div className="w-full md:basis-2/5 bg-white rounded-2xl p-6 shadow-sm h-fit">
      <h2 className="font-semibold mb-4">Your order</h2>
      <div className="space-y-4">
        {cartItems.map((item) => (
          <div key={item.productOptionId} className="flex gap-3 items-center border-b pb-3">
            <img src={item.image} alt={item.name} className="w-16 h-16 object-cover rounded-md" />
            <div className="flex-1">
              <p className="font-medium text-gray-800">{item.name}</p>
              <p className="text-sm text-gray-500 py-[10px]">${item.price.toFixed(2)}</p>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => onDecrease(item.productOptionId)}
                  className="w-6 h-6 flex items-center justify-center border rounded text-sm"
                >
                  -
                </button>
                <span className="px-2">{item.quantity}</span>
                <button
                  onClick={() => onIncrease(item.productOptionId)}
                  className="w-6 h-6 flex items-center justify-center border rounded text-sm"
                >
                  +
                </button>
                <button
                  onClick={() => onRemove(item.productOptionId)}
                  className="ml-2 text-sm text-gray-400 hover:text-red-500"
                >
                  x
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="flex justify-between items-center mt-4 text-gray-700">
        <span>SUBTOTAL</span>
        <span className="font-semibold">${subtotal.toFixed(2)}</span>
      </div>
    </div>
  );
}
