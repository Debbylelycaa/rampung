import { useEffect } from 'react';
import { CircleAlert, CircleCheck, Info, X } from 'lucide-react';
import { cx } from '../../../utils/cx';
import styles from './Toast.module.css';

const ICONS = { success: CircleCheck, danger: CircleAlert, info: Info };

// Notifikasi singkat yang hilang otomatis setelah durasi tertentu atau saat tombol tutup diklik.
export default function Toast({ id, variant, message, duration, onDismiss }) {
  const Icon = ICONS[variant];

  useEffect(() => {
    const timer = setTimeout(() => onDismiss(id), duration);
    return () => clearTimeout(timer);
  }, [id, duration, onDismiss]);

  return (
    <div className={cx(styles.toast, styles[variant])} role={variant === 'danger' ? 'alert' : 'status'}>
      <span className={styles.icon}>
        <Icon size={18} aria-hidden="true" />
      </span>
      <p className={styles.message}>{message}</p>
      <button type="button" className={styles.close} onClick={() => onDismiss(id)} aria-label="Tutup notifikasi">
        <X size={16} aria-hidden="true" />
      </button>
      <span className={styles.progress} style={{ animationDuration: `${duration}ms` }} />
    </div>
  );
}
