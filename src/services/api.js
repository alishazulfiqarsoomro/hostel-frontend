import axios from 'axios';

const api = axios.create({
  baseURL: `${import.meta.env.VITE_API_BASE_URL}/rooms`,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const roomService = {
  getAll: () => api.get('/'),
  create: (data) => api.post('/', data),
  update: (id, data) => api.put(`/${id}`, data),
  delete: (id) => api.delete(`/${id}`),
};