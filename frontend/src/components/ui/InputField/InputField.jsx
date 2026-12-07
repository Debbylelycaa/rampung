import { useId, useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { cx } from '../../../utils/cx';
import styles from './InputField.module.css';

/**
 * Field isian dengan label, ikon di sisi kiri, dan pesan error.
 * Field bertipe password otomatis memiliki tombol untuk menampilkan atau menyembunyikan isi.
 */
export default function InputField({
  label,
  icon: Icon,
  error,
  type = 'text',
  multiline = false,
  id,
  className,
  ...props
}) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const errorId = `${inputId}-error`;
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);

  const isPassword = type === 'password';
  const inputType = isPassword && isPasswordVisible ? 'text' : type;

  const handleClick = (event) => {
    if (type === 'date') {
      event.currentTarget.showPicker?.();
    }
    props.onClick?.(event);
  };

  return (
    <div className={cx(styles.field, className)}>
      {label && (
        <label htmlFor={inputId} className={styles.label}>
          {label}
        </label>
      )}

      <div className={cx(styles.control, multiline && styles.multiline, error && styles.hasError)}>
        {Icon && <Icon size={19} aria-hidden="true" className={styles.icon} />}
        {multiline ? (
          <textarea
            id={inputId}
            rows={2}
            className={styles.input}
            aria-invalid={Boolean(error)}
            aria-describedby={error ? errorId : undefined}
            {...props}
          />
        ) : (
          <input
            id={inputId}
            type={inputType}
            className={styles.input}
            aria-invalid={Boolean(error)}
            aria-describedby={error ? errorId : undefined}
            {...props}
            onClick={handleClick}
          />
        )}
        {isPassword && (
          <button
            type="button"
            className={styles.toggle}
            onClick={() => setIsPasswordVisible((visible) => !visible)}
            aria-label={isPasswordVisible ? 'Sembunyikan password' : 'Tampilkan password'}
          >
            {isPasswordVisible ? <EyeOff size={19} /> : <Eye size={19} />}
          </button>
        )}
      </div>

      {error && (
        <p id={errorId} className={styles.error}>
          {error}
        </p>
      )}
    </div>
  );
}
