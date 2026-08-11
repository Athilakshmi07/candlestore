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
export const deleteProduct = (id) => api.delete(`/products/${id}`);

// Orders
export const getAllOrders = () => api.get('/orders');
export const getUserOrders = (email) => api.get(`/orders/user/${email}`);
export const createOrder = (data) => api.post('/orders', data);
export const updateOrderStatus = (id, status) => api.put(`/orders/${id}`, { status });
export const deleteOrder = (id) => api.delete(`/orders/${id}`);

// Reviews
export const getReviews = () => api.get('/reviews');
export const createReview = (data) => api.post('/reviews', data);

// Users
export const getAllUsers = () => api.get('/users');
export const getUserRole = (email) => api.get(`/users/${email}`);
export const upsertUser = (data) => api.put('/users', data);
export const makeAdmin = (email) => api.put('/users/admin', { email });

export default api;
