import React from "react";

const steps = ["Information", "Shipping", "Payment"];

const CheckoutSteps = ({ currentStep }) => {
  return (
    <div className="flex items-center justify-center md:justify-start mb-8 text-sm text-gray-500">
      {steps.map((step, index) => (
        <React.Fragment key={step}>
          <span
            className={`${
              steps.indexOf(currentStep) >= index ? "text-pink-600 font-medium" : "text-gray-400"
            }`}
          >
            {step}
          </span>
          {index < steps.length - 1 && <span className="mx-2">→</span>}
        </React.Fragment>
      ))}
    </div>
  );
};

export default CheckoutSteps;