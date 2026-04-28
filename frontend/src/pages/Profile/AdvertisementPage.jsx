import React, { useState, useEffect } from 'react';
import AdminSidebar from '../../components/Layout/AdminSidebar';
import AdminNavbar from '../../components/Layout/AdminNavbar';
import '../../components/Layout/AdminLayout.css';
import { Calendar, Eye, MousePointer, Pencil, Trash2, FolderOpen, Loader2, AlertCircle } from 'lucide-react';
import { api } from '../../api/axios';
import {
  createAdvertisement,
  getAllAdvertisements,
  getAdvertisementsByStatus,
  updateAdvertisement,
  deleteAdvertisement,
  getStatistics
} from '../../api/advertisementService';

const AdvertisementPage = () => {
  const [activeTab, setActiveTab] = useState('all');
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [editingId, setEditingId] = useState(null);

  const [formData, setFormData] = useState({
    title: '',
    productId: '',
    description: '',
    startDate: '',
    endDate: '',
    banner: null,
    discountType: '',      // 'PERCENTAGE' hoặc 'FIXED_AMOUNT'
    discountValue: '' 
  });

  const [advertisements, setAdvertisements] = useState([]);
  const [products, setProducts] = useState([]); // Fetch từ product API
  const [stats, setStats] = useState({
    total: 0,
    active: 0,
    views: 0,
    clicks: 0
  });

  // Fetch products để populate dropdown
  useEffect(() => {
    fetchProducts();
  }, []);

  // Fetch advertisements khi component mount hoặc tab thay đổi
  useEffect(() => {
    fetchAdvertisements();
  }, [activeTab]);

  // Fetch statistics
  useEffect(() => {
    fetchStats();
  }, [advertisements]);

const fetchProducts = async () => {
  try {
    const response = await api.get('/products');
    console.log('Products response:', response.data); // Debug để xem structure
    
    // Backend trả về ApiResponse với structure: { message: "success", data: [...] }
    const productList = response.data.data || response.data || [];
    console.log('First product:', productList[0]);
    // Đảm bảo là array
    if (Array.isArray(productList)) {
      setProducts(productList);
    } else {
      console.error('Products is not an array:', productList);
      setProducts([]);
    }
  } catch (err) {
    console.error('Error fetching products:', err);
    setError('Failed to load products');
    setProducts([]); // Set empty array khi error
  }
};

  const fetchAdvertisements = async () => {
    setLoading(true);
    setError(null);
    try {
      let data;
      if (activeTab === 'all') {
        data = await getAllAdvertisements();
      } else {
        data = await getAdvertisementsByStatus(activeTab);
      }
      setAdvertisements(data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load advertisements');
      console.error('Error fetching advertisements:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      const data = await getStatistics();
      setStats(data);
    } catch (err) {
      console.error('Error fetching statistics:', err);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleFileSelect = (e) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      
      // Validate file type
      if (!file.type.startsWith('image/')) {
        setError('Please select an image file');
        return;
      }
      
      // Validate file size (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        setError('Image size must be less than 5MB');
        return;
      }
      
      setFormData(prev => ({ ...prev, banner: file }));
    }
  };

  const validateForm = () => {
    if (!formData.title.trim()) {
      setError('Advertisement title is required');
      return false;
    }
    if (!formData.productId) {
      setError('Please select a product');
      return false;
    }
    if (!formData.description.trim()) {
      setError('Description is required');
      return false;
    }
    if (!formData.startDate) {
      setError('Start date is required');
      return false;
    }
    if (!formData.endDate) {
      setError('End date is required');
      return false;
    }
    if (new Date(formData.startDate) > new Date(formData.endDate)) {
      setError('End date must be after start date');
      return false;
    }
    if (!editingId && !formData.banner) {
      setError('Please upload a banner image');
      return false;
    }
    return true;
  };

const handleSubmit = async () => {
  setError(null);
  setSuccess(null);

  if (!validateForm()) return;

  setSubmitting(true);

  try {
    // Chuẩn bị dữ liệu
    const adData = {
      title: formData.title,
      productId: formData.productId,
      description: formData.description,
      startDate: formData.startDate,
      endDate: formData.endDate,
      banner: formData.banner, // có thể null khi update
      discountType: formData.discountType,
      discountValue: formData.discountValue
    };

    if (editingId) {
      // Update advertisement
      await updateAdvertisement(editingId, adData);
      setSuccess("Advertisement updated successfully!");
      setEditingId(null);
    } else {
      // Create new advertisement
      await createAdvertisement(adData);
      setSuccess("Advertisement created successfully!");
    }

    resetForm();
    fetchAdvertisements();
    fetchStats();

    setTimeout(() => setSuccess(null), 3000);
  } catch (err) {
    setError(err.response?.data?.message || "Failed to save advertisement");
    console.error("Error saving advertisement:", err);
  } finally {
    setSubmitting(false);
  }
};

// Edit advertisement
const handleEdit = (ad) => {
  setEditingId(ad.id);
  setFormData({
    title: ad.title,
    productId: ad.productId,
    description: ad.description,
    startDate: ad.startDate,
    endDate: ad.endDate,
    banner: null, // user sẽ upload file mới nếu muốn
    discountType: ad.discountType || '',
    discountValue: ad.discountValue || ''
  });
  window.scrollTo({ top: 0, behavior: 'smooth' });
};

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this advertisement?')) {
      return;
    }

    try {
      await deleteAdvertisement(id);
      setSuccess('Advertisement deleted successfully!');
      fetchAdvertisements();
      fetchStats();
      setTimeout(() => setSuccess(null), 3000);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to delete advertisement');
      console.error('Error deleting advertisement:', err);
    }
  };

  const resetForm = () => {
    setFormData({
      title: '',
      productId: '',
      description: '',
      startDate: '',
      endDate: '',
      banner: null
    });
    setEditingId(null);
    setError(null);
    // Reset file input
    const fileInput = document.getElementById('banner-upload');
    if (fileInput) fileInput.value = '';
  };

  const getStatusBadge = (status) => {
    const badges = {
      active: 'bg-green-100 text-green-600',
      expired: 'bg-red-100 text-red-600',
      scheduled: 'bg-blue-100 text-blue-600',
      paused: 'bg-gray-100 text-gray-600'
    };
    return badges[status] || 'bg-gray-100 text-gray-600';
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-GB', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    });
  };

  const filteredAds = advertisements;

  return (
    <div className="al-shell">
      <AdminSidebar />
      <div className="al-main">
        <AdminNavbar />
        <div className="al-content">
          <div className="bg-gradient-to-br from-pink-50 via-pink-100 to-pink-50 p-6">
            
            {/* Notification Messages */}
            {error && (
              <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg flex items-start gap-2">
                <AlertCircle className="text-red-500 flex-shrink-0 mt-0.5" size={20} />
                <div className="flex-1">
                  <p className="text-sm text-red-800">{error}</p>
                </div>
                <button onClick={() => setError(null)} className="text-red-500 hover:text-red-700">
                  ×
                </button>
              </div>
            )}

            {success && (
              <div className="mb-4 p-4 bg-green-50 border border-green-200 rounded-lg flex items-start gap-2">
                <div className="w-5 h-5 rounded-full bg-green-500 flex items-center justify-center flex-shrink-0 mt-0.5">
                  <span className="text-white text-xs">✓</span>
                </div>
                <div className="flex-1">
                  <p className="text-sm text-green-800">{success}</p>
                </div>
                <button onClick={() => setSuccess(null)} className="text-green-500 hover:text-green-700">
                  ×
                </button>
              </div>
            )}

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
              <div className="bg-white rounded-2xl p-6 shadow-sm">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-sm text-gray-600 mb-2">Total Advertisements</p>
                    <p className="text-3xl font-bold text-gray-800">{stats.total}</p>
                  </div>
                  <div className="bg-gradient-to-br from-pink-400 to-pink-500 p-3 rounded-xl">
                    <FolderOpen className="text-white" size={24} />
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-2xl p-6 shadow-sm">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-sm text-gray-600 mb-2">Active Ads</p>
                    <p className="text-3xl font-bold text-gray-800">{stats.active}</p>
                  </div>
                  <div className="bg-gradient-to-br from-pink-400 to-pink-500 p-3 rounded-xl">
                    <FolderOpen className="text-white" size={24} />
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-2xl p-6 shadow-sm">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-sm text-gray-600 mb-2">Total Views</p>
                    <p className="text-3xl font-bold text-gray-800">{stats.views}</p>
                  </div>
                  <div className="bg-gradient-to-br from-pink-400 to-pink-500 p-3 rounded-xl">
                    <Eye className="text-white" size={24} />
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-2xl p-6 shadow-sm">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-sm text-gray-600 mb-2">Total Clicks</p>
                    <p className="text-3xl font-bold text-gray-800">{stats.clicks}</p>
                  </div>
                  <div className="bg-gradient-to-br from-pink-400 to-pink-500 p-3 rounded-xl">
                    <MousePointer className="text-white" size={24} />
                  </div>
                </div>
              </div>
            </div>

            {/* Main Content */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Add/Edit Advertisement Form */}
              <div className="bg-white rounded-2xl p-6 shadow-sm">
                <h2 className="text-xl font-bold text-gray-800 mb-6">
                  {editingId ? 'Edit Advertisement' : 'Add New Advertisement'}
                </h2>
                
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm text-gray-700 mb-2">
                        Advertisement title <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="text"
                        name="title"
                        value={formData.title}
                        onChange={handleInputChange}
                        placeholder="50% Off Everything"
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-400"
                      />
                    </div>

                    <div>
                      <label className="block text-sm text-gray-700 mb-2">
                        Advertised product <span className="text-red-500">*</span>
                      </label>
                      <select
                        name="productId"
                        value={formData.productId}
                        onChange={handleInputChange}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-400 text-gray-700"
                      >
                        <option value="">Select product</option>
                        {Array.isArray(products) && products.map(product => (
                          <option key={product.productId} value={product.productId}>
                            {product.name}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm text-gray-700 mb-2">
                      Advertisement description <span className="text-red-500">*</span>
                    </label>
                    <textarea
                      name="description"
                      value={formData.description}
                      onChange={handleInputChange}
                      placeholder="Enter a detailed description of your advertisement ..."
                      rows={4}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-400 resize-none"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm text-gray-700 mb-2">
                        Start Date <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="date"
                        name="startDate"
                        value={formData.startDate}
                        onChange={handleInputChange}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-400"
                      />
                    </div>

                    <div>
                      <label className="block text-sm text-gray-700 mb-2">
                        End Date <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="date"
                        name="endDate"
                        value={formData.endDate}
                        onChange={handleInputChange}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-400"
                      />
                    </div>
                  </div>
                  {/* ✅ THÊM PHẦN NÀY - Discount Section */}
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm text-gray-700 mb-2">
                        Discount Type
                      </label>
                      <select
                        name="discountType"
                        value={formData.discountType}
                        onChange={handleInputChange}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-400 text-gray-700"
                      >
                        <option value="">No Discount</option>
                        <option value="PERCENTAGE">Percentage (%)</option>
                        <option value="FIXED_AMOUNT">Fixed Amount (đ)</option>
                      </select>
                    </div>

                    {formData.discountType && (
                      <div>
                        <label className="block text-sm text-gray-700 mb-2">
                          Discount Value
                        </label>
                        <input
                          type="number"
                          name="discountValue"
                          value={formData.discountValue}
                          onChange={handleInputChange}
                          placeholder={formData.discountType === 'PERCENTAGE' ? 'e.g. 20' : 'e.g. 50000'}
                          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-400"
                        />
                        <p className="text-xs text-gray-500 mt-1">
                          {formData.discountType === 'PERCENTAGE' 
                            ? 'Enter percentage (0-100)'
                            : 'Enter amount in VND'}
                        </p>
                      </div>
                    )}
                  </div>
                  {/* ✅ KẾT THÚC PHẦN THÊM */}
                  <div>
                    <label className="block text-sm text-gray-700 mb-2">
                      Upload advertisement banner {!editingId && <span className="text-red-500">*</span>}
                    </label>
                    <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center">
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleFileSelect}
                        className="hidden"
                        id="banner-upload"
                      />
                      <label htmlFor="banner-upload" className="cursor-pointer">
                        <div className="flex flex-col items-center">
                          <div className="bg-gray-100 p-3 rounded-full mb-2">
                            <svg className="w-6 h-6 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                            </svg>
                          </div>
                          <p className="text-sm text-gray-500">
                            {formData.banner ? formData.banner.name : editingId ? 'Upload new banner (optional)' : 'Select Banner'}
                          </p>
                          <p className="text-xs text-gray-400 mt-1">Max 5MB, Image files only</p>
                        </div>
                      </label>
                    </div>
                  </div>

                  <div className="flex justify-end gap-3 pt-4">
                    <button
                      onClick={resetForm}
                      disabled={submitting}
                      className="px-6 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={handleSubmit}
                      disabled={submitting}
                      className="px-6 py-2 bg-gradient-to-r from-pink-400 to-pink-500 text-white rounded-lg hover:from-pink-500 hover:to-pink-600 transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                    >
                      {submitting && <Loader2 className="animate-spin" size={16} />}
                      {submitting ? 'Saving...' : editingId ? 'Update' : 'Confirm'}
                    </button>
                  </div>
                </div>
              </div>

              {/* My Advertisements List */}
              <div className="bg-white rounded-2xl p-6 shadow-sm">
                <h2 className="text-xl font-bold text-gray-800 mb-6">My Advertisements</h2>

                {/* Tabs */}
                <div className="flex gap-2 mb-6">
                  <button
                    onClick={() => setActiveTab('all')}
                    className={`px-4 py-2 rounded-lg transition ${
                      activeTab === 'all'
                        ? 'bg-gradient-to-r from-pink-400 to-pink-500 text-white'
                        : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                    }`}
                  >
                    All ({stats.total})
                  </button>
                  <button
                    onClick={() => setActiveTab('active')}
                    className={`px-4 py-2 rounded-lg transition ${
                      activeTab === 'active'
                        ? 'bg-gradient-to-r from-pink-400 to-pink-500 text-white'
                        : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                    }`}
                  >
                    Active ({stats.active})
                  </button>
                  <button
                    onClick={() => setActiveTab('expired')}
                    className={`px-4 py-2 rounded-lg transition ${
                      activeTab === 'expired'
                        ? 'bg-gradient-to-r from-pink-400 to-pink-500 text-white'
                        : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                    }`}
                  >
                    Expired
                  </button>
                </div>

                {/* Loading State */}
                {loading ? (
                  <div className="flex items-center justify-center py-12">
                    <Loader2 className="animate-spin text-pink-500" size={32} />
                  </div>
                ) : filteredAds.length === 0 ? (
                  <div className="text-center py-12">
                    <FolderOpen className="mx-auto text-gray-300 mb-3" size={48} />
                    <p className="text-gray-500">No advertisements found</p>
                  </div>
                ) : (
                  <div className="space-y-4 max-h-[600px] overflow-y-auto">
                    {filteredAds.map(ad => (
                      <div key={ad.id} className="border border-gray-200 rounded-xl p-4 hover:shadow-md transition">
                        <div className="flex gap-4">
                          <img
                            src={ad.bannerUrl || 'https://via.placeholder.com/80'}
                            alt={ad.title}
                            className="w-20 h-20 rounded-lg object-cover flex-shrink-0"
                          />
                          <div className="flex-1 min-w-0">
                            <div className="flex items-start justify-between mb-2">
                              <h3 className="font-semibold text-gray-800 truncate">{ad.title}</h3>
                              <span className={`px-3 py-1 rounded-full text-xs font-medium whitespace-nowrap ml-2 ${getStatusBadge(ad.status)}`}>
                                {ad.status.charAt(0).toUpperCase() + ad.status.slice(1)}
                              </span>
                            </div>
                            <p className="text-sm text-gray-600 mb-3 line-clamp-2">{ad.description}</p>
                            <div className="flex items-center gap-4 text-xs text-gray-500">
                              <div className="flex items-center gap-1">
                                <Calendar size={14} />
                                <span>{formatDate(ad.startDate)} - {formatDate(ad.endDate)}</span>
                              </div>
                              <div className="flex items-center gap-1">
                                <Eye size={14} />
                                <span>{ad.views || 0}</span>
                              </div>
                              <div className="flex items-center gap-1">
                                <MousePointer size={14} />
                                <span>{ad.clicks || 0}</span>
                              </div>
                            </div>
                          </div>
                          <div className="flex gap-2 flex-shrink-0">
                            <button 
                              onClick={() => handleEdit(ad)}
                              className="p-2 hover:bg-gray-100 rounded-lg transition"
                              title="Edit"
                            >
                              <Pencil size={18} className="text-gray-600" />
                            </button>
                            <button 
                              onClick={() => handleDelete(ad.id)}
                              className="p-2 hover:bg-red-50 rounded-lg transition"
                              title="Delete"
                            >
                              <Trash2 size={18} className="text-red-600" />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdvertisementPage;