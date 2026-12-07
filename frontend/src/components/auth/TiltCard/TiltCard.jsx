import { cx } from '../../../utils/cx';
import { canUsePointerMotion } from '../motion';
import styles from './TiltCard.module.css';

const MAX_TILT = 6;

/**
 * Kartu dekoratif.
 */
export default function TiltCard({ className, children }) {
  const handlePointerMove = (event) => {
    if (!canUsePointerMotion()) {
      return;
    }
    const card = event.currentTarget;
    const rect = card.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width - 0.5;
    const y = (event.clientY - rect.top) / rect.height - 0.5;
    card.style.setProperty('--tilt-x', `${(x * MAX_TILT * 2).toFixed(2)}deg`);
    card.style.setProperty('--tilt-y', `${(-y * MAX_TILT * 2).toFixed(2)}deg`);
    card.style.setProperty('--glare-x', `${((x + 0.5) * 100).toFixed(1)}%`);
    card.style.setProperty('--glare-y', `${((y + 0.5) * 100).toFixed(1)}%`);
  };

  const handlePointerLeave = (event) => {
    event.currentTarget.style.setProperty('--tilt-x', '0deg');
    event.currentTarget.style.setProperty('--tilt-y', '0deg');
  };

  return (
    <div
      className={cx(styles.tiltCard, className)}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
    >
      {children}
    </div>
  );
}
