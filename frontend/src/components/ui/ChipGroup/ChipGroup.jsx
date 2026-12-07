import { cx } from '../../../utils/cx';
import styles from './ChipGroup.module.css';

// Deretan chip untuk menyaring isi tabel. Hanya satu chip yang dapat aktif dalam satu waktu.
export default function ChipGroup({ options, value, onChange, label }) {
  return (
    <div className={styles.group} role="group" aria-label={label}>
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          aria-pressed={option.value === value}
          className={cx(styles.chip, option.value === value && styles.active)}
          onClick={() => onChange(option.value)}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}
