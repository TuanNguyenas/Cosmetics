
import axios from "axios";

const baseURL =
  (window.location.hostname === "localhost"
    ? "http://localhost:8080/api/v1"
    : "https://cosmeticplatform-c4f7efewd6e7e0bq.southeastasia-01.azurewebsites.net/api/v1");

export const api = axios.create({
  baseURL,
  timeout: 15000,
  headers: {
    "Content-Type": "application/json",
  },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  // Attach role and user-id headers when available so backend can authorize without JWT
  const role = localStorage.getItem('role') || sessionStorage.getItem('role');
  const userId = localStorage.getItem('userId') || sessionStorage.getItem('userId');
  if (role) config.headers['role'] = role;
  if (userId) config.headers['user-id'] = userId;
  if (config.data instanceof FormData) {
    config.headers["Content-Type"] = "multipart/form-data";
  }
  return config;
});

// Response interceptor to handle token expiration
api.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    if (error.response?.status === 401) {
      // Token expired or invalid
      localStorage.removeItem("token");
      // Redirect to login page or show login modal
      window.location.href = "/signin";
    }
    return Promise.reject(error);
  }
);
