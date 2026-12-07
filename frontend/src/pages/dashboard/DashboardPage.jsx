import { useCallback, useEffect, useState } from 'react';
import { CircleAlert, CircleCheck, ClipboardList, Clock, Plus, Search } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { bagianKerjaApi, dashboardApi, persyaratanApi } from '../../api';
import { PageHeader } from '../../components/layout';
import { Alert, Button, StatCard } from '../../components/ui';
import { useAuth } from '../../hooks/useAuth';
import { useToast } from '../../hooks/useToast';
import { daysUntil, formatDayMonth, formatLongDate, shortTitle } from '../../utils/format';
import DeadlineTable from './DeadlineTable';
import FocusTaskCard from './FocusTaskCard';
import PekerjaanSayaTable from './PekerjaanSayaTable';
import PersyaratanChecklist from './PersyaratanChecklist';
import ProgresAnggotaCard from './ProgresAnggotaCard';
import styles from './DashboardPage.module.css';

function describeDays(isoDate) {
  const days = daysUntil(isoDate);
  if (days < 0) {
    return `Lewat ${-days} hari`;
  }
  return days === 0 ? 'Hari ini' : `${days} hari`;
}

function buildKetuaStats(data) {
  const { tugas, fokus } = data;
  const ready = tugas.filter((item) => item.status === 'siap');
  const mataKuliahCount = new Set(tugas.map((item) => item.mata_kuliah_id)).size;
  return [
    {
      icon: ClipboardList,
      tone: 'blue',
      label: 'Tugas aktif',
      value: tugas.length,
      note: `dari ${mataKuliahCount} mata kuliah`,
    },
    {
      icon: CircleCheck,
      tone: 'green',
      label: 'Siap dikumpulkan',
      value: ready.length,
      note: ready.length > 0 ? ready.map((item) => shortTitle(item.judul)).join(', ') : 'Belum ada yang siap',
    },
    {
      icon: CircleAlert,
      tone: 'amber',
      label: 'Belum siap',
      value: tugas.length - ready.length,
      note: 'perlu dilengkapi',
    },
    {
      icon: Clock,
      tone: 'red',
      label: 'Deadline terdekat',
      value: fokus ? describeDays(fokus.deadline) : '-',
      note: fokus ? `${shortTitle(fokus.judul)} · ${formatDayMonth(fokus.deadline)}` : 'Belum ada tugas',
    },
  ];
}

function buildAnggotaStats(data) {
  const parts = data.pekerjaan_saya;
  const done = parts.filter((part) => part.status === 'selesai');
  const inProgress = parts.filter((part) => part.status === 'sedang').length;
  const nearest = parts.find((part) => part.status !== 'selesai')?.tugas ?? data.fokus;
  return [
    {
      icon: ClipboardList,
      tone: 'blue',
      label: 'Pekerjaan saya',
      value: parts.length,
      note: `di ${new Set(parts.map((part) => part.tugas_id)).size} tugas berbeda`,
    },
    {
      icon: CircleCheck,
      tone: 'green',
      label: 'Selesai',
      value: done.length,
      note: done.length > 0 ? `${done[0].judul} – ${shortTitle(done[0].tugas.judul)}` : 'Belum ada yang selesai',
    },
    {
      icon: CircleAlert,
      tone: 'amber',
      label: 'Belum selesai',
      value: parts.length - done.length,
      note: `${inProgress} sedang dikerjakan`,
    },
    {
      icon: Clock,
      tone: 'red',
      label: 'Deadline terdekat',
      value: nearest ? describeDays(nearest.deadline) : '-',
      note: nearest ? `${shortTitle(nearest.judul)} · ${formatDayMonth(nearest.deadline)}` : 'Tidak ada tenggat',
    },
  ];
}

/**
 * Dashboard ketua dan anggota.
 * Ketua memantau seluruh tugas dan progres anggota, sedangkan anggota fokus pada pekerjaan dan persyaratan miliknya.
 */
export default function DashboardPage() {
  const { user, isKetua } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loadError, setLoadError] = useState('');

  useEffect(() => {
    let ignore = false;
    dashboardApi
      .get()
      .then((result) => !ignore && setData(result))
      .catch((error) => !ignore && setLoadError(error.message));
    return () => {
      ignore = true;
    };
  }, []);

  const runAction = useCallback(
    async (action, successMessage) => {
      try {
        await action();
        setData(await dashboardApi.get());
        toast.success(successMessage);
      } catch (error) {
        toast.error(error.message);
      }
    },
    [toast],
  );

  const handleStatusChange = (part, status) =>
    runAction(() => bagianKerjaApi.setStatus(part.id, status), `Progres ${part.judul} diperbarui.`);

  const handleToggle = (item, checked) =>
    runAction(
      () => persyaratanApi.setChecked(item.id, checked),
      checked ? `${item.deskripsi} ditandai terpenuhi.` : `Centang ${item.deskripsi} dibatalkan.`,
    );

  const stats = data ? (isKetua ? buildKetuaStats(data) : buildAnggotaStats(data)) : [];

  return (
    <div className={styles.page}>
      <PageHeader
        eyebrow={formatLongDate()}
        title={`Halo, ${user.nama}!`}
        action={
          <>
            <Button variant="secondary" icon={Search} onClick={() => navigate('/tugas')}>
              Cari tugas
            </Button>
            {isKetua && (
              <Button icon={Plus} onClick={() => navigate('/tugas', { state: { create: true } })}>
                Tambah Tugas
              </Button>
            )}
          </>
        }
      />

      {loadError && <Alert variant="danger">{loadError}</Alert>}
      {!data && !loadError && <p className={styles.loading}>Memuat dashboard...</p>}

      {data && (
        <>
          <div className={styles.stats}>
            {stats.map((stat) => (
              <StatCard key={stat.label} {...stat} />
            ))}
          </div>

          <div className={styles.main}>
            {isKetua ? (
              <DeadlineTable tugas={data.tugas} />
            ) : (
              <PekerjaanSayaTable parts={data.pekerjaan_saya} onStatusChange={handleStatusChange} />
            )}

            {data.fokus &&
              (isKetua ? (
                <ProgresAnggotaCard tugas={data.fokus} anggota={data.anggota} />
              ) : (
                <PersyaratanChecklist tugas={data.fokus} onToggle={handleToggle} />
              ))}
          </div>

          {data.fokus && <FocusTaskCard tugas={data.fokus} />}
        </>
      )}
    </div>
  );
}
