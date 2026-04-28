import { api } from './axios.js';

export const getAdminDashboard = async () => {
  const res = await api.get('/admin/dashboard');
  return res.data;
};

// Get all users (for admin)
export const getAllUsers = async (page = 0, size = 10, username) => {
  const params = { page, size };
  if (username && username.trim() !== '') {
    params.username = username.trim();
  }
  const res = await api.get('/admin/users', { params });
  return res.data;
};

// Get user by ID (for admin)
export const getUserById = async (userId) => {
  const res = await api.get(`/admin/users/${userId}`);
  return res.data;
};

// Update user status (ACTIVE / INACTIVE / BANNED)
export const updateUserStatus = async (userId, status) => {
  const res = await api.put(`/admin/users/${userId}/status`, null, {
    params: { status },
  });
  return res.data;
};

// Get all orders (for admin)
export const getAdminOrders = async ({ page = 0, size = 10, status } = {}) => {
  const params = { page, size };
  if (status && status !== 'All') {
    params.status = status;
  }
  const res = await api.get('/admin/orders', { params });
  return res.data;
};

// Update order status (for admin)
export const updateOrderStatus = async (orderId, status) => {
  const res = await api.put(`/admin/orders/${orderId}/status`, null, {
    params: { status },
  });
  return res.data;
};

export default { getAdminDashboard, getAllUsers, getUserById, updateUserStatus, getAdminOrders, updateOrderStatus };
