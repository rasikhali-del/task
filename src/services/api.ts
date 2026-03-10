import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('proboard_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor for auth errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    // Don't redirect in demo mode
    const isDemo = localStorage.getItem('proboard_demo') === 'true';
    if (error.response?.status === 401 && !isDemo) {
      localStorage.removeItem('proboard_token');
      localStorage.removeItem('proboard_user');
      localStorage.removeItem('proboard_demo');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export default api;
