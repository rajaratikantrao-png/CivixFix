import axios from 'axios';

export const TOKEN_STORAGE_KEY = 'civixfix_token';
export const UNAUTHORIZED_EVENT = 'civixfix:unauthorized';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  timeout: 10000,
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
  return (
    error?.response?.data?.message ||
    error?.message ||
    fallback
  );
}

export function getAssetUrl(assetPath) {
  if (!assetPath) return '';
  if (assetPath.startsWith('http://') || assetPath.startsWith('https://')) {
    return assetPath;
  }
  const baseUrl = import.meta.env.VITE_API_URL || '/api';
  if (baseUrl.startsWith('http://') || baseUrl.startsWith('https://')) {
    return `${baseUrl.replace(/\/api\/?$/, '')}${assetPath}`;
  }
  return assetPath;
}

export default api;
