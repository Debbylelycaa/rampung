import { cx } from '../../../utils/cx';
import styles from './Avatar.module.css';

const COLORS = ['blue', 'purple', 'green', 'amber'];

/**
 * Menentukan warna avatar secara konsisten.
 */
function pickColor(name, id) {
  const seed = id ?? [...name].reduce((sum, character) => sum + character.charCodeAt(0), 0);
  return COLORS[Math.abs(seed - 1) % COLORS.length];
}

export default function Avatar({ name, id, size = 'default', className }) {
  return (
    <span className={cx(styles.avatar, styles[pickColor(name, id)], styles[size], className)} aria-hidden="true">
      {name.charAt(0).toUpperCase()}
    </span>
  );
}
