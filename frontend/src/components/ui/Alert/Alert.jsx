import { CircleAlert, CircleCheck, Info } from 'lucide-react';
import { cx } from '../../../utils/cx';
import styles from './Alert.module.css';

const ICONS = { info: Info, success: CircleCheck, danger: CircleAlert };

export default function Alert({ variant = 'info', className, children }) {
  const Icon = ICONS[variant];
  const role = variant === 'danger' ? 'alert' : 'status';

  return (
    <div className={cx(styles.alert, styles[variant], className)} role={role}>
      <Icon size={17} aria-hidden="true" className={styles.icon} />
      <p>{children}</p>
    </div>
  );
}
