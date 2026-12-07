import { useId } from 'react';
import { cx } from '../../../utils/cx';
import styles from './SegmentedControl.module.css';

// Pilihan tunggal berbentuk tombol berdampingan, misalnya untuk tipe tugas Kelompok atau Individu.
export default function SegmentedControl({ label, options, value, onChange }) {
  const labelId = useId();

  return (
    <div className={styles.field}>
      {label && (
        <span id={labelId} className={styles.label}>
          {label}
        </span>
      )}
      <div className={styles.control} role="radiogroup" aria-labelledby={label ? labelId : undefined}>
        {options.map((option) => (
          <button
            key={option.value}
            type="button"
            role="radio"
            aria-checked={option.value === value}
            className={cx(styles.option, option.value === value && styles.active)}
            onClick={() => onChange(option.value)}
          >
            {option.label}
          </button>
        ))}
      </div>
    </div>
  );
}
