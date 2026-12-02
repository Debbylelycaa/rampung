import { useContext } from 'react';
import { AuthContext } from '../context/authContext';

// Mengambil data autentikasi dari AuthProvider terdekat.
export function useAuth() {
  const context = useContext(AuthContext);
  if (context === null) {
    throw new Error('useAuth harus digunakan di dalam AuthProvider.');
  }
  return context;
}
