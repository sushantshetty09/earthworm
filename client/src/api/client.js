import axios from 'axios';
import { trackRequest } from './wakeStore.js';

export const TOKEN_KEY = 'earthworm_token';
// Accept the backend URL with or without the trailing /api (e.g. https://x.onrender.com or https://x.onrender.com/api).
const rawApiUrl = (import.meta.env.VITE_API_URL || 'http://localhost:5000').trim().replace(/\/+$/, '');
const baseURL = rawApiUrl.endsWith('/api') ? rawApiUrl : `${rawApiUrl}/api`;

export const api = axios.create({
  baseURL,
  // Long timeout: a sleeping Render server plus AI analysis can take a while.
  timeout: 120000,
});

let onUnauthorized = () => {};
export const setUnauthorizedHandler = (fn) => {
  onUnauthorized = fn;
};

api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY);
  if (token) config.headers.Authorization = `Bearer ${token}`;
  config.metadata = { done: trackRequest() };
  return config;
});

api.interceptors.response.use(
  (res) => {
    res.config.metadata?.done();
    return res;
  },
  (err) => {
    err.config?.metadata?.done();
    const isAuthCall = err.config?.url?.startsWith('/auth/login') || err.config?.url?.startsWith('/auth/register');
    if (err.response?.status === 401 && !isAuthCall) onUnauthorized();
    return Promise.reject(err);
  },
);

/** Turns any axios error into a short, friendly sentence. */
export function errorMessage(err) {
  if (err?.response?.data?.error?.message) return err.response.data.error.message;
  if (err?.code === 'ECONNABORTED') return 'The server took too long to answer. Please try again.';
  if (err?.request && !err.response) return 'Cannot reach the server. Check your internet connection and try again.';
  return 'Something went wrong. Please try again.';
}

/** Fire-and-forget ping so a sleeping server starts waking while the user reads the page. */
export const wakeServer = () => axios.get(`${baseURL}/health`, { timeout: 90000 }).catch(() => {});
