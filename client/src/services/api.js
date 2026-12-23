import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || '/api';
export const TOKEN_STORAGE_KEY = 'taskflow_token_v1';

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Automatically attach JWT Bearer token when logged in
api.interceptors.request.use((config) => {
  try {
    const token = window.localStorage.getItem(TOKEN_STORAGE_KEY);
    if (token) {
      config.headers = config.headers || {};
      config.headers.Authorization = `Bearer ${token}`;
    }
  } catch {
    // Ignore storage read errors
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    let message = 'Something went wrong while communicating with the server.';

    if (error.response) {
      message = error.response.data?.message || `Request failed with status ${error.response.status}`;
    } else if (error.code === 'ECONNABORTED') {
      message = 'Request timed out. Please verify the backend server is running.';
    } else if (error.request) {
      message = 'Unable to reach the TaskFlow API server. Please ensure the backend is running.';
    }

    const normalizedError = new Error(message);
    normalizedError.status = error.response?.status;
    normalizedError.errors = error.response?.data?.errors;
    normalizedError.original = error;
    return Promise.reject(normalizedError);
  }
);

export default api;
