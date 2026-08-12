import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Products
export const getProducts = () => api.get('/products');
export const getProduct = (id) => api.get(`/products/${id}`);
export const createProduct = (data) => api.post('/products', data);
export const updateProduct = (id, data) => api.put(`/products/${id}`, data);
export const deleteProduct = (id, adminEmail) => api.delete(`/products/${id}?adminEmail=${encodeURIComponent(adminEmail || '')}`);
export const adjustStock = (id, adjustment, adminEmail) => api.patch(`/products/${id}/stock`, { adjustment, adminEmail });

// Bulk Upload (multipart form)
export const bulkUploadProducts = (formData) => api.post('/products/bulk-upload', formData, {
  headers: { 'Content-Type': 'multipart/form-data' },
});

// Product Export
export const exportProductsUrl = (adminEmail) =>
  `${api.defaults.baseURL}/products/export/excel?adminEmail=${encodeURIComponent(adminEmail || '')}`;

// Orders
export const getAllOrders = () => api.get('/orders');
export const getUserOrders = (email) => api.get(`/orders/user/${email}`);
export const createOrder = (data) => api.post('/orders', data);
export const updateOrderStatus = (id, status, adminEmail) => api.put(`/orders/${id}`, { status, adminEmail });
export const deleteOrder = (id) => api.delete(`/orders/${id}`);

// Reviews
export const getReviews = () => api.get('/reviews');
export const createReview = (data) => api.post('/reviews', data);

// Users
export const getAllUsers = () => api.get('/users');
export const getUserRole = (email) => api.get(`/users/${email}`);
export const upsertUser = (data) => api.put('/users', data);
export const makeAdmin = (email) => api.put('/users/admin', { email });

// Analytics
export const getAnalyticsSummary = () => api.get('/analytics/summary');
export const getOrdersTrend = () => api.get('/analytics/orders-trend');
export const getTopProducts = () => api.get('/analytics/top-products');
export const getRevenueByCategory = () => api.get('/analytics/revenue-by-category');

// Coupons
export const getCoupons = () => api.get('/coupons');
export const createCoupon = (data) => api.post('/coupons', data);
export const toggleCoupon = (id, adminEmail) => api.put(`/coupons/${id}`, { adminEmail });
export const deleteCoupon = (id, adminEmail) => api.delete(`/coupons/${id}?adminEmail=${encodeURIComponent(adminEmail || '')}`);
export const validateCoupon = (code, totalPrice) => api.post('/coupons/validate', { code, totalPrice });

// Activity Logs
export const getActivityLogs = (limit = 50) => api.get(`/activity?limit=${limit}`);

// Payments (Stripe)
export const createPaymentIntent = (totalAmount) => api.post('/payments/create-payment-intent', { totalAmount });

// Uploads (Cloudinary)
export const uploadImage = (formData) => api.post('/upload', formData, {
  headers: { 'Content-Type': 'multipart/form-data' },
});

export default api;
