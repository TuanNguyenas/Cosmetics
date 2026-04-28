import { api } from "./axios";

const getOrdersBaseURL = () => {
  // Sử dụng baseURL từ axios config để đảm bảo port đúng
  return api.defaults.baseURL;
};

export async function getUserOrders(userId, { page = 0, size = 10, status } = {}) {
  if (!userId) throw new Error("Missing userId");
  const params = { page, size };
  if (status) params.status = status;
  const { data } = await api.get(`/orders/user/${userId}/orders`, { params });
  return data;
}

export async function getOrders({ page = 0, size = 10, status } = {}) {
  const params = { page, size };
  if (status && status !== "All") {
    params.status = status;
  }
  const { data } = await api.get("/orders", {
    params,
    baseURL: getOrdersBaseURL(),
  });
  return data;
}

export async function updateOrderStatus(orderId, status) {
  if (!orderId || !status) throw new Error("Missing orderId or status");
  const { data } = await api.put(`/orders/${orderId}/status`, null, {
    params: { status },
    baseURL: getOrdersBaseURL(),
  });
  return data;
}

