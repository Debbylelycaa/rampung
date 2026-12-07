import { useCallback, useEffect, useState } from 'react';
import { ArrowLeft, Book, Calendar, FileText, Pencil, Trash2, Users } from 'lucide-react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { anggotaApi, bagianKerjaApi, persyaratanApi, tugasApi } from '../../api';
import { Alert, Button, ConfirmDialog, Modal, StatusBadge } from '../../components/ui';
import { useAuth } from '../../hooks/useAuth';
import { useToast } from '../../hooks/useToast';
import { cx } from '../../utils/cx';
import { daysUntil, describeDeadline, formatShortDate } from '../../utils/format';
import BagianKerjaForm from './BagianKerjaForm';
import KontribusiCard from './KontribusiCard';
import PembagianKerjaCard from './PembagianKerjaCard';
import PersyaratanCard from './PersyaratanCard';
import PersyaratanForm from './PersyaratanForm';
import ReadinessCard from './ReadinessCard';
import styles from './TugasDetailPage.module.css';

const STATUS_LABELS = {
  belum: 'Belum dikerjakan',
  sedang: 'Sedang dikerjakan',
  siap: 'Siap dikumpulkan',
};

/**
 * Halaman detail tugas berisi persyaratan, pembagian kerja, pengecekan kesiapan, dan rekap kontribusi.
 * Data dimuat ulang dari server setelah setiap perubahan agar ringkasan progres selalu sesuai.
 */
