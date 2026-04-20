import axios from 'axios';

const AUTH_TOKEN_KEY = 'luxura_token';

const resolveApiBaseUrl = () => {
  const rawUrl = (import.meta.env.VITE_API_URL || 'http://localhost:5000/api').trim();
  const normalizedUrl = rawUrl.replace(/\/+$/, '');

  return /\/api$/i.test(normalizedUrl) ? normalizedUrl : `${normalizedUrl}/api`;
};

const api = axios.create({
  baseURL: resolveApiBaseUrl(),
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem(AUTH_TOKEN_KEY);

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

export { AUTH_TOKEN_KEY };
export default api;
