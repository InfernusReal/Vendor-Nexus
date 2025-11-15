import http from '../lib/httpClient';
import { cleanParams } from '../utils/cleanParams';

export const vendorService = {
  async list(params = {}) {
    const response = await http.get('/vendors', { params: cleanParams(params) });
    return response.data?.data ?? {};
  },

  async details(id) {
    const response = await http.get(`/vendors/${id}`);
    return response.data?.data?.vendor;
  },

  async updateStatus(id, payload) {
    const response = await http.post(`/vendors/${id}/status`, payload);
    return response.data?.data?.vendor;
  },
};
