// src/components/Checkout/ShippingMethod.jsx
import React from "react";

const ShippingMethod = ({ shipping, setShipping, onNext, onBack }) => {
  return (
    <div>
      <h3 className="text-xl font-semibold mb-4">Shipping Method</h3>

      <div className="space-y-3">
        <label className="flex items-center justify-between p-4 border rounded cursor-pointer bg-gray-50">
          <div>
            <input type="radio" name="shipping" defaultChecked className="mr-3" />
            <span className="font-medium">Fast delivery</span>
            <p className="text-sm text-gray-500">Can be delivered today</p>
          </div>
          <span className="font-medium">$5.00</span>
        </label>

        <label className="flex items-center justify-between p-4 border rounded cursor-pointer">
          <div>
            <input type="radio" name="shipping" className="mr-3" />
            <span className="font-medium">Standard delivery</span>
            <p className="text-sm text-gray-500">Will be delivered within one day</p>
          </div>
          <span className="font-medium">$2.00</span>
        </label>
      </div>

      <div className="flex gap-3 mt-8">
        <button
          onClick={onBack}
          className="flex-1 border py-3 rounded font-medium text-gray-700"
        >
          ← Return to Information
        </button>
        <button
          onClick={onNext}
          className="flex-1 bg-pink-500 text-white py-3 rounded font-medium"
        >
          Continue to Payment
        </button>
      </div>
    </div>
  );
};

export default ShippingMethod;