import { api } from "./axios.js";

// Cart Service
export const getCartsByCarttoken = async (cartToken) => {
  try {
    const response = await api.get(`/cart-products?cartToken=${cartToken}`);
    return response.data;
  } catch (error) {
    console.error("Error fetching cart products:", error);
    throw error;
  }
};

export const updateCartProductQuantity = async (cartProductId, quantity) => {
  try {
    const response = await api.put(`/cart-products/${cartProductId}?quantity=${quantity}`);
    return response.data;
  } catch (error) {
    console.error("Error updating cart product quantity:", error);
    throw error;
  }
};

// Set unique cart token
export const setCartToken = async () => {
  localStorage.removeItem("cartToken");
  const res = await api.get(`/cart-products/generate-unique-token`);
  const token = res.data;
  localStorage.setItem("cartToken", token);
  console.log("Generated new cart token:", localStorage.getItem("cartToken"));
  return token;
}

// Set user id for cart
export const setUserIdForCart = async (userId, cartToken) => {
  try {
    console.log("Setting user ID for cart:", { userId, cartToken });
    // Send userId and cartToken as request params
    const response = await api.post(`/cart-products/set-user-id?userId=${encodeURIComponent(userId)}&cartToken=${encodeURIComponent(cartToken)}`);
    return response.data;
  } catch (error) {
    console.error("Error setting user ID for cart:", error);
    throw error;
  }
}

// add product to cart
export const addProductToCart = async (userId, cartToken, productId, quantity) => {
  try {
    let token = cartToken;
    
    // If no userId, ensure we have a cartToken
    if (!userId) {
      // if (!token) {
      //   token = await setCartToken();
      // }
      window,location.href = "/signin";
    }
    
    // Proceed if we have either userId or cartToken
    if (token || userId) {
      const response = await api.post(`/cart-products`, {
        userId,
        cartToken: token,
        productId,
        quantity
      });
      return response.data;
    } else {
      throw new Error("Cannot add product to cart: no userId or cartToken available.");
    }
  } catch (error) {
    console.error("Error adding product to cart:", error);
    throw error;
  }
}

// get cart by userId
export const getCartByUserId = async (userId) => {
  const res = await api.get(`/cart-products?userId=${userId}`);
  console.log('getCartByUserId response:', res);
  return res.data;
};

// get product suggestion
export const getProductSuggestions = async () => {
  const res = await api.get(`/products/search?q=a`); // temporary endpoint
  return res.data;
};

// delete cart product
export const deleteCartProduct = async (cartProductId) => {
  try {
    const response = await api.delete(`/cart-products/${cartProductId}`);
    return response.data;
  } catch (error) {
    console.error("Error deleting cart product:", error);
    throw error;
  }
};