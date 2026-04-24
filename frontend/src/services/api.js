/**
 * API Service
 * Centralized Axios configuration with interceptors
 */

import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

// Create axios instance
const api = axios.create({
  baseURL: API_URL,
  timeout: 60000, // 60s for AI calls
  headers: { 'Content-Type': 'application/json' },
});

// Request interceptor — attach JWT token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor — handle auth errors globally
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Token expired or invalid — clear storage and redirect
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      if (window.location.pathname !== '/login' && window.location.pathname !== '/register') {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

// ── Auth API ──────────────────────────────────────────────
export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  getMe: () => api.get('/auth/me'),
  updateProfile: (data) => api.put('/auth/profile', data),
  changePassword: (data) => api.put('/auth/change-password', data),
  logout: () => api.post('/auth/logout'),
};

// ── Interview API ─────────────────────────────────────────
export const interviewAPI = {
  start: (data) => api.post('/interviews/start', data),
  getAll: (params) => api.get('/interviews', { params }),
  getOne: (id) => api.get(`/interviews/${id}`),
  submitAnswer: (id, data) => api.post(`/interviews/${id}/answer`, data),
  complete: (id) => api.post(`/interviews/${id}/complete`),
  pause: (id, data) => api.patch(`/interviews/${id}/pause`, data),
  resume: (id) => api.patch(`/interviews/${id}/resume`),
  delete: (id) => api.delete(`/interviews/${id}`),
};

// ── Result API ────────────────────────────────────────────
export const resultAPI = {
  getAll: () => api.get('/results'),
  getOne: (id) => api.get(`/results/${id}`),
  getByInterview: (interviewId) => api.get(`/results/interview/${interviewId}`),
  getDashboardAnalytics: () => api.get('/results/analytics/dashboard'),
};

// ── User API ──────────────────────────────────────────────
export const userAPI = {
  getProfile: () => api.get('/users/profile'),
  deleteAccount: () => api.delete('/users/account'),
};

export default api;
