import axios from 'axios';

export const TOKEN_STORAGE_KEY = 'civixfix_token';
export const UNAUTHORIZED_EVENT = 'civixfix:unauthorized';

function resolveApiBaseUrl() {
  const rawUrl = import.meta.env.VITE_API_URL?.trim();

  if (!rawUrl) {
    return '/api';
  }

  const normalized = rawUrl.replace(/\/+$/, '');
  if (normalized === '/api' || normalized.endsWith('/api')) {
    return normalized;
  }

  return `${normalized}/api`;
}

export const API_BASE_URL = resolveApiBaseUrl();

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_STORAGE_KEY);
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  if (config.data instanceof FormData) {
    delete config.headers['Content-Type'];
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error?.response?.status;
    const requestUrl = error?.config?.url || '';
    const isAuthEndpoint =
      requestUrl.includes('/auth/login') || requestUrl.includes('/auth/register');

    if (
      status === 401 &&
      !isAuthEndpoint &&
      localStorage.getItem(TOKEN_STORAGE_KEY)
    ) {
      localStorage.removeItem(TOKEN_STORAGE_KEY);
      window.dispatchEvent(new Event(UNAUTHORIZED_EVENT));
    }

    return Promise.reject(error);
  }
);

export function getApiErrorMessage(
  error,
  fallback = 'Something went wrong. Please try again.'
) {
  if (error?.response?.data?.message) {
    return error.response.data.message;
  }

  if (error?.code === 'ECONNABORTED') {
    return 'Request timed out. The backend server may be starting up—please retry in a few seconds.';
  }

  if (!error?.response) {
    return 'Unable to connect to the backend API (network or CORS issue). Verify VITE_API_URL and backend CORS settings.';
  }

  return error?.message || fallback;
}

export function getAssetUrl(assetPath) {
  if (!assetPath) return '';
  if (assetPath.startsWith('http://') || assetPath.startsWith('https://')) {
    return assetPath;
  }
  if (API_BASE_URL.startsWith('http://') || API_BASE_URL.startsWith('https://')) {
    return `${API_BASE_URL.replace(/\/api$/, '')}${assetPath}`;
  }
  return assetPath;
}

export default api;
