import http from '../lib/httpClient';

export const dashboardService = {
  async getAdminSummary() {
    const response = await http.get('/dashboard/admin');
    return response.data?.data?.cards ?? null;
  },

  async getAdminTrend() {
    const response = await http.get('/dashboard/admin/trend');
    return response.data?.data?.trend ?? [];
  },

  async getVendorSummary(vendorId) {
    const response = await http.get('/dashboard/vendor', {
      params: vendorId ? { vendorId } : {},
    });
    return response.data?.data?.cards ?? null;
  },

  async getAdminActivity() {
    const response = await http.get('/dashboard/admin/activity');
    return response.data?.data?.entries ?? [];
  },
};
