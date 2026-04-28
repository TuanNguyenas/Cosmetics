import { api } from "../api/axios"; 

/**
 * Advertisement Service
 * Xử lý tất cả API calls liên quan đến advertisements
 */

// ==================== CREATE ====================
export const createAdvertisement = async (advertisementData) => {
  const formData = new FormData();
  formData.append("title", advertisementData.title);
  formData.append("productId", advertisementData.productId);
  formData.append("description", advertisementData.description);
  formData.append("startDate", advertisementData.startDate);
  formData.append("endDate", advertisementData.endDate);
  
  if (advertisementData.banner instanceof File) {
    formData.append("banner", advertisementData.banner);
  }

  // Append discount info (optional)
  formData.append("discountType", advertisementData.discountType || "");
  formData.append("discountValue", advertisementData.discountType ? Number(advertisementData.discountValue) || 0 : 0);

  const response = await api.post("/advertisements", formData);
  return response.data;
};

// ==================== GET ALL ====================
export const getAllAdvertisements = async () => {
  const response = await api.get("/advertisements");
  return response.data;
};

// ==================== GET BY STATUS ====================
export const getAdvertisementsByStatus = async (status) => {
  // status: 'active', 'expired', 'scheduled', 'paused'
  const response = await api.get(`/advertisements/status/${status}`);
  return response.data;
};

// ==================== GET BY ID ====================
export const getAdvertisementById = async (id) => {
  const response = await api.get(`/advertisements/${id}`);
  return response.data;
};

// ==================== UPDATE ====================
export const updateAdvertisement = async (id, advertisementData) => {
  const formData = new FormData();
  formData.append("title", advertisementData.title);
  formData.append("productId", advertisementData.productId);
  formData.append("description", advertisementData.description);
  formData.append("startDate", advertisementData.startDate);
  formData.append("endDate", advertisementData.endDate);

  // Banner chỉ gửi khi có file mới
  if (advertisementData.banner instanceof File) {
    formData.append("banner", advertisementData.banner);
  }

  // Append discount info (optional)
  formData.append("discountType", advertisementData.discountType || "");
  formData.append("discountValue", advertisementData.discountType ? Number(advertisementData.discountValue) || 0 : 0);

  const response = await api.put(`/advertisements/${id}`, formData);
  return response.data;
};

// ==================== DELETE ====================
export const deleteAdvertisement = async (id) => {
  const response = await api.delete(`/advertisements/${id}`);
  return response.data;
};

// ==================== GET STATISTICS ====================
export const getStatistics = async () => {
  const response = await api.get("/advertisements/stats");
  return response.data;
};

// ==================== INCREMENT VIEWS ====================
export const incrementViews = async (id) => {
  const response = await api.post(`/advertisements/${id}/views`);
  return response.data;
};

// ==================== INCREMENT CLICKS ====================
export const incrementClicks = async (id) => {
  const response = await api.post(`/advertisements/${id}/clicks`);
  return response.data;
};