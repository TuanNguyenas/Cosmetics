// src/components/Checkout/InformationForm.jsx
import React from "react";

const InformationForm = ({ formData, setFormData, onNext }) => {
  return (
    <div>
      <h2 className="text-xl font-semibold mb-4">Contact Information</h2>
      <input
        type="email"
        placeholder="Email"
        value={formData.email}
        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
        className="w-full p-3 border rounded mb-4"
      />

      <h3 className="font-medium mb-3">Delivery Method</h3>
      <div className="space-y-2 mb-6">
        <label className="flex items-center p-3 border rounded cursor-pointer">
          <input type="radio" name="delivery" defaultChecked className="mr-3" />
          <span className="flex-1">Ship</span>
        </label>
        <label className="flex items-center p-3 border rounded cursor-pointer">
          <input type="radio" name="delivery" className="mr-3" />
          <span className="flex-1">Pick Up</span>
        </label>
      </div>

      <h3 className="font-medium mb-3">Shipping Address</h3>
      <div className="grid grid-cols-2 gap-3 mb-3">
        <input placeholder="First Name" className="p-3 border rounded" />
        <input placeholder="Last Name*" className="p-3 border rounded" />
      </div>
      <select className="w-full p-3 border rounded mb-3">
        <option>Viet Nam</option>
      </select>
      <input placeholder="Address" className="w-full p-3 border rounded mb-3" />
      <div className="grid grid-cols-2 gap-3 mb-3">
        <input placeholder="City" className="p-3 border rounded" />
        <input placeholder="Postal Code" className="p-3 border rounded" />
      </div>
      <input placeholder="Phone Number" className="w-full p-3 border rounded mb-6" />

      <button
        onClick={onNext}
        className="w-full bg-pink-500 text-white py-3 rounded font-medium hover:bg-pink-600"
      >
        Continue to Shipping
      </button>
    </div>
  );
};

export default InformationForm;