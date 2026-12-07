import { useState } from 'react';
import { ArrowRight, Book, ChevronRight, ClipboardList } from 'lucide-react';
import { Link } from 'react-router-dom';
import { DataTable, IconTile, ProgressBar, StatusBadge, TableCard } from '../../components/ui';
import { cx } from '../../utils/cx';
import { daysUntil, describeDeadline, formatShortDate } from '../../utils/format';
import styles from './DashboardPage.module.css';

const MAX_ROWS = 5;
const ALL = 'semua';

const STATUS_LABELS = {
  belum: 'Belum dikerjakan',
  sedang: 'Sedang dikerjakan',
  siap: 'Siap dikumpulkan',
};

// Daftar tugas dengan deadline terdekat untuk ketua, dapat disaring per mata kuliah.
export default function DeadlineTable({ tugas }) {
  const [filter, setFilter] = useState(ALL);

  const mataKuliahOptions = [...new Map(tugas.map((item) => [item.mata_kuliah_id, item.mata_kuliah_nama]))];
  const rows = tugas.filter((item) => filter === ALL || item.mata_kuliah_id === Number(filter)).slice(0, MAX_ROWS);

  const columns = [
    {
      key: 'judul',
      header: 'Tugas',
      render: (item) => (
        <div className={styles.lead}>
          <IconTile icon={ClipboardList} />
          <div className={styles.stack}>
            <Link to={`/tugas/${item.id}`} className={styles.itemTitle}>
              {item.judul}
            </Link>
            <span className={styles.muted}>{item.mata_kuliah_nama}</span>
          </div>
        </div>
      ),
    },
    {
      key: 'deadline',
      header: 'Deadline',
      width: 150,
      render: (item) => (
        <div className={styles.stack}>
          <span className={styles.strong}>{formatShortDate(item.deadline)}</span>
          <span className={cx(styles.muted, item.status !== 'siap' && daysUntil(item.deadline) <= 3 && styles.urgent)}>
            {describeDeadline(item.deadline)}
          </span>
        </div>
      ),
    },
    {
      key: 'progres',
      header: 'Progres',
      width: 170,
      render: (item) => (
        <div className={styles.progress}>
          <div className={styles.progressLabel}>
            <span className={styles.muted}>Progres</span>
            <span className={styles.strong}>
              {item.bagian_selesai}/{item.bagian_total}
            </span>
          </div>
          <ProgressBar value={item.bagian_selesai} max={item.bagian_total} label={`Progres ${item.judul}`} />
        </div>
      ),
    },
    {
      key: 'status',
      header: 'Status',
      width: 170,
      render: (item) => (
        <StatusBadge status={item.status} showIcon={false}>
          {STATUS_LABELS[item.status]}
        </StatusBadge>
      ),
    },
    {
      key: 'buka',
      header: '',
      width: 56,
      render: (item) => (
        <Link to={`/tugas/${item.id}`} className={styles.rowLink} aria-label={`Buka ${item.judul}`}>
          <ChevronRight size={18} aria-hidden="true" />
        </Link>
      ),
    },
  ];

  return (
    <TableCard
      className={styles.tableCard}
      title="Deadline Terdekat"
      subtitle="Tugas aktif dari semua mata kuliah"
      toolbar={
        <label className={styles.filterSelect}>
          <Book size={17} aria-hidden="true" />
          <select value={filter} onChange={(event) => setFilter(event.target.value)} aria-label="Saring mata kuliah">
            <option value={ALL}>Semua mata kuliah</option>
            {mataKuliahOptions.map(([id, nama]) => (
              <option key={id} value={id}>
                {nama}
              </option>
            ))}
          </select>
        </label>
      }
      footer={
        <Link to="/tugas" className={styles.footerLink}>
          Lihat semua tugas
          <ArrowRight size={15} aria-hidden="true" />
        </Link>
      }
    >
      <DataTable columns={columns} rows={rows} emptyMessage="Belum ada tugas." />
    </TableCard>
  );
}
