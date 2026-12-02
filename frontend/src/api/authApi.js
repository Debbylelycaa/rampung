import { http } from './client';

// Pemanggil endpoint autentikasi.
export const authApi = {
  login: (identitas, password) => http.post('/auth/login', { identitas, password }),
  activate: (data) => http.post('/auth/activate', data),
  getCurrentUser: () => http.get('/auth/me'),
};
