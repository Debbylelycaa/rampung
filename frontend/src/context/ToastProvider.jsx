import { useCallback, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import Toast from '../components/ui/Toast/Toast';
import toastStyles from '../components/ui/Toast/Toast.module.css';
import { ToastContext } from './toastContext';

const DURATION = 4000;
const MAX_VISIBLE = 3;

// Menyediakan fungsi toast.success, toast.error, dan toast.info untuk menampilkan notifikasi singkat.
export default function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const nextId = useRef(0);

  const dismiss = useCallback((id) => {
    setToasts((current) => current.filter((toast) => toast.id !== id));
  }, []);

  const show = useCallback((variant, message) => {
    nextId.current += 1;
    const id = nextId.current;
    setToasts((current) => [...current.slice(-(MAX_VISIBLE - 1)), { id, variant, message }]);
  }, []);

  const toast = useMemo(
    () => ({
      success: (message) => show('success', message),
      error: (message) => show('danger', message),
      info: (message) => show('info', message),
    }),
    [show],
  );

  return (
    <ToastContext.Provider value={toast}>
      {children}
      {createPortal(
        <div className={toastStyles.viewport}>
          {toasts.map((item) => (
            <Toast key={item.id} {...item} duration={DURATION} onDismiss={dismiss} />
          ))}
        </div>,
        document.body,
      )}
    </ToastContext.Provider>
  );
}
