import { http } from './client';

// Pemanggil endpoint kelola mata kuliah.
export const mataKuliahApi = {
  list: () => http.get('/mata-kuliah'),
  create: (data) => http.post('/mata-kuliah', data),
  update: (id, data) => http.put(`/mata-kuliah/${id}`, data),
  remove: (id) => http.delete(`/mata-kuliah/${id}`),
};
