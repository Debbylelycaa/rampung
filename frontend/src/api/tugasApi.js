import { http } from './client';

// Pemanggil endpoint kelola tugas.
export const tugasApi = {
  list: () => http.get('/tugas'),
  create: (data) => http.post('/tugas', data),
  update: (id, data) => http.put(`/tugas/${id}`, data),
  remove: (id) => http.delete(`/tugas/${id}`),
};
