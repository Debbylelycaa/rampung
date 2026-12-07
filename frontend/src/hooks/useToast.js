import { useContext } from 'react';
import { ToastContext } from '../context/toastContext';

// Mengambil fungsi notifikasi dari ToastProvider.
export function useToast() {
  const toast = useContext(ToastContext);
  if (toast === null) {
    throw new Error('useToast harus dipakai di dalam ToastProvider.');
  }
  return toast;
}
