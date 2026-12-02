import { cx } from '../../../utils/cx';
import styles from './Button.module.css';

const ICON_SIZE = { default: 18, small: 16 };

/**
 * Tombol utama aplikasi.
 */
export default function Button({
  as: Component = 'button',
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
    <Component
      type={Component === 'button' ? type : undefined}
      className={cx(styles.button, styles[variant], styles[size], fullWidth && styles.fullWidth, className)}
      {...props}
    >
      {Icon && <Icon size={ICON_SIZE[size]} aria-hidden="true" />}
      {children}
    </Component>
  );
}
