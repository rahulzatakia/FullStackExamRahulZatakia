import axios, { AxiosInstance } from 'axios';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

const apiClient: AxiosInstance = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add auth token to requests
apiClient.interceptors.request.use((config) => {
  const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;
  if (token && config.headers) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const authApi = {
  register: (data: { name: string; email: string; password: string }) =>
    apiClient.post('/auth/register', data),
  login: (data: { email: string; password: string }) =>
    apiClient.post('/auth/login', data),
  getProfile: () => apiClient.get('/auth/me'),
};

export const productApi = {
  getProducts: (page: number = 1, limit: number = 12, search?: string, category?: string) =>
    apiClient.get('/products', {
      params: { page, limit, ...(search && { search }), ...(category && { category }) },
    }),
  getProduct: (id: string) => apiClient.get(`/products/${id}`),
  getCategories: () => apiClient.get('/products/categories'),
};

export const cartApi = {
  getCart: () => apiClient.get('/cart'),
  addItem: (data: { productId: string; quantity: number }) =>
    apiClient.post('/cart/items', data),
  updateItem: (productId: string, quantity: number) =>
    apiClient.put(`/cart/items/${productId}`, { quantity }),
  removeItem: (productId: string) => apiClient.delete(`/cart/items/${productId}`),
  clearCart: () => apiClient.delete('/cart'),
};

export const orderApi = {
  checkout: (data: { shippingAddress: string }) =>
    apiClient.post('/orders/checkout', data),
  getOrders: () => apiClient.get('/orders'),
  getOrder: (id: string) => apiClient.get(`/orders/${id}`),
};

export const reportApi = {
  getAll: () => apiClient.get('/reports'),
  getDailyRevenue: () => apiClient.get('/reports/daily-revenue'),
  getTopSpenders: () => apiClient.get('/reports/top-spenders'),
  getProductRevenue: () => apiClient.get('/reports/product-revenue'),
  getCategorySummary: () => apiClient.get('/reports/category-summary'),
};

export default apiClient;
