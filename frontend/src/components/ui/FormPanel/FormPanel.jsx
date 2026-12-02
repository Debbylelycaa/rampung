import Button from '../Button/Button';
import Card from '../Card/Card';
import styles from './FormPanel.module.css';

/**
 * Panel form tambah atau edit yang muncul di sisi kanan halaman kelola.
 */
export default function FormPanel({
  title,
  subtitle,
  onSubmit,
  onCancel,
  submitLabel = 'Simpan',
  isSubmitting = false,
  error,
  children,
}) {
  const handleSubmit = (event) => {
    event.preventDefault();
    onSubmit();
  };

  return (
    <Card title={title} subtitle={subtitle} as="aside">
      <form className={styles.form} onSubmit={handleSubmit} noValidate>
        {children}

        {error && (
          <p className={styles.error} role="alert">
            {error}
          </p>
        )}

        <div className={styles.actions}>
          <Button variant="secondary" onClick={onCancel} disabled={isSubmitting}>
            Batal
          </Button>
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? 'Menyimpan...' : submitLabel}
          </Button>
        </div>
      </form>
    </Card>
  );
}
