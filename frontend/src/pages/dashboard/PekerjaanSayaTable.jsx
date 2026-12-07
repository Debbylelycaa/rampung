import { ArrowRight, Book, ClipboardList } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button, DataTable, IconTile, ProgressSelect, TableCard } from '../../components/ui';
import { cx } from '../../utils/cx';
import { daysUntil, describeDeadline, formatShortDate } from '../../utils/format';
import styles from './DashboardPage.module.css';

// Daftar bagian kerja milik anggota yang progresnya dapat diperbarui langsung dari dropdown.
export default function PekerjaanSayaTable({ parts, onStatusChange }) {
  const columns = [
    {
      key: 'judul',
      header: 'Pekerjaan',
      render: (part) => (
        <div className={styles.lead}>
          <IconTile icon={ClipboardList} />
          <div className={styles.stack}>
            <span className={styles.itemTitle}>{part.judul}</span>
            <Link to={`/tugas/${part.tugas.id}`} className={styles.mutedLink}>
              {part.tugas.judul}
            </Link>
          </div>
        </div>
      ),
    },
    { key: 'mata_kuliah', header: 'Mata Kuliah', width: 190, render: (part) => part.tugas.mata_kuliah_nama },
    {
      key: 'deadline',
      header: 'Deadline',
      width: 150,
      render: (part) => (
        <div className={styles.stack}>
          <span className={styles.strong}>{formatShortDate(part.tugas.deadline)}</span>
          <span
            className={cx(styles.muted, part.status !== 'selesai' && daysUntil(part.tugas.deadline) <= 3 && styles.urgent)}
          >
            {describeDeadline(part.tugas.deadline)}
          </span>
        </div>
      ),
    },
    {
      key: 'status',
      header: 'Progres Saya',
      width: 200,
      render: (part) => (
        <ProgressSelect
          value={part.status}
          label={`Progres ${part.judul}`}
          onChange={(status) => onStatusChange(part, status)}
        />
      ),
    },
  ];

  return (
    <TableCard
      className={styles.tableCard}
      title="Pekerjaan Saya"
      subtitle="Perbarui progres langsung dari dropdown"
      toolbar={
        <Button as={Link} to="/tugas" variant="secondary" size="small" icon={Book}>
          Semua tugas
        </Button>
      }
      footer={
        <Link to="/tugas" className={styles.footerLink}>
          Lihat semua tugas
          <ArrowRight size={15} aria-hidden="true" />
        </Link>
      }
    >
      <DataTable columns={columns} rows={parts} emptyMessage="Kamu belum mendapat bagian kerja." />
    </TableCard>
  );
}
