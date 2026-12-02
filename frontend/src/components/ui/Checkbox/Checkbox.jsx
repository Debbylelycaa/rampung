import { useId } from 'react';
import { Check } from 'lucide-react';
import { cx } from '../../../utils/cx';
import styles from './Checkbox.module.css';

export default function Checkbox({ label, id, className, ...props }) {
  const generatedId = useId();
  const inputId = id ?? generatedId;

  return (
    <label htmlFor={inputId} className={cx(styles.checkbox, className)}>
      <input id={inputId} type="checkbox" className={styles.input} {...props} />
      <span className={styles.box} aria-hidden="true">
        <Check size={12} strokeWidth={3} />
      </span>
      {label}
    </label>
  );
}
