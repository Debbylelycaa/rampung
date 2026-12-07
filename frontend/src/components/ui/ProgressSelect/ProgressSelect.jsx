import { ChevronDown } from 'lucide-react';
import { cx } from '../../../utils/cx';
import styles from './ProgressSelect.module.css';

const OPTIONS = [
  { value: 'belum', label: 'Belum' },
  { value: 'sedang', label: 'Sedang' },
  { value: 'selesai', label: 'Selesai' },
];

// Pilihan progres bagian kerja sesuai komponen Select Progress di Figma.
export default function ProgressSelect({ value, onChange, label, disabled = false }) {
  return (
    <div className={cx(styles.wrapper, styles[value])}>
      <span className={styles.dot} aria-hidden="true" />
      <select
        className={styles.select}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        aria-label={label}
        disabled={disabled}
      >
        {OPTIONS.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      <ChevronDown size={16} aria-hidden="true" className={styles.chevron} />
    </div>
  );
}
