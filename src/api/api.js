import axios from 'axios';
import { getTokens, saveTokens, clearTokens } from '../storage/tokenStorage';

// Android emulator: use http://10.0.2.2:8080/api
// Physical Android device: use your computer's LAN IP, e.g. http://192.168.1.14:8080/api
// Production: replace with your deployed HTTPS API URL.
export const API_BASE_URL = 'https://thevedika.com/api';

const api = axios.create({
  baseURL: API_BASE_URL, 
  timeout: 20000,
  headers: { 'Content-Type': 'application/json' },
});

let refreshPromise = null;

api.interceptors.request.use(async config => {
  const tokens = await getTokens();
  if (tokens?.token) {
    config.headers = config.headers || {};
    config.headers.Authorization = `Bearer ${tokens.token}`;
  }
  return config;
});

api.interceptors.response.use(
  response => response,
  async error => {
    const original = error.config;
    if (
      error.response?.status === 401 &&
      original &&
      !original._retry &&
      !original.url?.includes('/auth/token/refresh') &&
      !original.url?.includes('/auth/otp/')
    ) {
      original._retry = true;
      const tokens = await getTokens();
      if (!tokens?.refreshToken) {
        await clearTokens();
        return Promise.reject(error);
      }

      try {
        if (!refreshPromise) {
          refreshPromise = axios.post(
            `${API_BASE_URL}/auth/token/refresh`,
            { refreshToken: tokens.refreshToken },
            { timeout: 20000 },
          ).finally(() => {
            refreshPromise = null;
          });
        }
        const response = await refreshPromise;
        const data = response.data;
        await saveTokens(data.token, data.refreshToken);
        original.headers = original.headers || {};
        original.headers.Authorization = `Bearer ${data.token}`;
        return api(original);
      } catch (refreshError) {
        await clearTokens();
        return Promise.reject(refreshError);
      }
    }
    return Promise.reject(error);
  },
);

export default api;
