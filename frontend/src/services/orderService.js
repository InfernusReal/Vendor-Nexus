import http from '../lib/httpClient';
import { cleanParams } from '../utils/cleanParams';

export const orderService = {
  async list(params = {}) {
    const response = await http.get('/orders', { params: cleanParams(params) });
    return response.data?.data ?? {};
  },

  async create(payload) {
    const response = await http.post('/orders', payload);
    return response.data?.data?.order;
  },

  async details(id) {
    const response = await http.get(`/orders/${id}`);
    return response.data?.data?.order;
  },

  async updateStatus(id, payload) {
    const response = await http.put(`/orders/${id}/status`, payload);
    return response.data?.data?.order;
  },

  async vendorConfirm(id) {
    const response = await http.put(`/orders/${id}/vendor/confirm`);
    return response.data?.data?.order;
  },

  async vendorComplete(id) {
    const response = await http.put(`/orders/${id}/vendor/complete`);
    return response.data?.data?.order;
  },
};
