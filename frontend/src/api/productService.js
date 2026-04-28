import { data } from "react-router-dom";
import { api } from "./axios.js";
import axios from "axios";

// filter service
export const filterProducts = async (filter, page = 0, size = 20) => {
  const res = await api.post(
    `/products/filter?page=${page}&size=${size}`,
    filter
  );
  return res.data;
};

// filter service
export const filterAdminProducts = async (filter, page = 0, size = 20) => {
  const res = await api.post(
    `/products/admin/filter?page=${page}&size=${size}`,
    filter
  );
  return res.data;
};

// get product by product id
export const getProductById = async (id) => {
  const res = await api.get(`/products/product/${id}`);
  return res.data.data;
};
// add new product
export const createProduct = async (data, thumbnailFile) => {
  const formData = new FormData();
  
  // Thêm các field text
  formData.append('name', data.name || '');
  formData.append('description', data.description || '');
  formData.append('brand', data.brand || '');
  formData.append('price', data.price ? String(data.price) : '0');
  formData.append('totalQuantity', data.totalQuantity ? String(data.totalQuantity) : '0');
  formData.append('remainingQuantity', data.remainingQuantity ? String(data.remainingQuantity) : '0');
  formData.append('pendingQuantity', data.pendingQuantity ? String(data.pendingQuantity) : '0');
  
  // Thêm file thumbnail nếu có
  console.log('DEBUG Frontend - thumbnailFile:', thumbnailFile);
  if (thumbnailFile) {
    console.log('DEBUG Frontend - Appending file to FormData:', thumbnailFile.name, thumbnailFile.size);
    formData.append('thumbnailFile', thumbnailFile);
    
    // Kiểm tra xem file có trong FormData không
    console.log('DEBUG Frontend - FormData has thumbnailFile:', formData.has('thumbnailFile'));
    console.log('DEBUG Frontend - FormData get thumbnailFile:', formData.get('thumbnailFile'));
  } else {
    console.log('DEBUG Frontend - No thumbnailFile to append');
  }
  
  // Log tất cả keys trong FormData
  console.log('DEBUG Frontend - FormData keys:');
  for (let key of formData.keys()) {
    const value = formData.get(key);
    console.log(`  ${key}:`, value instanceof File ? `File(${value.name}, ${value.size} bytes)` : value);
  }
  
  // Không set Content-Type header khi gửi FormData
  // Axios sẽ tự động detect FormData và set header với boundary đúng
  const res = await api.post("/products/add", formData);
  return res.data;
};
// update product
export const updateProduct = async (id, data, isFormData = false) => {
  // Khi gửi FormData, không set Content-Type header
  // Axios sẽ tự động detect FormData và set header với boundary đúng
  // Nếu data là FormData, axios sẽ tự động xử lý
  const res = await api.put(`/products/${id}`, data);
  return res.data;
};
// add product option
export const createProductOption = async (data) => {
  const res = await api.post("/products/option/add", data);
  return res.data;
};

// add serial for product option
export const createSerial = async (data) => {
  const res = await api.post("products/serial/add", data);
  return res.data;
};

// get serials by product option id (POST, with pagination, params in URL)
export const getSerials = async (optionId, page = 0, size = 20) => {
  const res = await api.post(
    `/products/serial/all?optionId=${optionId}&page=${page}&size=${size}`
  );
  return res.data;
};

// update serial
export const updateSerial = async (serialId, data) => {
  const res = await api.put(`/products/serial/update/${serialId}`, data);
  return res.data;
};

//update product option
export const updateProductOption = async (data) => {
  const res = await api.put("products/option/update", data);
  return res.data;
};

//Category
//  add new category
export const createCategory = async (data) => {
  const res = await api.post("/categories/add", data);
  return res.data;
};

//update category
export const updateCategory = async (id, data) => {
  const res = await api.put(`categories/${id}/update`, data);
  return res.data;
};

