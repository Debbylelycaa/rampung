import { cx } from '../../../utils/cx';
import styles from './AuthCard.module.css';

export default function AuthCard({ title, subtitle, footer, wide = false, children }) {
  return (
    <section className={cx(styles.card, wide && styles.wide)}>
      <h1 className={styles.title}>{title}</h1>
      <p className={styles.subtitle}>{subtitle}</p>
      <div className={styles.body}>{children}</div>
      {footer && <p className={styles.footer}>{footer}</p>}
    </section>
  );
}
