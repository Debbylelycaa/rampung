import { http } from './client';

// Pemanggil endpoint ringkasan dashboard.
export const dashboardApi = {
  get: () => http.get('/dashboard'),
};
