import React from "react";
import { useLocation, useNavigate } from "react-router-dom";

export default function Breadcrumb() {
  const location = useLocation();
  const navigate = useNavigate();

  //Xác định bước hiện tại
  const currentPath = location.pathname;
  const steps = [
    { name: "Information", path: "/checkout" },
    { name: "Shipping", path: "/shipping" },
    { name: "Payment", path: "/payment" },
  ];

  // Tìm index của bước hiện tại
  const currentStepIndex = steps.findIndex((s) => currentPath.startsWith(s.path));

  return (
    <div className="w-full text-sm text-gray-500 my-6 flex px-32">
      {steps.map((step, index) => (
        <React.Fragment key={step.name}>
          {/* Nếu là bước trước → cho phép click quay lại */}
          {index < currentStepIndex ? (
            <button
              onClick={() => navigate(step.path)}
              className="text-pink-500 hover:underline"
            >
              {step.name}
            </button>
          ) : index === currentStepIndex ? (
            <span className="font-medium text-gray-800">{step.name}</span>
          ) : (
            <span className="text-gray-400">{step.name}</span>
          )}

          {/* Dấu ngăn cách */}
          {index < steps.length - 1 && <span className="mx-1">&gt;</span>}
        </React.Fragment>
      ))}
    </div>
  );
}
