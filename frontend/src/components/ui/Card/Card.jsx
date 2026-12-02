import { cx } from '../../../utils/cx';
import styles from './Card.module.css';

/**
 * Glass card sebagai wadah utama konten.
 */
export default function Card({ title, subtitle, action, as: Element = 'section', className, children }) {
  const hasHeader = title || subtitle || action;

  return (
    <Element className={cx(styles.card, className)}>
      {hasHeader && (
        <header className={styles.header}>
          <div>
            {title && <h2 className={styles.title}>{title}</h2>}
            {subtitle && <p className="text-muted">{subtitle}</p>}
          </div>
          {action}
        </header>
      )}
      {children}
    </Element>
  );
}
