import axios from 'axios';

const API_URL = 'http://127.0.0.1:8000/api';

// Helper function to get CSRF token from cookies
function getCookie(name) {
  let cookieValue = null;
  if (document.cookie && document.cookie !== '') {
    const cookies = document.cookie.split(';');
    for (let i = 0; i < cookies.length; i++) {
      const cookie = cookies[i].trim();
      if (cookie.substring(0, name.length + 1) === (name + '=')) {
        cookieValue = decodeURIComponent(cookie.substring(name.length + 1));
        break;
      }
    }
  }
  return cookieValue;
}

export const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true,
});

// Add CSRF token to all requests
api.interceptors.request.use((config) => {
  const csrfToken = getCookie('csrftoken');
  if (csrfToken) {
    config.headers['X-CSRFToken'] = csrfToken;
  }
  return config;
});

export const roomsAPI = {
  getAll: (searchTerm = '') => api.get(`/rooms/?search=${searchTerm}`),
  getOne: (id) => api.get(`/rooms/${id}/`),
  create: (data) => api.post('/rooms/', data),
  update: (id, data) => api.put(`/rooms/${id}/`, data),
  delete: (id) => api.delete(`/rooms/${id}/`),
};

export const topicsAPI = {
  getAll: () => api.get('/topics/'),
};

export const messagesAPI = {
  getByRoom: (roomId) => api.get(`/messages/?room=${roomId}`),
  create: (data) => api.post('/messages/', data),
  delete: (id) => api.delete(`/messages/${id}/`),
};

export const authAPI = {
  login: (credentials) => api.post('/login/', credentials),
  register: (data) => api.post('/register/', data),
  logout: () => api.post('/logout/'),
};

export default api;
