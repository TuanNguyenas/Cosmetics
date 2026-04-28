// src/pages/CheckoutPage.jsx
import React, { useState } from "react";
import MainLayout from "../../layouts/MainLayoutDes";
import CheckoutLayout from "../../components/Checkout/CheckoutLayout";
import CheckoutSteps from "../../components/Checkout/CheckoutSteps";
import OrderSummary from "../../components/Checkout/OrderSummary";
import InformationForm from "../../components/Checkout/InformationForm";
import ShippingMethod from "../../components/Checkout/ShippingMethod";
import PaymentMethod from "../../components/Checkout/PaymentMethod";

const items = [
  { name: "Dewy Glow Jelly Cream", price: 19.60, quantity: 1, image: "/placeholder" },
  { name: "Soft Finish", price: 19.60, quantity: 1, image: "/placeholder" },
  { name: "Soft Finish", price: 19.60, quantity: 1, image: "/placeholder" },
];

const CheckoutPage = () => {
  const [step, setStep] = useState("Information");
  const [formData, setFormData] = useState({ email: "example@gmail.com" });
  const [shipping, setShipping] = useState(5.0);

  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const total = subtotal + shipping;

  const orderSummary = (
    <OrderSummary items={items} subtotal={subtotal} shipping={shipping} total={total} />
  );

  const handleNext = (nextStep) => setStep(nextStep);
  const handleBack = (prevStep) => setStep(prevStep);

  return (
    <MainLayout>
      <div className="bg-white">
        <div className="max-w-7xl mx-auto px-4 py-6">
          <div className="flex items-center justify-between mb-6">
            <a href="/" className="text-sm text-gray-600">← Home</a>
            <h1 className="text-2xl font-bold text-pink-600">Des Beauty</h1>
          </div>
          <CheckoutSteps currentStep={step} />
          <CheckoutLayout orderSummary={orderSummary}>
            {step === "Information" && (
              <InformationForm
                formData={formData}
                setFormData={setFormData}
                onNext={() => handleNext("Shipping")}
              />
            )}
            {step === "Shipping" && (
              <ShippingMethod
                shipping={shipping}
                setShipping={setShipping}
                onNext={() => handleNext("Payment")}
                onBack={() => handleBack("Information")}
              />
            )}
            {step === "Payment" && (
              <PaymentMethod
                onNext={() => handleNext("Confirm")}
                onBack={() => handleBack("Shipping")}
                customerInfo={formData} // Truyền info từ form
              />
            )}
          </CheckoutLayout>
        </div>
      </div>
    </MainLayout>
  );
};

export default CheckoutPage;