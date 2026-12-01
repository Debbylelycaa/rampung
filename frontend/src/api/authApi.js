import { http } from './client';

// Pemanggil endpoint autentikasi.
export const authApi = {
  masuk: (identitas, password) => http.post('/auth/masuk', { identitas, password }),
  aktivasi: (data) => http.post('/auth/aktivasi', data),
  ambilPenggunaAktif: () => http.get('/auth/saya'),
};
