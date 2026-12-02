import { Circle, CircleCheck, Clock, Info, TriangleAlert } from 'lucide-react';
import { cx } from '../../../utils/cx';
import styles from './StatusBadge.module.css';

// Ikon dan label bawaan untuk setiap status sesuai komponen Status Badge di Figma.
const STATUS_CONFIG = {
  belum: { icon: Circle, label: 'Belum dikerjakan' },
  sedang: { icon: Clock, label: 'Sedang dikerjakan' },
  siap: { icon: CircleCheck, label: 'Siap dikumpulkan' },
  urgent: { icon: TriangleAlert, label: 'Urgent' },
  info: { icon: Info, label: 'Info' },
};

export default function StatusBadge({ status = 'info', showIcon = true, className, children }) {
  const { icon: Icon, label } = STATUS_CONFIG[status] ?? STATUS_CONFIG.info;

  return (
    <span className={cx(styles.badge, styles[status], className)}>
      {showIcon && <Icon size={14} aria-hidden="true" />}
      {children ?? label}
    </span>
  );
}
