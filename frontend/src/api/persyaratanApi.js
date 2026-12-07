import { http } from './client';

// Pemanggil endpoint persyaratan pengumpulan tugas.
export const persyaratanApi = {
  create: (tugasId, data) => http.post(`/tugas/${tugasId}/persyaratan`, data),
  update: (id, data) => http.put(`/persyaratan/${id}`, data),
  setChecked: (id, terpenuhi) => http.patch(`/persyaratan/${id}/centang`, { terpenuhi }),
  remove: (id) => http.delete(`/persyaratan/${id}`),
};
