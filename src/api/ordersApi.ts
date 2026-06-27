import api from './axiosInstance';

export const getOrders = () => api.get('/orders');

export const createOrder = (data: any) => api.post('/orders', data);

export const updateOrderStatus = (id: string, status: string) =>
  api.put(`/orders/${id}/status`, { status });
