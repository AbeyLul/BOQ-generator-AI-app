import axios from 'axios';

const API_BASE = 'http://localhost:8000/api';

const api = axios.create({
  baseURL: API_BASE,
});

// Projects API
export const projectsAPI = {
  getAll: () => api.get('/projects'),
  getById: (id: number) => api.get(`/projects/${id}`),
  create: (data: { name: string; description?: string; status?: string }) => 
    api.post('/projects', data),
  update: (id: number, data: Partial<{ name: string; description: string; status: string }>) =>
    api.put(`/projects/${id}`, data),
  delete: (id: number) => api.delete(`/projects/${id}`),
};

// BOQ API
export const boqAPI = {
  getByProject: (projectId: number) => api.get(`/boq/project/${projectId}`),
  getById: (id: number) => api.get(`/boq/${id}`),
  create: (data: {
    project_id: number;
    item_description: string;
    quantity: number;
    unit: string;
    unit_rate: number;
    category?: string;
  }) => api.post('/boq', data),
  update: (id: number, data: Partial<{
    item_description: string;
    quantity: number;
    unit: string;
    unit_rate: number;
    category: string;
  }>) => api.put(`/boq/${id}`, data),
  delete: (id: number) => api.delete(`/boq/${id}`),
  getSummary: (projectId: number) => api.get(`/boq/summary/${projectId}`),
};

// Unit Rates API
export const unitRatesAPI = {
  getAll: (category?: string) => 
    api.get('/unit-rates', { params: { ...(category && { category }) } }),
  getById: (id: number) => api.get(`/unit-rates/${id}`),
  create: (data: {
    item_name: string;
    category: string;
    rate: number;
    unit: string;
  }) => api.post('/unit-rates', data),
  update: (id: number, data: Partial<{
    item_name: string;
    category: string;
    rate: number;
    unit: string;
  }>) => api.put(`/unit-rates/${id}`, data),
  delete: (id: number) => api.delete(`/unit-rates/${id}`),
  getCategories: () => api.get('/unit-rates/categories/list'),
};

export default api;
