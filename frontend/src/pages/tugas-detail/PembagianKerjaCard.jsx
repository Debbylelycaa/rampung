import { Pencil, Plus, Trash2, UserRound } from 'lucide-react';
import { ROLE_LABELS } from '../../constants/roles';
import {
  Avatar,
  Button,
  DataTable,
  IconButton,
  ProgressSelect,
  StatusBadge,
  TableCard,
} from '../../components/ui';
import styles from './TugasDetailPage.module.css';

const STATUS_BADGES = {
  belum: { status: 'belum', label: 'Belum dikerjakan' },
  sedang: { status: 'sedang', label: 'Sedang dikerjakan' },
  selesai: { status: 'siap', label: 'Selesai' },
};

/**
 * Tabel pembagian kerja anggota.
 * Anggota dapat memperbarui progres bagiannya sendiri, sedangkan ketua mengelola seluruh pembagian.
 */
export default function PembagianKerjaCard({
  items,
  currentUser,
  isKetua,
  onStatusChange,
  onAdd,
  onEdit,
  onDelete,
}) {
  const done = items.filter((item) => item.status === 'selesai').length;

  const columns = [
    {
      key: 'anggota',
      header: 'Anggota',
      width: 210,
      render: (item) =>
        item.pengguna ? (
          <div className={styles.lead}>
            <Avatar name={item.pengguna.nama} id={item.pengguna.id} />
            <div className={styles.stack}>
              <span className={styles.itemTitle}>{item.pengguna.nama}</span>
              <span className={styles.muted}>{ROLE_LABELS[item.pengguna.peran] ?? item.pengguna.peran}</span>
            </div>
          </div>
        ) : (
          <div className={styles.lead}>
            <span className={styles.emptyAvatar}>
              <UserRound size={18} aria-hidden="true" />
            </span>
            <span className={styles.muted}>Belum ditugaskan</span>
          </div>
        ),
    },
    { key: 'judul', header: 'Pekerjaan', render: (item) => <span className={styles.work}>{item.judul}</span> },
    {
      key: 'status',
      header: 'Progres',
      width: 190,
      render: (item) => {
        const isOwnPart = !isKetua && item.pengguna?.id === currentUser.id;
        if (isOwnPart) {
          return (
            <ProgressSelect
              value={item.status}
              label={`Progres ${item.judul}`}
              onChange={(status) => onStatusChange(item, status)}
            />
          );
        }
        const badge = STATUS_BADGES[item.status];
        return <StatusBadge status={badge.status}>{badge.label}</StatusBadge>;
      },
    },
    ...(isKetua
      ? [
          {
            key: 'aksi',
            header: 'Aksi',
            width: 104,
            render: (item) => (
              <div className={styles.actions}>
                <IconButton icon={Pencil} label={`Edit ${item.judul}`} onClick={() => onEdit(item)} />
                <IconButton icon={Trash2} label={`Hapus ${item.judul}`} variant="danger" onClick={() => onDelete(item)} />
              </div>
            ),
          },
        ]
      : []),
  ];

  return (
    <TableCard
      title={
        <span className={styles.titleRow}>
          Pembagian Kerja
          <StatusBadge status="info" showIcon={false}>
            {done}/{items.length} selesai
          </StatusBadge>
        </span>
      }
      subtitle="Siapa mengerjakan apa"
      toolbar={
        isKetua && (
          <Button variant="secondary" size="small" icon={Plus} onClick={onAdd}>
            Bagi Pekerjaan
          </Button>
        )
      }
    >
      <DataTable columns={columns} rows={items} emptyMessage="Belum ada pembagian kerja." />
    </TableCard>
  );
}
