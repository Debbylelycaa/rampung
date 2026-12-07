import { http } from './client';

// Pemanggil endpoint kelola tugas.
export const tugasApi = {
  list: () => http.get('/tugas'),
  get: (id) => http.get(`/tugas/${id}`),
  readiness: (id) => http.get(`/tugas/${id}/kesiapan`),
  create: (data) => http.post('/tugas', data),
  update: (id, data) => http.put(`/tugas/${id}`, data),
  remove: (id) => http.delete(`/tugas/${id}`),
};
