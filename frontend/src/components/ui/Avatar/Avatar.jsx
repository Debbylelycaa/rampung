import { cx } from '../../../utils/cx';
import styles from './Avatar.module.css';

const COLORS = ['blue', 'purple', 'green', 'amber'];

// Memilih warna secara konsisten berdasarkan nama sehingga orang yang sama selalu berwarna sama.
function pickColor(name) {
  const total = [...name].reduce((sum, character) => sum + character.charCodeAt(0), 0);
  return COLORS[total % COLORS.length];
}

export default function Avatar({ name, size = 'default', className }) {
  return (
    <span className={cx(styles.avatar, styles[pickColor(name)], styles[size], className)} aria-hidden="true">
      {name.charAt(0).toUpperCase()}
    </span>
  );
}
