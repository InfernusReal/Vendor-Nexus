import http from '../lib/httpClient';

export const userService = {
  async getProfile() {
    const response = await http.get('/users/me');
    return response.data?.data;
  },

  async updateProfile(payload) {
    const response = await http.put('/users/me', payload);
    return response.data?.data;
  },

  async list(params = {}) {
    const response = await http.get('/users', { params });
    return response.data?.data ?? [];
  },
};
