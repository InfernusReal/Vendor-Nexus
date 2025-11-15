import http from '../lib/httpClient';
import { cleanParams } from '../utils/cleanParams';

export const invoiceService = {
  async list(params = {}) {
    const response = await http.get('/invoices', { params: cleanParams(params) });
    return response.data?.data ?? {};
  },

  async details(id) {
    const response = await http.get(`/invoices/${id}`);
    return response.data?.data?.invoice;
  },

  async submit(payload) {
    const response = await http.post('/invoices', payload);
    return response.data?.data?.invoice;
  },

  async updateStatus(id, payload) {
    const response = await http.put(`/invoices/${id}/status`, payload);
    return response.data?.data?.invoice;
  },

  async confirmVendorPayment(id) {
    const response = await http.put(`/invoices/${id}/vendor/payment-confirm`);
    return response.data?.data?.invoice;
  },

  async downloadPdf(id) {
    const response = await http.get(`/invoices/${id}/pdf`, {
      responseType: 'blob',
    });
    return response.data;
  },
};
