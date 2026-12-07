import { CircleAlert, CircleCheck } from 'lucide-react';
import { Button, Card, ProgressBar } from '../../components/ui';
import { cx } from '../../utils/cx';
import styles from './TugasDetailPage.module.css';

function Metric({ label, value, total }) {
  return (
    <div className={styles.metric}>
      <div className={styles.metricTop}>
        <span className={styles.muted}>{label}</span>
        <span className={styles.metricValue}>
          {value}/{total}
        </span>
      </div>
      <ProgressBar value={value} max={total} label={label} />
    </div>
  );
}

// Panel pengecekan kesiapan pengumpulan berdasarkan persyaratan dan pembagian kerja.
export default function ReadinessCard({ result, isChecking, onCheck }) {
  const StatusIcon = result?.siap ? CircleCheck : CircleAlert;

  return (
    <Card className={styles.sideCard}>
      <div className={styles.sideTitle}>
        <span className={styles.titleIcon}>
          <CircleCheck size={19} aria-hidden="true" />
        </span>
        <div className={styles.stack}>
          <h2 className={styles.sideHeading}>Submission Readiness</h2>
          <p className={styles.muted}>Cek sebelum tugas dikumpulkan</p>
        </div>
      </div>

      <Button icon={CircleCheck} fullWidth onClick={onCheck} disabled={isChecking}>
        {isChecking ? 'Mengecek...' : 'Cek Siap Kumpul'}
      </Button>

      {result && (
        <div className={cx(styles.result, result.siap ? styles.ready : styles.notReady)} aria-live="polite">
          <p className={styles.resultStatus}>
            <StatusIcon size={19} aria-hidden="true" />
            {result.siap ? 'Siap dikumpulkan' : 'Belum siap dikumpulkan'}
          </p>
          <div className={styles.metrics}>
            <Metric label="Persyaratan" value={result.persyaratan.terpenuhi} total={result.persyaratan.total} />
            <Metric label="Pembagian kerja" value={result.bagian_kerja.selesai} total={result.bagian_kerja.total} />
          </div>
          {result.siap ? (
            <p className={styles.resultNote}>Semua persyaratan terpenuhi dan seluruh bagian kerja sudah selesai.</p>
          ) : (
            <>
              <p className={styles.resultNote}>Yang perlu diselesaikan:</p>
              <ul className={styles.issues}>
                {result.kendala.map((issue) => (
                  <li key={issue}>{issue}</li>
                ))}
              </ul>
            </>
          )}
        </div>
      )}
    </Card>
  );
}
