import React, { createContext, useContext, useState, useCallback, ReactNode, useEffect } from 'react';
import { paymentService } from '../api/paymentService.js';

// Define API Response interfaces
interface ApiResponse<T = any> {
  success: boolean;
  message: string;
  data?: T;
}

// Define TypeScript interfaces
interface PaymentMethod {
  id?: string; // For backward compatibility
  method?: string; // Enum value from backend (CASH_ON_DELIVERY, E_WALLET, BANK_CARD)
  name?: string;
  displayName?: string; // From backend
  type?: 'CASH' | 'CREDIT_CARD' | 'MOMO' | 'ZALO_PAY' | 'CASH_ON_DELIVERY' | 'E_WALLET' | 'BANK_CARD';
  description?: string;
  icon?: string;
  isActive?: boolean;
  processingFee?: number;
  processingFeeType?: 'FIXED' | 'PERCENTAGE';
  transactionFee?: number; // From backend
}

interface PaymentCalculation {
  subtotal: number;
  processingFee: number;
  total: number;
  paymentMethod: string;
}

interface OrderItem {
  productId: number;
  quantity: number;
  price: number;
}

interface ShippingAddress {
  fullName: string;
  phoneNumber: string;
  address: string;
  city: string;
  district: string;
  ward: string;
  postalCode?: string;
}

interface CreateOrderData {
  paymentMethod: string;
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  shippingAddress: string;
  cartToken?: string;
  userId?: number;
  notes?: string;
}

interface Order {
  orderId: number;
  orderNumber: string;
  userId?: number;
  cartToken?: string;
  status: string;
  paymentMethod: string;
  subtotal: number;
  processingFee: number;
  shippingFee: number;
  total: number;
  shippingAddress: ShippingAddress;
  items: OrderItem[];
  createdAt: string;
  updatedAt: string;
}

interface PaymentContextType {
  // State
  paymentMethods: PaymentMethod[];
  selectedPaymentMethod: string | null;
  paymentCalculation: PaymentCalculation | null;
  currentOrder: Order | null;
  userOrders: Order[];
  isLoading: boolean;
  error: string | null;

  // Actions
  fetchPaymentMethods: () => Promise<void>;
  selectPaymentMethod: (methodId: string) => void;
  calculatePayment: (items: OrderItem[], paymentMethod: string) => Promise<void>;
  createOrder: (orderData: CreateOrderData) => Promise<Order>;
  fetchOrderById: (orderId: number) => Promise<void>;
  fetchOrderByNumber: (orderNumber: string) => Promise<void>;
  fetchUserOrders: (userId: number) => Promise<void>;
  updateOrderStatus: (orderId: number, status: string) => Promise<void>;
  clearError: () => void;
  clearCurrentOrder: () => void;
}

interface PaymentProviderProps {
  children: ReactNode;
}

export const PaymentContext = createContext<PaymentContextType | undefined>(undefined);

