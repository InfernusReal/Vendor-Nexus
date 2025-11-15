import http, { tokenStorage } from '../lib/httpClient';

export const authService = {
  async login(credentials) {
    const response = await http.post('/auth/login', credentials);
    const payload = response.data?.data;
    if (payload?.token) {
      tokenStorage.setAccessToken(payload.token);
    }
    if (payload?.refreshToken) {
      tokenStorage.setRefreshToken(payload.refreshToken);
    }
    return payload;
  },

  async logout(refreshToken) {
    try {
      await http.post('/auth/logout', { refreshToken });
    } catch (error) {
      // ignore logout failures
    } finally {
      tokenStorage.setAccessToken(null);
      tokenStorage.setRefreshToken(null);
    }
  },

  async currentUser() {
    const response = await http.get('/auth/me');
    return response.data?.data?.user;
  },

  async applyVendor(payload) {
    const response = await http.post('/auth/register', payload);
    return response.data?.data;
  },

  async refresh() {
    const refreshToken = tokenStorage.getRefreshToken();
    if (!refreshToken) {
      throw new Error('Missing refresh token');
    }
    const response = await http.post('/auth/refresh', { refreshToken });
    const token = response.data?.data?.token;
    if (token) {
      tokenStorage.setAccessToken(token);
    }
    return token;
  },
};