export default function TugasDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isKetua } = useAuth();
  const toast = useToast();

  const [detail, setDetail] = useState(null);
  const [members, setMembers] = useState([]);
  const [loadError, setLoadError] = useState('');
  const [readiness, setReadiness] = useState(null);
  const [isChecking, setIsChecking] = useState(false);
  // Berisi jenis form yang sedang terbuka di modal beserta data yang diedit.
  const [modal, setModal] = useState(null);
  const [deleteRequest, setDeleteRequest] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    let ignore = false;
    Promise.all([tugasApi.get(id), anggotaApi.list()])
      .then(([tugas, anggota]) => {
        if (!ignore) {
          setDetail(tugas);
          setMembers(anggota);
        }
      })
      .catch((error) => !ignore && setLoadError(error.message));
    return () => {
      ignore = true;
    };
  }, [id]);

  const refresh = useCallback(async () => {
    const [tugas, kesiapan] = await Promise.all([
      tugasApi.get(id),
      readiness ? tugasApi.readiness(id) : Promise.resolve(null),
    ]);
    setDetail(tugas);
    if (kesiapan) {
      setReadiness(kesiapan);
    }
  }, [id, readiness]);

  const runAction = async (action, successMessage) => {
    try {
      await action();
      await refresh();
      if (successMessage) {
        toast.success(successMessage);
      }
    } catch (error) {
      toast.error(error.message);
      throw error;
    }
  };

  const handleCheckReadiness = async () => {
    setIsChecking(true);
    try {
      setReadiness(await tugasApi.readiness(id));
    } catch (error) {
      toast.error(error.message);
    } finally {
      setIsChecking(false);
    }
  };

  const handleToggle = (item, checked) =>
    runAction(
      () => persyaratanApi.setChecked(item.id, checked),
      checked ? `${item.deskripsi} ditandai terpenuhi.` : `Centang ${item.deskripsi} dibatalkan.`,
    ).catch(() => {});

  const handleStatusChange = (item, status) =>
    runAction(() => bagianKerjaApi.setStatus(item.id, status), 'Progres bagian kerjamu diperbarui.').catch(() => {});

  const handlePersyaratanSubmit = async (values) => {
    const item = modal.item;
    await runAction(
      () => (item ? persyaratanApi.update(item.id, values) : persyaratanApi.create(id, values)),
      item ? 'Persyaratan berhasil diperbarui.' : 'Persyaratan berhasil ditambahkan.',
    );
    setModal(null);
  };

  const handleBagianSubmit = async (values) => {
    const item = modal.item;
    await runAction(
      () => (item ? bagianKerjaApi.update(item.id, values) : bagianKerjaApi.create(id, values)),
      item ? 'Pembagian kerja berhasil diperbarui.' : 'Pekerjaan berhasil dibagikan.',
    );
    setModal(null);
  };

  const handleDelete = async () => {
    const { type, item } = deleteRequest;
    setIsDeleting(true);
    try {
      if (type === 'tugas') {
        await tugasApi.remove(detail.id);
        toast.success(`${detail.judul} berhasil dihapus.`);
        navigate('/tugas', { replace: true });
        return;
      }
      const remove = type === 'persyaratan' ? persyaratanApi.remove : bagianKerjaApi.remove;
      await runAction(() => remove(item.id), type === 'persyaratan' ? 'Persyaratan dihapus.' : 'Pembagian kerja dihapus.');
    } catch (error) {
      if (type === 'tugas') {
        toast.error(error.message);
      }
    } finally {
      setIsDeleting(false);
      setDeleteRequest(null);
    }
  };

  const handleCopy = async (text) => {
    try {
      await navigator.clipboard.writeText(text);
      toast.success('Rekap kontribusi disalin. Tempel ke tabel pernyataan di dokumen tugas.');
    } catch {
      toast.error('Rekap gagal disalin. Izinkan akses clipboard pada browser.');
    }
  };

  if (loadError) {
    return (
      <div className={styles.page}>
        <Link to="/tugas" className={styles.backLink}>
          <ArrowLeft size={16} aria-hidden="true" />
          Kembali ke daftar tugas
        </Link>
        <Alert variant="danger">{loadError}</Alert>
      </div>
    );
  }

  if (!detail) {
    return <p className={styles.loading}>Memuat detail tugas...</p>;
  }

  const isUrgent = detail.status !== 'siap' && daysUntil(detail.deadline) <= 3;
  const deleteMessages = {
    tugas: `${detail.judul} beserta persyaratan dan pembagian kerjanya akan dihapus dan tidak bisa dikembalikan.`,
    persyaratan: `Persyaratan "${deleteRequest?.item?.deskripsi}" akan dihapus.`,
    bagian: `Pekerjaan "${deleteRequest?.item?.judul}" akan dihapus dari pembagian kerja.`,
  };

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <div className={styles.info}>
          <nav className={styles.breadcrumb} aria-label="Breadcrumb">
            <Link to="/tugas" className={styles.backLink}>
              <ArrowLeft size={16} aria-hidden="true" />
              Tugas
            </Link>
            <span className={styles.separator}>/</span>
            <span className={styles.current}>{detail.judul}</span>
          </nav>

          <div className={styles.titleLine}>
            <h1>{detail.judul}</h1>
            <StatusBadge status={detail.status}>{STATUS_LABELS[detail.status]}</StatusBadge>
          </div>

          <ul className={styles.meta}>
            <li className={styles.metaChip}>
              <Book size={15} aria-hidden="true" />
              {detail.mata_kuliah_nama}
            </li>
            <li className={cx(styles.metaChip, isUrgent && styles.metaUrgent)}>
              <Calendar size={15} aria-hidden="true" />
              {formatShortDate(detail.deadline)} · {describeDeadline(detail.deadline)}
            </li>
            <li className={styles.metaChip}>
              <FileText size={15} aria-hidden="true" />
              Format {detail.format_file}
            </li>
            <li className={styles.metaChip}>
              <Users size={15} aria-hidden="true" />
              {detail.tipe === 'kelompok' ? `Kelompok · ${detail.jumlah_anggota} anggota` : 'Individu'}
            </li>
          </ul>
          {detail.deskripsi && <p className={styles.description}>{detail.deskripsi}</p>}
        </div>

        {isKetua && (
          <div className={styles.headerActions}>
            <Button variant="secondary" icon={Pencil} onClick={() => navigate('/tugas', { state: { editId: detail.id } })}>
              Edit
            </Button>
            <Button
              variant="secondary"
              icon={Trash2}
              className={styles.dangerButton}
              onClick={() => setDeleteRequest({ type: 'tugas' })}
            >
              Hapus
            </Button>
          </div>
        )}
      </header>

      <div className={styles.main}>
        <div className={styles.column}>
          <PersyaratanCard
            items={detail.persyaratan}
            isKetua={isKetua}
            onToggle={handleToggle}
            onAdd={() => setModal({ type: 'persyaratan' })}
            onEdit={(item) => setModal({ type: 'persyaratan', item })}
            onDelete={(item) => setDeleteRequest({ type: 'persyaratan', item })}
          />
          <PembagianKerjaCard
            items={detail.bagian_kerja}
            currentUser={user}
            isKetua={isKetua}
            onStatusChange={handleStatusChange}
            onAdd={() => setModal({ type: 'bagian' })}
            onEdit={(item) => setModal({ type: 'bagian', item })}
            onDelete={(item) => setDeleteRequest({ type: 'bagian', item })}
          />
        </div>

        <div className={styles.column}>
          <ReadinessCard result={readiness} isChecking={isChecking} onCheck={handleCheckReadiness} />
          <KontribusiCard parts={detail.bagian_kerja} onCopy={handleCopy} />
        </div>
      </div>

      <Modal isOpen={modal?.type === 'persyaratan'} onClose={() => setModal(null)} label="Form persyaratan">
        {modal?.type === 'persyaratan' && (
          <PersyaratanForm
            isEdit={Boolean(modal.item)}
            initialValue={modal.item?.deskripsi}
            onSubmit={handlePersyaratanSubmit}
            onCancel={() => setModal(null)}
          />
        )}
      </Modal>

      <Modal isOpen={modal?.type === 'bagian'} onClose={() => setModal(null)} label="Form pembagian kerja">
        {modal?.type === 'bagian' && (
          <BagianKerjaForm
            isEdit={Boolean(modal.item)}
            initialValues={
              modal.item
                ? { pengguna_id: String(modal.item.pengguna_id ?? ''), judul: modal.item.judul, status: modal.item.status }
                : undefined
            }
            members={members}
            onSubmit={handleBagianSubmit}
            onCancel={() => setModal(null)}
          />
        )}
      </Modal>

      <ConfirmDialog
        isOpen={deleteRequest !== null}
        title={
          { tugas: 'Hapus tugas?', persyaratan: 'Hapus persyaratan?', bagian: 'Hapus pembagian kerja?' }[
            deleteRequest?.type
          ]
        }
        message={deleteMessages[deleteRequest?.type]}
        onConfirm={handleDelete}
        onCancel={() => setDeleteRequest(null)}
        isProcessing={isDeleting}
      />
    </div>
  );
}
