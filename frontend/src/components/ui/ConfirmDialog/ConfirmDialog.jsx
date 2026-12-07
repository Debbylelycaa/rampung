import { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Trash2 } from 'lucide-react';
import { cx } from '../../../utils/cx';
import Button from '../Button/Button';
import styles from './ConfirmDialog.module.css';

/**
 * Dialog konfirmasi untuk tindakan yang tidak dapat dibatalkan.
 */
export default function ConfirmDialog({
  isOpen,
  title,
  message,
  confirmLabel = 'Ya, Hapus',
  processingLabel = 'Menghapus...',
  icon: Icon = Trash2,
  tone = 'danger',
  onConfirm,
  onCancel,
  isProcessing = false,
}) {
  useEffect(() => {
    if (!isOpen) {
      return undefined;
    }
    const handleKeyDown = (event) => {
      if (event.key === 'Escape' && !isProcessing) {
        onCancel();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, isProcessing, onCancel]);

  if (!isOpen) {
    return null;
  }

  return createPortal(
    <div className={styles.overlay} onClick={isProcessing ? undefined : onCancel}>
      <div
        className={styles.dialog}
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="confirm-dialog-title"
        onClick={(event) => event.stopPropagation()}
      >
        <span className={cx(styles.icon, styles[tone])}>
          <Icon size={26} aria-hidden="true" />
        </span>
        <h2 id="confirm-dialog-title" className={styles.title}>{title}</h2>
        <p className={styles.message}>{message}</p>
        <div className={styles.actions}>
          <Button variant="secondary" onClick={onCancel} disabled={isProcessing}>
            Batal
          </Button>
          <Button variant={tone === 'danger' ? 'danger' : 'primary'} onClick={onConfirm} disabled={isProcessing}>
            {isProcessing ? processingLabel : confirmLabel}
          </Button>
        </div>
      </div>
    </div>,
    document.body,
  );
}