export const PaymentProvider: React.FC<PaymentProviderProps> = ({ children }) => {
  // State management
  const [paymentMethods, setPaymentMethods] = useState<PaymentMethod[]>([]);
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState<string | null>(null);
  const [paymentCalculation, setPaymentCalculation] = useState<PaymentCalculation | null>(null);
  const [currentOrder, setCurrentOrder] = useState<Order | null>(null);
  const [userOrders, setUserOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  // Helper function to handle errors
  const handleError = useCallback((error: any, defaultMessage: string) => {
    const errorMessage = error?.response?.data?.message || error?.message || defaultMessage;
    setError(errorMessage);
    console.error('Payment Error:', error);
  }, []);

  // Fetch available payment methods
  const fetchPaymentMethods = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    
    try {
      const response = await paymentService.getPaymentMethods() as unknown as ApiResponse<PaymentMethod[]>;
      
      if (response && response.success) {
        // Transform backend data to match our interface
        const transformedMethods = (response.data || []).map((method: any) => ({
          // Use method enum as ID if available, fallback to existing id
          id: method.method || method.id,
          method: method.method || method.id,
          name: method.displayName || method.name,
          displayName: method.displayName || method.name,
          type: method.method || method.type,
          description: method.description || '',
          isActive: method.isActive !== false, // Default to true if not specified
          transactionFee: method.transactionFee || method.processingFee || 0,
          processingFee: method.processingFee || method.transactionFee || 0,
          processingFeeType: method.processingFeeType || 'FIXED'
        }));
        
        setPaymentMethods(transformedMethods);
        
        // Auto-select the first active payment method if none selected
        if (!selectedPaymentMethod && transformedMethods.length > 0) {
          const firstActive = transformedMethods.find((method: PaymentMethod) => method.isActive);
          if (firstActive) {
            const methodId = firstActive.id || firstActive.method;
            setSelectedPaymentMethod(methodId);
          }
        }
      } else {
        throw new Error((response as any)?.message || 'Failed to fetch payment methods');
      }
    } catch (error) {
      handleError(error, 'Failed to fetch payment methods');
    } finally {
      setIsLoading(false);
    }
  }, [selectedPaymentMethod, handleError]);

  // Select payment method
  const selectPaymentMethod = useCallback((methodId: string) => {
    // Handle both old format (id) and new format (method)
    const method = paymentMethods.find(m => 
      (m.id === methodId) || 
      (m.method === methodId) ||
      ((m as any).method === methodId)
    );
    
    if (method && method.isActive !== false) { // Allow undefined isActive to be treated as true
      setSelectedPaymentMethod(methodId);
      setError(null);
    } else {
      setError('Selected payment method is not available');
    }
  }, [paymentMethods]);

  // Calculate payment with fees
  const calculatePayment = useCallback(async (items: OrderItem[], paymentMethod: string) => {
    if (!items || items.length === 0) {
      setError('No items to calculate payment for');
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const response = await paymentService.calculatePayment(items, paymentMethod) as unknown as ApiResponse<PaymentCalculation>;
      
      if (response && response.success) {
        setPaymentCalculation(response.data || null);
      } else {
        throw new Error((response as any)?.message || 'Failed to calculate payment');
      }
    } catch (error) {
      handleError(error, 'Failed to calculate payment');
      setPaymentCalculation(null);
    } finally {
      setIsLoading(false);
    }
  }, [handleError]);

  // Create a new order
  const createOrder = useCallback(async (orderData: CreateOrderData): Promise<Order> => {
    setIsLoading(true);
    setError(null);

    try {
      // Get cartToken and userId from localStorage/sessionStorage if not provided
      let cartToken = orderData.cartToken;
      let userId = orderData.userId;
      if (!cartToken) {
        cartToken = localStorage.getItem('cartToken') || sessionStorage.getItem('cartToken') || undefined;
      }
      if (!userId) {
        const storedUserId = localStorage.getItem('userId') || sessionStorage.getItem('userId');
        userId = storedUserId ? Number(storedUserId) : undefined;
      }

      // Build request body according to API docs
      const requestBody: any = {
        paymentMethod: orderData.paymentMethod,
        customerName: orderData.customerName,
        customerPhone: orderData.customerPhone,
        customerEmail: orderData.customerEmail,
        shippingAddress: orderData.shippingAddress,
        notes: orderData.notes || undefined,
      };
      if (userId) {
        requestBody.userId = userId;
      } else if (cartToken) {
        requestBody.cartToken = cartToken;
      }

      const response = await paymentService.createOrder(requestBody) as unknown as ApiResponse<Order>;

      if (response && response.success && response.data) {
        const order = response.data;
        setCurrentOrder(order);
        return order;
      } else {
        throw new Error((response as any)?.message || 'Failed to create order');
      }
    } catch (error) {
      handleError(error, 'Failed to create order');
      throw error;
    } finally {
      setIsLoading(false);
    }
  }, [handleError]);

  // Fetch order by ID
  const fetchOrderById = useCallback(async (orderId: number) => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await paymentService.getOrderById(orderId) as unknown as ApiResponse<Order>;
      
      if (response && response.success && response.data) {
        setCurrentOrder(response.data);
      } else {
        throw new Error((response as any)?.message || 'Failed to fetch order');
      }
    } catch (error) {
      handleError(error, 'Failed to fetch order');
    } finally {
      setIsLoading(false);
    }
  }, [handleError]);

  // Fetch order by order number
  const fetchOrderByNumber = useCallback(async (orderNumber: string) => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await paymentService.getOrderByNumber(orderNumber) as unknown as ApiResponse<Order>;
      
      if (response && response.success && response.data) {
        setCurrentOrder(response.data);
      } else {
        throw new Error((response as any)?.message || 'Failed to fetch order');
      }
    } catch (error) {
      handleError(error, 'Failed to fetch order');
    } finally {
      setIsLoading(false);
    }
  }, [handleError]);

  // Fetch user orders
  const fetchUserOrders = useCallback(async (userId: number) => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await paymentService.getOrdersByUserId(userId) as unknown as ApiResponse<Order[]>;
      
      if (response && response.success) {
        setUserOrders(response.data || []);
      } else {
        throw new Error((response as any)?.message || 'Failed to fetch user orders');
      }
    } catch (error) {
      handleError(error, 'Failed to fetch user orders');
    } finally {
      setIsLoading(false);
    }
  }, [handleError]);

  // Update order status (admin only)
  const updateOrderStatus = useCallback(async (orderId: number, status: string) => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await paymentService.updateOrderStatus(orderId, status) as unknown as ApiResponse<Order>;
      
      if (response && response.success && response.data) {
        setCurrentOrder(response.data);
        
        // Update the order in userOrders list if it exists
        setUserOrders(prevOrders => 
          prevOrders.map(order => 
            order.orderId === orderId 
              ? { ...order, status, updatedAt: new Date().toISOString() }
              : order
          )
        );
      } else {
        throw new Error((response as any)?.message || 'Failed to update order status');
      }
    } catch (error) {
      handleError(error, 'Failed to update order status');
    } finally {
      setIsLoading(false);
    }
  }, [handleError]);

  // Clear error
  const clearError = useCallback(() => {
    setError(null);
  }, []);

  // Clear current order
  const clearCurrentOrder = useCallback(() => {
    setCurrentOrder(null);
  }, []);

  // Load payment methods on mount
  useEffect(() => {
    fetchPaymentMethods();
  }, [fetchPaymentMethods]);

  // Context value
  const value: PaymentContextType = {
    // State
    paymentMethods,
    selectedPaymentMethod,
    paymentCalculation,
    currentOrder,
    userOrders,
    isLoading,
    error,

    // Actions
    fetchPaymentMethods,
    selectPaymentMethod,
    calculatePayment,
    createOrder,
    fetchOrderById,
    fetchOrderByNumber,
    fetchUserOrders,
    updateOrderStatus,
    clearError,
    clearCurrentOrder,
  };

  return (
    <PaymentContext.Provider value={value}>
      {children}
    </PaymentContext.Provider>
  );
};

// Custom hook to use payment context
export const usePayment = (): PaymentContextType => {
  const context = useContext(PaymentContext);
  if (!context) {
    throw new Error('usePayment must be used within a PaymentProvider');
  }
  return context;
};

export default PaymentProvider;