import React, { createContext, useContext, useState, useCallback, ReactNode, useEffect } from 'react';
import { useCartWebSocket } from '../hooks/useCartWebSocket';
import Toast from '../components/Toast/Toast';

// Dynamic imports to handle JS/TS module compatibility
let cartServiceModule: any = null;

// Helper to load cart service module dynamically
const loadCartService = async () => {
  if (!cartServiceModule) {
    cartServiceModule = await import('../api/cartService.js');
  }
  return cartServiceModule;
};

// Define TypeScript interfaces
interface CartItem {
  id: number;
  cartProductId: number;
  name: string;
  image: string;
  price: number;
  quantity: number;
}

interface CartProduct {
  cartProductId: number;
  product: {
    productId: number;
    name: string;
    image?: string;
    price: number;
  };
  quantity: number;
}

interface GetCartProductResponse {
  cartProductId: number;
  quantity: number;
  userId?: number;
  cartToken?: string;
  productId: number;
  name: string;
  thumbnail?: string;
  productPrice: number;
}

interface CartUpdateData {
  type: 'created' | 'updated' | 'deleted';
  cartProductId?: number;
  cart?: Record<string, GetCartProductResponse>;
}

interface CartContextType {
  cartItems: CartItem[];
  cartToken: string | null;
  userId: number | null;
  isConnected: boolean;
  isLoading: boolean;
  updateCartItems: (items: CartItem[]) => void;
  setCartToken: (token: string | null) => void;
  setUserId: (userId: number | null) => void;
  setLoading: (loading: boolean) => void;
  // Cart service methods
  fetchCart: () => Promise<void>;
  addProductToCart: (productId: number, quantity: number) => Promise<void>;
  updateQuantity: (cartProductId: number, newQty: number) => Promise<void>;
  removeItem: (cartProductId: number) => Promise<void>;
  calculateSubtotal: () => number;
  getTotalQuantity: () => number;
}

interface CartProviderProps {
  children: ReactNode;
}

export const CartContext = createContext<CartContextType | undefined>(undefined);

