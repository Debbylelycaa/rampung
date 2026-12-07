import { http } from './client';

// Pemanggil endpoint kelola anggota.
export const anggotaApi = {
  list: () => http.get('/anggota'),
  create: (data) => http.post('/anggota', data),
  update: (id, data) => http.put(`/anggota/${id}`, data),
  remove: (id) => http.delete(`/anggota/${id}`),
};
