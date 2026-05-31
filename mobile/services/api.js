import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_URL } from '../constants/config';

const api = axios.create({ baseURL: API_URL });

api.interceptors.request.use(async (config) => {
  const token = await AsyncStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) AsyncStorage.removeItem('token');
    return Promise.reject(err);
  }
);

// Auth
export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  getMe: () => api.get('/auth/me'),
  updateProfile: (data) => api.put('/auth/profile', data),
  changePassword: (data) => api.put('/auth/change-password', data),
};

// CV
export const cvAPI = {
  create: (data) => api.post('/cv', data),
  getAll: () => api.get('/cv'),
  getById: (id) => api.get(`/cv/${id}`),
  update: (id, data) => api.put(`/cv/${id}`, data),
  delete: (id) => api.delete(`/cv/${id}`),
  share: (id) => api.post(`/cv/${id}/share`),
  duplicate: (id) => api.post(`/cv/${id}/duplicate`),
  getShared: (token) => api.get(`/cv/shared/${token}`),
};

// Jobs
export const jobAPI = {
  getAll: (params) => api.get('/jobs', { params }),
  getById: (id) => api.get(`/jobs/${id}`),
  create: (data) => api.post('/jobs', data),
  update: (id, data) => api.put(`/jobs/${id}`, data),
  delete: (id) => api.delete(`/jobs/${id}`),
  getMyJobs: () => api.get('/jobs/my/posted'),
  apply: (id, data) => api.post(`/jobs/${id}/apply`, data),
};

// Applications
export const applicationAPI = {
  getMy: () => api.get('/applications/my'),
  getJobApplications: (jobId) => api.get(`/applications/job/${jobId}`),
  updateStatus: (id, data) => api.put(`/applications/${id}/status`, data),
  withdraw: (id) => api.put(`/applications/${id}/withdraw`),
};

// Notifications
export const notificationAPI = {
  getAll: () => api.get('/notifications'),
  markRead: (id) => api.put(`/notifications/${id}/read`),
  markAllRead: () => api.put('/notifications/read-all'),
  delete: (id) => api.delete(`/notifications/${id}`),
};

// AI
export const aiAPI = {
  generateCoverLetter: (data) => api.post('/ai/cover-letter', data),
  analyzeCV: (data) => api.post('/ai/analyze-cv', data),
  suggestTemplate: (data) => api.post('/ai/suggest-template', data),
  improveSection: (data) => api.post('/ai/improve-section', data),
};

// Templates
export const templateAPI = {
  getAll: () => api.get('/templates'),
  getById: (id) => api.get(`/templates/${id}`),
};

export default api;
