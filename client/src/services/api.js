const token = localStorage.getItem('token');
import axios from 'axios';

const api = axios.create({
  baseURL: '', // Handled by Vite proxy
  headers: {
    'Content-Type': 'application/json'
  }
});

// Request interceptor to attach JWT token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Auth services
export const authService = {
  register: async (formData) => {
    const response = await api.post('/api/auth/register', formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    });
    return response.data;
  },
  login: async (credentials) => {
    const response = await api.post('/api/auth/login', credentials);
    return response.data;
  }
};

// Student services
export const studentService = {
  getProfile: async () => {
    const response = await api.get('/api/student/profile');
    return response.data;
  },
  updateProfile: async (formData) => {
    const response = await api.put('/api/student/profile', formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    });
    return response.data;
  },
  getRoutes: async () => {
    const response = await api.get('/api/routes');
    return response.data;
  },
  applyPass: async (formData) => {
    const response = await api.post('/api/pass/apply', formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    });
    return response.data;
  },
  getPassHistory: async () => {
    const response = await api.get('/api/pass/history');
    return response.data;
  },
  renewPass: async (id, formData) => {
    const response = await api.put(`/api/pass/renew/${id}`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data'
      }
    });
    return response.data;
  }
};

// Admin services
export const adminService = {
  getDashboardStats: async () => {
    const response = await api.get('/api/admin/dashboard');
    return response.data;
  },
  getApplications: async (status = 'all', search = '') => {
    const response = await api.get('/api/admin/applications', {
      params: { status, search }
    });
    return response.data;
  },
  approveApplication: async (id, remarks) => {
    const response = await api.put(`/api/admin/applications/${id}/approve`, { remarks });
    return response.data;
  },
  rejectApplication: async (id, remarks) => {
    const response = await api.put(`/api/admin/applications/${id}/reject`, { remarks });
    return response.data;
  },
  addRoute: async (routeData) => {
    const response = await api.post('/api/admin/routes', routeData);
    return response.data;
  },
  updateRoute: async (id, routeData) => {
    const response = await api.put(`/api/admin/routes/${id}`, routeData);
    return response.data;
  },
  deleteRoute: async (id) => {
    const response = await api.delete(`/api/admin/routes/${id}`);
    return response.data;
  },
  getStudents: async (search = '') => {
    const response = await api.get('/api/admin/students', {
      params: { search }
    });
    return response.data;
  }
};

export default api;
