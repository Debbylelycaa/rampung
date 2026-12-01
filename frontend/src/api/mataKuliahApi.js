import { http } from './client';

// Pemanggil endpoint kelola mata kuliah.
export const mataKuliahApi = {
  daftar: () => http.get('/mata-kuliah'),
  tambah: (data) => http.post('/mata-kuliah', data),
  ubah: (id, data) => http.put(`/mata-kuliah/${id}`, data),
  hapus: (id) => http.delete(`/mata-kuliah/${id}`),
};
