import { useId } from 'react';
import { ChevronDown } from 'lucide-react';
import { cx } from '../../../utils/cx';
import fieldStyles from '../InputField/InputField.module.css';
import styles from './SelectField.module.css';

/**
 * Pilihan dropdown dengan tampilan yang sama seperti InputField.
 * Elemen select asli tetap dipakai agar dapat diakses keyboard dan pembaca layar.
 */
export default function SelectField({
  label,
  icon: Icon,
  options,
  placeholder,
  error,
  id,
  className,
  ...props
}) {
  const generatedId = useId();
  const selectId = id ?? generatedId;

  return (
    <div className={cx(fieldStyles.field, className)}>
      {label && (
        <label htmlFor={selectId} className={fieldStyles.label}>
          {label}
        </label>
      )}

      <div className={cx(fieldStyles.control, styles.control, error && fieldStyles.hasError)}>
        {Icon && <Icon size={19} aria-hidden="true" className={cx(fieldStyles.icon, styles.decoration)} />}
        <select
          id={selectId}
          className={cx(styles.select, Icon && styles.withIcon, props.value === '' && styles.empty)}
          aria-invalid={Boolean(error)}
          {...props}
        >
          {placeholder && (
            <option value="" disabled>
              {placeholder}
            </option>
          )}
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        <ChevronDown size={17} aria-hidden="true" className={cx(styles.chevron, styles.decoration)} />
      </div>

      {error && <p className={fieldStyles.error}>{error}</p>}
    </div>
  );
}
