import { api } from "./axios.js";


// user register
export const registerCustomer = async (data) => {
  const res = await api.post("/auth/register/user", data);
  return res.data;
};

// admin register
export const registerAdmin = async (data) => {
  const res = await api.post("/auth/register/admin", data);
  return res.data;
};

// user and admin login
export const login = async (username, password) => {
  const res = await api.post("/auth/login", { username, password });
  return res.data;
};

// user get the profile information
export const getInformation = async (userId) => {
  const res = await api.get(`/auth/information`, {
    params: { userId }
  });
  return res.data;
};

// user update the profile information
export const updateInformation = async (userId, data) => {
  const res = await api.put(`/auth/update/information?userId=${userId}`, data);
  return res.data;
};

// admin get all user information
export const getAllUsersAdmin = async (page = 0, size = 10, status) => {
  const body = status ? { UserFilter: { status } } : { UserFilter: {} };
  const res = await api.post(`/auth/admin/get/user?page=${page}&size=${size}`, body);
  return res.data;
};

export const isAuthenticated = () => {
  return !!(localStorage.getItem('userId') && localStorage.getItem('token'));
};

