import { http } from './client';

// Pemanggil endpoint autentikasi.
export const authApi = {
  login: (identitas, password) => http.post('/auth/masuk', { identitas, password }),
  activate: (data) => http.post('/auth/aktivasi', data),
  getCurrentUser: () => http.get('/auth/saya'),
};
