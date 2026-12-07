import { cx } from '../../../utils/cx';
import styles from './StatCard.module.css';

// Kartu angka ringkasan. Tone tersedia dalam blue, green, amber, dan red.
export default function StatCard({ icon: Icon, tone = 'blue', label, value, note }) {
  return (
    <div className={styles.card}>
      <span className={cx(styles.icon, styles[tone])} aria-hidden="true">
        <Icon size={21} />
      </span>
      <div className={styles.text}>
        <p className={styles.label}>{label}</p>
        <p className={styles.value}>{value}</p>
        {note && <p className={styles.note}>{note}</p>}
      </div>
    </div>
  );
}
