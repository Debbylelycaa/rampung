import { http } from './client';

// Pemanggil endpoint pembagian kerja tugas.
export const bagianKerjaApi = {
  create: (tugasId, data) => http.post(`/tugas/${tugasId}/bagian-kerja`, data),
  update: (id, data) => http.put(`/bagian-kerja/${id}`, data),
  setStatus: (id, status) => http.patch(`/bagian-kerja/${id}/status`, { status }),
  remove: (id) => http.delete(`/bagian-kerja/${id}`),
};