export const CartProvider: React.FC<CartProviderProps> = ({ children }) => {
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [cartToken, setCartToken] = useState<string | null>(
    localStorage.getItem('cartToken') || null
  );
  const [userId, setUserId] = useState<number | null>(
    localStorage.getItem('userId') ? Number(localStorage.getItem('userId')) : null
  );
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error'; isVisible: boolean } | null>(null);

  const showToast = useCallback((message: string, type: 'success' | 'error' = 'success') => {
    setToast({ message, type, isVisible: true });
  }, []);

  const hideToast = useCallback(() => {
    setToast(prev => prev ? { ...prev, isVisible: false } : null);
  }, []);

  // Parse new backend cart data format
  const parseCartData = useCallback((cartData: Record<string, GetCartProductResponse>): CartItem[] => {
    return Object.values(cartData).map(item => ({
      id: item.productId,
      cartProductId: item.cartProductId, 
      name: item.name,
      image: item.thumbnail || "https://dummyimage.com/80x80/daeaf3/333.png&text=No+Image",
      price: item.productPrice,
      quantity: item.quantity
    }));
  }, []);

  const showNotification = useCallback((message: string) => {
    showToast(message, 'success');
  }, [showToast]);

  const refetchCartData = useCallback(async () => {
    if (!cartToken && !userId) {
      console.log('⚠️ No cartToken or userId available, skipping refetch.');
      return;
    }

    try {
      setIsLoading(true);
      console.log('🔄 Refetching cart data...');

      const cartService = await loadCartService();
      let data;
      if (userId) {
        data = await cartService.getCartByUserId(userId);
      } else {
        data = await cartService.getCartsByCarttoken(cartToken);
      }

      // Validate and parse cart data using parseCartData
      if (!data || typeof data !== 'object') {
        console.warn('Invalid cart data received:', data);
        setCartItems([]);
        return;
      }

      // Use parseCartData for consistent parsing
      const parsed = parseCartData(data);
      console.log('✅ Cart data refetched:', parsed.length, 'items');
      setCartItems(parsed);
    } catch (error) {
      console.error('❌ Failed to refetch cart data:', error);
      setCartItems([]);
    } finally {
      setIsLoading(false);
    }
  }, [cartToken, userId, parseCartData]);

  const handleCartItemAdded = useCallback((data: CartUpdateData) => {
    if (data.cart) {
      const parsedCart = parseCartData(data.cart);
      setCartItems(parsedCart);
      console.log('✅ Cart items updated (added):', parsedCart.length, 'items');
      showNotification('Item added to cart!');
    } else {
      // Fallback: refetch cart data if cart field is missing
      console.log('⚠️ Cart data missing in WebSocket message, refetching...');
      refetchCartData();
    }
  }, [parseCartData, showNotification, refetchCartData]);

  const handleCartItemUpdated = useCallback((data: CartUpdateData) => {
    if (data.cart) {
      const parsedCart = parseCartData(data.cart);
      setCartItems(parsedCart);
      console.log('✅ Cart items updated (modified):', parsedCart.length, 'items');
    } else {
      // Fallback: refetch cart data if cart field is missing
      console.log('⚠️ Cart data missing in WebSocket message, refetching...');
      refetchCartData();
    }
  }, [parseCartData, refetchCartData]);

  const handleCartItemRemoved = useCallback((data: CartUpdateData) => {
    if (data.cart) {
      const parsedCart = parseCartData(data.cart);
      setCartItems(parsedCart);
      console.log('✅ Cart items updated (removed):', parsedCart.length, 'items');
      refetchCartData();
    } else {
      // Fallback: refetch cart data if cart field is missing
      console.log('⚠️ Cart data missing in WebSocket message, refetching...');
      refetchCartData();
    }
    // Toast notification is handled by removeItem function to avoid duplicates
  }, [parseCartData, refetchCartData]);

  const handleCartUpdate = useCallback((data: CartUpdateData) => {
    console.log('🔄 Processing cart update:', data.type, data);
  
    setIsLoading(true);
  
    try {
      switch (data.type) {
        case 'created':
          handleCartItemAdded(data);
          break;
        case 'updated':
          handleCartItemUpdated(data);
          break;
        case 'deleted':
          handleCartItemRemoved(data);
          break;
        default:
          console.warn('Unknown cart update type:', data.type);
      }
    } finally {
      setTimeout(() => setIsLoading(false), 100);
    }
  }, [handleCartItemAdded, handleCartItemUpdated, handleCartItemRemoved]);
  
  // Initialize WebSocket connection
  const { isConnected } = useCartWebSocket(cartToken, userId, handleCartUpdate);

  const updateCartItems = useCallback((items: CartItem[]) => {
    setCartItems(items);
  }, []);

  const setLoading = useCallback((loading: boolean) => {
    setIsLoading(loading);
  }, []);

  const handleSetCartToken = useCallback((token: string | null) => {
    setCartToken(token);
    // if (token) {
    //   localStorage.setItem('cartToken', token);
    // } else {
    //   localStorage.removeItem('cartToken');
    // }
  }, []);

  // Cart service methods
  const fetchCart = useCallback(async () => {
    try {
      const token = localStorage.getItem("cartToken");
      const storedUserId = localStorage.getItem("userId");
      if(userId){
        localStorage.removeItem("cartToken");
      }

      if (!token && !storedUserId) {
        return;
      }

      setIsLoading(true);
      handleSetCartToken(token);
      setUserId(storedUserId ? Number(storedUserId) : null);
      
      const cartService = await loadCartService();
      let data;
      if (storedUserId) {
        data = await cartService.getCartByUserId(storedUserId);
      } else {
        data = await cartService.getCartsByCarttoken(token);
      }

      if (data) {
        const parsed = Object.values(data).map((item: any) => ({
          id: item.productId,
          cartProductId: item.cartProductId,
          name: item.name,
          image: item.thumbnail || "https://dummyimage.com/80x80/daeaf3/333.png&text=No+Image",
          price: item.productPrice,
          quantity: item.quantity
        }));
        setCartItems(parsed);
      }
    } catch (err) {
      console.error('❌ Failed to fetch cart data:', err);
    } finally {
      setIsLoading(false);
    }
  }, [handleSetCartToken]);

  const updateQuantity = useCallback(async (cartProductId: number, newQty: number) => {
    // Optimistic update
    const updatedItems = cartItems.map(item => 
      item.cartProductId === cartProductId 
        ? { ...item, quantity: newQty }
        : item
    );
    setCartItems(updatedItems);

    try {
      const cartService = await loadCartService();
      await cartService.updateCartProductQuantity(cartProductId, newQty);
      // WebSocket will handle the final state update from server
    } catch (err) {
      console.error('❌ Failed to update quantity on server:', err);
      // Revert the optimistic update on error
      setCartItems(cartItems);
    }
  }, [cartItems]);

  const removeItem = useCallback(async (cartProductId: number) => {
    try {
      const cartService = await loadCartService();
      await cartService.deleteCartProduct(cartProductId);
      refetchCartData();
      
      showToast('Xóa sản phẩm khỏi giỏ hàng thành công!', 'success');
      
      // WebSocket will handle the final state update from server
    } catch (err) {
      console.error('❌ Failed to delete cart product on server:', err);
      showToast('Xóa sản phẩm khỏi giỏ hàng thất bại', 'error');
    }
  }, [showToast, refetchCartData]);

  const calculateSubtotal = useCallback(() => {
    return cartItems.reduce((total, p) => total + (p.price * p.quantity), 0);
  }, [cartItems]);

  const getTotalQuantity = useCallback(() => {
    return cartItems.reduce((total, p) => total + p.quantity, 0);
  }, [cartItems]);

  const addProductToCart = useCallback(async (productId: number, quantity: number) => {
    try {
      setIsLoading(true);
      
      const cartService = await loadCartService();
      const currentUserId = userId || (localStorage.getItem('userId') ? Number(localStorage.getItem('userId')) : null);
      const currentCartToken = cartToken || localStorage.getItem('cartToken');

      if(!currentUserId){
        window.location.href = "/signin";
        return;
      }
      else{
        await cartService.addProductToCart(currentUserId, null, productId, quantity);
      }

      // WebSocket will handle the cart update automatically
      showToast('Thêm sản phẩm vào giỏ hàng thành công!', 'success');

      refetchCartData(); // Optional: force refetch to sync state

      
    } catch (error) {
      console.error('❌ Failed to add product to cart:', error);
      showToast('Thêm sản phẩm vào giỏ hàng thất bại', 'error');
      throw error;
    } finally {
      setIsLoading(false);
    }
  }, [userId, cartToken, handleSetCartToken, showToast]);

  const value: CartContextType = {
    cartItems,
    cartToken,
    userId,
    isConnected,
    isLoading,
    updateCartItems,
    setCartToken: handleSetCartToken,
    setUserId,
    setLoading,
    fetchCart,
    addProductToCart,
    updateQuantity,
    removeItem,
    calculateSubtotal,
    getTotalQuantity,
  };

  return (
    <CartContext.Provider value={value}>
      {children}
      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          isVisible={toast.isVisible}
          onClose={hideToast}
        />
      )}
    </CartContext.Provider>
  );
};

export const useCart = (): CartContextType => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};