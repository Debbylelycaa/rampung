import { cx } from '../../../utils/cx';
import styles from './IconTile.module.css';

// Kotak ikon berwarna di awal baris tabel. Tone tersedia dalam blue, green, amber, dan neutral.
export default function IconTile({ icon: Icon, tone = 'blue', className }) {
  return (
    <span className={cx(styles.iconTile, styles[tone], className)} aria-hidden="true">
      <Icon size={19} />
    </span>
  );
}
