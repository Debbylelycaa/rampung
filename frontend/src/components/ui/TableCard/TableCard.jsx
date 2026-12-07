import { cx } from '../../../utils/cx';
import styles from './TableCard.module.css';

/**
 * Kartu kaca pembungkus tabel di halaman kelola.
 * Bagian kepala berisi judul dan toolbar seperti pencarian, sedangkan bagian kaki biasanya berisi navigasi halaman.
 */
export default function TableCard({ title, subtitle, toolbar, filters, footer, className, children }) {
  return (
    <section className={cx(styles.card, className)}>
      <header className={styles.header}>
        <div className={styles.heading}>
          <h2>{title}</h2>
          {subtitle && <p className={styles.subtitle}>{subtitle}</p>}
        </div>
        {toolbar}
      </header>
      {filters && <div className={styles.filters}>{filters}</div>}
      <div className={styles.body}>{children}</div>
      {footer && <footer className={styles.footer}>{footer}</footer>}
    </section>
  );
}
