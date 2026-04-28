import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { CartProvider } from './context/CartContext.tsx';
import { PaymentProvider } from './context/PaymentContext.tsx';
import { ToastProvider } from './context/ToastContext.tsx';
import App from './App.jsx'
import "./index.css";

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <CartProvider>
      <PaymentProvider>
        <ToastProvider>
          <App />
        </ToastProvider>
      </PaymentProvider>
    </CartProvider>
  </StrictMode>,
)
