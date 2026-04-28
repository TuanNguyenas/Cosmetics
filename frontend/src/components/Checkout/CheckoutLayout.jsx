import React from "react";

const CheckoutLayout = ({ children, orderSummary }) => {
  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">{children}</div>
        <div className="lg:col-span-1">
          <div className="bg-gray-50 p-6 rounded-lg sticky top-6">
            <h3 className="text-lg font-semibold mb-4">Your order</h3>
            {orderSummary}
          </div>
        </div>
      </div>
    </div>
  );
};

export default CheckoutLayout;