import { Pencil, Plus, Trash2 } from 'lucide-react';
import { Button, Checkbox, IconButton, StatusBadge, TableCard } from '../../components/ui';
import { cx } from '../../utils/cx';
import styles from './TugasDetailPage.module.css';

// Daftar persyaratan pengumpulan yang dapat dicentang oleh seluruh anggota kelompok.
export default function PersyaratanCard({ items, isKetua, onToggle, onAdd, onEdit, onDelete }) {
  const fulfilled = items.filter((item) => item.terpenuhi).length;

  return (
    <TableCard
      title={
        <span className={styles.titleRow}>
          Persyaratan Pengumpulan
          <StatusBadge status="info" showIcon={false}>
            {fulfilled}/{items.length}
          </StatusBadge>
        </span>
      }
      subtitle="Aturan pengumpulan dari dosen"
      toolbar={
        isKetua && (
          <Button variant="secondary" size="small" icon={Plus} onClick={onAdd}>
            Tambah Syarat
          </Button>
        )
      }
    >
      {items.length === 0 ? (
        <p className={styles.empty}>Belum ada persyaratan pengumpulan.</p>
      ) : (
        <ul className={styles.list}>
          {items.map((item) => (
            <li key={item.id} className={styles.requirement}>
              <Checkbox
                className={styles.check}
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
              {isKetua && (
                <div className={styles.actions}>
                  <IconButton icon={Pencil} label={`Edit ${item.deskripsi}`} onClick={() => onEdit(item)} />
                  <IconButton
                    icon={Trash2}
                    label={`Hapus ${item.deskripsi}`}
                    variant="danger"
                    onClick={() => onDelete(item)}
                  />
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </TableCard>
  );
}
