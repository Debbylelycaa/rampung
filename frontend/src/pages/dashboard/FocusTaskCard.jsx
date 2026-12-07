import { ArrowRight, CircleAlert, CircleCheck } from 'lucide-react';
import { Link } from 'react-router-dom';
import HeroScene from '../../components/auth/HeroScene/HeroScene';
import { HERO_SCENES } from '../../components/auth/HeroScene/scenes';
import { Button, StatusBadge } from '../../components/ui';
import { cx } from '../../utils/cx';
import { daysUntil, describeDeadline, formatShortDate } from '../../utils/format';
import styles from './DashboardPage.module.css';

// Sorotan tugas dengan deadline terdekat yang belum siap dikumpulkan.
export default function FocusTaskCard({ tugas }) {
  const isReady = tugas.status === 'siap';
  const isUrgent = !isReady && daysUntil(tugas.deadline) <= 3;
  const StatusIcon = isReady ? CircleCheck : CircleAlert;

  return (
    <section className={styles.focusCard} aria-label="Tugas terdekat">
      <HeroScene scene={HERO_SCENES[0]} className={styles.focusThumb} />

      <div className={styles.focusInfo}>
        <div className={styles.focusChips}>
          <span className={cx(styles.chip, isUrgent ? styles.chipDanger : styles.chipMuted)}>
            <CircleAlert size={14} aria-hidden="true" />
            Deadline {describeDeadline(tugas.deadline).toLowerCase()}
          </span>
          <span className={cx(styles.chip, styles.chipInfo)}>{tugas.mata_kuliah_nama}</span>
        </div>
        <h2 className={styles.focusTitle}>{tugas.judul}</h2>
        <p className={styles.muted}>
          {formatShortDate(tugas.deadline)} · Format {tugas.format_file} ·{' '}
          {tugas.tipe === 'kelompok' ? 'Kelompok' : 'Individu'}
        </p>
      </div>

      <dl className={styles.focusMetrics}>
        <div>
          <dt>Persyaratan</dt>
          <dd>
            {tugas.persyaratan_terpenuhi}/{tugas.persyaratan_total}
          </dd>
        </div>
        <div>
          <dt>Pembagian kerja</dt>
          <dd>
            {tugas.bagian_selesai}/{tugas.bagian_total}
          </dd>
        </div>
      </dl>

      <StatusBadge status={isReady ? 'siap' : 'sedang'} showIcon={false} className={styles.focusBadge}>
        <StatusIcon size={14} aria-hidden="true" />
        {isReady ? 'Siap dikumpulkan' : 'Belum siap dikumpulkan'}
      </StatusBadge>

      <Button as={Link} to={`/tugas/${tugas.id}`} icon={ArrowRight}>
        Lihat Detail
      </Button>
    </section>
  );
}