//Warranty
// add  new warranty
export const createWarranty = async (data) => {
  const res = await api.post("/warranties/add");
  return res.data;
};

//update warranty
export const updateWarranty = async (id, data) => {
  const res = await api.put(`warranties/${id}/update`);
  return res.data;
};

//Insurance
//add new insurance
export const createInsurance = async (data) => {
  const res = await api.post("/insurances/add", data);
  return res.data;
};

//update insurance
export const updateInsurance = async (id, data) => {
  const res = await api.put(`insurances/${id}/update`);
  return res.data;
};

//Store
// add new store
export const createStore = async (data) => {
  const res = await api.post("/stores/add", data);
  return res.data;
};

//update store
export const updateStore = async (data) => {
  const res = await api.put(`stores/${id}/update`);
  return res.data;
};

// add product into store
export const addProductIntoStore = async (data) => {
  const res = await api.post("/products/add/store", data);
  return res.data;
};

//Promotion
//add new promotion
export const createPromotion = async (data) => {
  const res = await api.post("/promotions/add", data);
  return res.data;
};

//update promotion
export const updatePromotion = async (id, data) => {
  const res = await api.put(`/promotions/update/promotion/${id}`, data);
  return res.data;
};

// Get all store 
export const getAllStores = async () => {
  const res = await api.get("/stores/all");
  return res.data;
};

// get all brand
export const getAllBrands = async () => {
  const res = await api.get("/products/brand/all");
  if (res.data && Array.isArray(res.data.data)) {
    return res.data.data;
  } else if (Array.isArray(res.data)) {
    return res.data;
  } else {
    return [];
  }
};

// get all promotions
export const getAllPromotions = async () => {
  const res = await api.get("/promotions/all");
  return res.data.data;
};

// Get product details for guest cart
export const getGuestProducts = async (products) => {
  const res = await api.post("/products/guest/product", { products });
  return res.data;
};

// Compare products
export const compareProducts = async (productOptionId) => {
  const res = await api.post("/products/compare", { productOptionId: productOptionId });
  return res.data;
};

// Add this function if not present
export const getSerialsByOptionId = async (optionId) => {
  // Adjust the URL to match your backend API
  return axios.get(`/api/product-options/${optionId}/serials`);
};

// API để lấy danh sách tất cả sản phẩm
export const getAllProducts = async () => {
  try {
    const response = await api.get('/products');
    return response.data;
  } catch (error) {
    console.error('Lỗi khi lấy danh sách sản phẩm:', error);
    throw error;
  }
};

// API để tìm kiếm sản phẩm
export const searchProducts = async (query) => {
  try {
    const response = await api.get(`/products/search?q=${encodeURIComponent(query)}`);
    return response.data.data || response.data;
  } catch (error) {
    console.error('Lỗi khi tìm kiếm sản phẩm:', error);
    throw error;
  }
};

// API để lấy danh sách reviews của sản phẩm
export const getProductReviews = async (productId, page = 0, size = 5) => {
  try {
    const response = await api.get(`/products/reviews/${productId}?page=${page}&size=${size}`);
    return response.data;
  } catch (error) {
    console.error('Lỗi khi lấy danh sách reviews:', error);
    throw error;
  }
};

// API để tạo review cho sản phẩm (multipart/form-data)
export const addProductReview = async (productId, userId, { star, comment, images }) => {
  try {
    const formData = new FormData();
    formData.append('star', star);
    formData.append('comment', comment || '');
    if (images && images.length) {
      Array.from(images).forEach((file) => formData.append('images', file));
    }

    const response = await api.post(`/products/${productId}/user/${userId}`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  } catch (error) {
    console.error('Lỗi khi tạo review:', error);
    throw error;
  }
};
export const getDiscountedProducts = async (page = 0, size = 12) => {
  try {
    const response = await api.get(`/products/discounted?page=${page}&size=${size}`);
    return response.data;
  } catch (error) {
    console.error('Lỗi khi lấy sản phẩm giảm giá:', error);
    throw error;
  }
};