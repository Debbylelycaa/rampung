import { Check } from 'lucide-react';
import { Link } from 'react-router-dom';
import { cx } from '../../../utils/cx';
import styles from './Logo.module.css';

export default function Logo({ variant = 'default' }) {
  return (
    <Link to="/" className={cx(styles.logo, styles[variant])} aria-label="Rampung, ke halaman utama">
      <span className={styles.mark} aria-hidden="true">
        <Check size={13} strokeWidth={2.6} />
        <span className={styles.dot} />
      </span>
      <span className={styles.name}>Rampung</span>
    </Link>
  );
}
