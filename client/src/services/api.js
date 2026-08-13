import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Products
export const getProducts = (params) => {
  const queryString = params ? new URLSearchParams(params).toString() : '';
  return api.get(`/products${queryString ? `?${queryString}` : ''}`);
};
export const getProductById = (id) => api.get(`/products/${id}`);
export const createProduct = (data) => api.post('/products', data);
export const updateProduct = (id, data) => api.put(`/products/${id}`, data);
export const deleteProduct = (id, adminEmail) => api.delete(`/products/${id}?adminEmail=${encodeURIComponent(adminEmail || '')}`);
export const adjustStock = (id, adjustment, adminEmail) => api.patch(`/products/${id}/stock`, { adjustment, adminEmail });
export const bulkUploadProducts = (formData) => api.post('/products/bulk-upload', formData, {
  headers: { 'Content-Type': 'multipart/form-data' },
});
export const exportProductsUrl = (adminEmail) => {
  const baseUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
  return `${baseUrl}/products/export/excel?adminEmail=${encodeURIComponent(adminEmail || '')}`;
};
export const notifyBackInStock = (id, email) => api.post(`/products/${id}/notify`, { email });

// Orders
export const createOrder = (data) => api.post('/orders', data);
export const getAllOrders = () => api.get('/orders');
export const getUserOrders = (email) => api.get(`/orders/user/${encodeURIComponent(email)}`);
export const updateOrderStatus = (id, status, adminEmail) => api.put(`/orders/${id}`, { status, adminEmail });
export const deleteOrder = (id) => api.delete(`/orders/${id}`);

// Reviews
export const getReviews = (productId) => {
  const query = productId ? `?productId=${productId}` : '';
  return api.get(`/reviews${query}`);
};
export const createReview = (data) => api.post('/reviews', data);

// Users
export const upsertUser = (data) => api.put('/users', data);
export const checkUserRole = (email) => api.get(`/users/${encodeURIComponent(email)}`);
export const getAllUsers = () => api.get('/users');
export const createUser = (data) => api.post('/users', data);
export const updateUser = (id, data) => api.put(`/users/${id}`, data);
export const deleteUser = (id) => api.delete(`/users/${id}`);
export const makeAdmin = (email) => api.put('/users/admin', { email });
export const toggleWishlist = (email, productId) => api.put('/users/wishlist', { email, productId });
export const cancelSubscription = (email) => api.delete(`/users/subscription/${email}`);
export const updateAddresses = (email, addresses) => api.put('/users/addresses', { email, addresses });
export const syncCart = (email, cart) => api.put('/users/cart', { email, cart });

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
