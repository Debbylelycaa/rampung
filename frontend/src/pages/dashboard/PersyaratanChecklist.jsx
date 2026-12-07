import { Card, Checkbox, ProgressBar } from '../../components/ui';
import { cx } from '../../utils/cx';
import { shortTitle } from '../../utils/format';
import styles from './DashboardPage.module.css';

// Checklist persyaratan tugas fokus yang dapat dicentang anggota dari dashboard.
export default function PersyaratanChecklist({ tugas, onToggle }) {
  const items = tugas.persyaratan;
  const fulfilled = items.filter((item) => item.terpenuhi).length;

  return (
    <Card className={styles.sideCard}>
      <div className={styles.stack}>
        <h2 className={styles.sideHeading}>Persyaratan {shortTitle(tugas.judul)}</h2>
        <p className={styles.muted}>Centang yang sudah terpenuhi</p>
      </div>

      <div className={styles.checklistProgress}>
        <ProgressBar value={fulfilled} max={items.length} label="Persyaratan terpenuhi" />
        <span className={styles.muted}>
          {fulfilled} dari {items.length}
        </span>
      </div>

      {items.length === 0 ? (
        <p className={styles.muted}>Tugas ini belum punya persyaratan pengumpulan.</p>
      ) : (
        <ul className={styles.checklist}>
          {items.map((item) => (
            <li key={item.id}>
              <Checkbox
                className={styles.checkItem}
                checked={item.terpenuhi}
                onChange={(event) => onToggle(item, event.target.checked)}
                label={
                  <span className={styles.stack}>
                    <span className={styles.itemTitle}>{item.deskripsi}</span>
                    <span className={cx(styles.muted, !item.terpenuhi && styles.pending)}>
                      {item.terpenuhi ? `Dicentang oleh ${item.pencentang?.nama ?? 'anggota'}` : 'Belum terpenuhi'}
                    </span>
                  </span>
                }
              />
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
