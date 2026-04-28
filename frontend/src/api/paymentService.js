import { api } from "./axios.js";

/**
 * Payment Service
 * Handles all payment-related API calls
 */
class PaymentService {
  /**
   * Get all available payment methods
   * @returns {Promise<Array>} List of payment methods
   */
  async getPaymentMethods() {
    try {
      const response = await api.get("/payment/methods");
      return response.data;
    } catch (error) {
      console.error("Error fetching payment methods:", error);
      throw error;
    }
  }

  /**
   * Calculate payment details including fees
   * @param {Array} items - Cart items
   * @param {string} paymentMethod - Selected payment method
   * @returns {Promise<Object>} Payment calculation response
   */
  async calculatePayment(items, paymentMethod) {
    try {
      const response = await api.post("/payment/calculate", {
        items,
        paymentMethod
      });
      return response.data;
    } catch (error) {
      console.error("Error calculating payment:", error);
      throw error;
    }
  }

  /**
   * Create a new order
   * @param {Object} orderData - Order creation data
   * @returns {Promise<Object>} Created order response
   */
  async createOrder(orderData) {
    try {
      const response = await api.post("/payment/orders", orderData);
      return response.data;
    } catch (error) {
      console.error("Error creating order:", error);
      throw error;
    }
  }

  /**
   * Get order by ID
   * @param {number} orderId - Order ID
   * @returns {Promise<Object>} Order details
   */
  async getOrderById(orderId) {
    try {
      const response = await api.get(`/payment/orders/${orderId}`);
      return response.data;
    } catch (error) {
      console.error("Error fetching order by ID:", error);
      throw error;
    }
  }

  /**
   * Get order by order number
   * @param {string} orderNumber - Order number
   * @returns {Promise<Object>} Order details
   */
  async getOrderByNumber(orderNumber) {
    try {
      const response = await api.get(`/payment/orders/number/${orderNumber}`);
      return response.data;
    } catch (error) {
      console.error("Error fetching order by number:", error);
      throw error;
    }
  }

  /**
   * Get orders by user ID
   * @param {number} userId - User ID
   * @returns {Promise<Array>} List of user orders
   */
  async getOrdersByUserId(userId) {
    try {
      const response = await api.get(`/payment/orders/user/${userId}`);
      return response.data;
    } catch (error) {
      console.error("Error fetching orders by user ID:", error);
      throw error;
    }
  }

  /**
   * Update order status (for admin)
   * @param {number} orderId - Order ID
   * @param {string} status - New order status
   * @returns {Promise<Object>} Updated order
   */
  async updateOrderStatus(orderId, status) {
    try {
      const response = await api.patch(`/payment/orders/${orderId}/status`, null, {
        params: { status }
      });
      return response.data;
    } catch (error) {
      console.error("Error updating order status:", error);
      throw error;
    }
  }
}

// Export a singleton instance
export const paymentService = new PaymentService();
export default paymentService;