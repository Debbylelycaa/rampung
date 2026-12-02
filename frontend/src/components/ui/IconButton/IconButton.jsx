import { cx } from '../../../utils/cx';
import styles from './IconButton.module.css';

/**
 * Tombol berisi ikon saja, misalnya untuk aksi edit dan hapus pada tabel.
 */
export default function IconButton({ icon: Icon, label, variant = 'default', className, ...props }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      className={cx(styles.iconButton, styles[variant], className)}
      {...props}
    >
      <Icon size={17} aria-hidden="true" />
    </button>
  );
}
