import { cx } from '../../../utils/cx';
import styles from './Button.module.css';

const ICON_SIZE = { default: 18, small: 16 };

/**
 * Tombol utama aplikasi.
 * Variant tersedia dalam primary, secondary, dan danger, sedangkan size tersedia dalam default dan small.
 */
export default function Button({
  variant = 'primary',
  size = 'default',
  icon: Icon,
  fullWidth = false,
  type = 'button',
  className,
  children,
  ...props
}) {
  return (
    <button
      type={type}
      className={cx(styles.button, styles[variant], styles[size], fullWidth && styles.fullWidth, className)}
      {...props}
    >
      {Icon && <Icon size={ICON_SIZE[size]} aria-hidden="true" />}
      {children}
    </button>
  );
}
