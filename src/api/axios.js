import axios from 'axios';

const STORAGE_KEY = 'sti_travel_auth';
const baseURL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL,
  withCredentials: true,
});

const refreshClient = axios.create({ baseURL, withCredentials: true });
let refreshPromise = null;

function readAuth() {
  return JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
}

function writeAuth(payload) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
}

api.interceptors.request.use((config) => {
  const auth = readAuth();
  if (auth?.token) {
    config.headers.Authorization = `Bearer ${auth.token}`;
  }
  return config;
});

api.interceptors.response.use(
  (res) => res,
  async (error) => {
    const originalRequest = error?.config || {};
    if (error?.response?.status === 401 && !originalRequest._retry && !originalRequest.url?.includes('/auth/')) {
      originalRequest._retry = true;
      if (!refreshPromise) {
        refreshPromise = refreshClient.post('/auth/refresh').finally(() => {
          refreshPromise = null;
        });
      }

      try {
        const response = await refreshPromise;
        const data = response?.data?.data;
        if (data?.token) {
          const auth = readAuth();
          writeAuth({
            ...auth,
            token: data.token,
            tokenExpiresAt: data.tokenExpiresAt,
            user: data.user || auth.user || null,
          });
          originalRequest.headers = originalRequest.headers || {};
          originalRequest.headers.Authorization = `Bearer ${data.token}`;
          return api(originalRequest);
        }
      } catch (_refreshError) {
        localStorage.removeItem(STORAGE_KEY);
      }
    }

    if (error?.response?.status === 401) {
      localStorage.removeItem(STORAGE_KEY);
    }
    return Promise.reject(error);
  },
);

export default api;
