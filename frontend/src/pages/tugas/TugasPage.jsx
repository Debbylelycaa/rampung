import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ClipboardList, Pencil, Plus, Trash2 } from 'lucide-react';
import { mataKuliahApi, tugasApi } from '../../api';
import { ManageLayout, PageHeader } from '../../components/layout';
import {
  Alert,
  Button,
  ChipGroup,
  ConfirmDialog,
  DataTable,
  IconButton,
  IconTile,
  Pagination,
  ProgressBar,
  SearchBar,
  StatusBadge,
  TableCard,
} from '../../components/ui';
import { useAuth } from '../../hooks/useAuth';
import { usePagination } from '../../hooks/usePagination';
import { useToast } from '../../hooks/useToast';
import { cx } from '../../utils/cx';
import { daysUntil, describeDeadline, formatShortDate } from '../../utils/format';
import TugasForm from './TugasForm';
import styles from './TugasPage.module.css';

const PAGE_SIZE = 8;
const ALL = 'semua';

const STATUS_LABELS = {
  belum: 'Belum dikerjakan',
  sedang: 'Sedang dikerjakan',
  siap: 'Siap dikumpulkan',
};

const sortByDeadline = (items) =>
  [...items].sort((a, b) => a.deadline.localeCompare(b.deadline) || a.judul.localeCompare(b.judul, 'id'));

const pickFormValues = ({ mata_kuliah_id, judul, deadline, format_file, tipe, deskripsi }) => ({
  mata_kuliah_id: String(mata_kuliah_id),
  judul,
  deadline,
  format_file,
  tipe,
  deskripsi,
});

/**
 * Halaman daftar tugas.
 * Seluruh anggota dapat melihat tugas, sedangkan tambah, edit, dan hapus hanya tersedia untuk ketua.
 */
export default function TugasPage() {
  const { isKetua } = useAuth();
  const toast = useToast();
  const location = useLocation();
  const [intent] = useState(() => location.state ?? {});
  const [items, setItems] = useState([]);
  const [mataKuliah, setMataKuliah] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState(ALL);
  const [editor, setEditor] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const keyword = query.trim().toLowerCase();
  const filteredItems = items.filter(
    (item) =>
      (filter === ALL || item.mata_kuliah_id === filter) &&
      [item.judul, item.mata_kuliah_nama].some((text) => text.toLowerCase().includes(keyword)),
  );
  const { page, pageCount, setPage, pageItems, rangeStart, rangeEnd } = usePagination(filteredItems, PAGE_SIZE);

  const filterOptions = [
    { value: ALL, label: 'Semua' },
    ...mataKuliah
      .filter((mk) => items.some((item) => item.mata_kuliah_id === mk.id))
      .map((mk) => ({ value: mk.id, label: mk.nama })),
  ];
  const mataKuliahOptions = mataKuliah.map((mk) => ({ value: String(mk.id), label: mk.nama }));

  useEffect(() => {
    let ignore = false;
    Promise.all([tugasApi.list(), mataKuliahApi.list()])
      .then(([tugas, daftarMataKuliah]) => {
        if (!ignore) {
          setItems(tugas);
          setMataKuliah(daftarMataKuliah);
          const itemToEdit = tugas.find((item) => item.id === intent.editId);
          if (itemToEdit) {
            setEditor({ mode: 'edit', item: itemToEdit });
          } else if (intent.create) {
            setEditor({ mode: 'create' });
          }
        }
      })
      .catch((error) => {
        if (!ignore) {
          setLoadError(error.message);
          toast.error(error.message);
        }
      })
      .finally(() => !ignore && setIsLoading(false));
    return () => {
      ignore = true;
    };
  }, [toast, intent]);

  const handleSearch = (value) => {
    setQuery(value);
    setPage(1);
  };

  const handleFilter = (value) => {
    setFilter(value);
    setPage(1);
  };

  const handleSubmit = async (values) => {
    try {
      if (editor.mode === 'edit') {
        const updated = await tugasApi.update(editor.item.id, values);
        setItems((current) => sortByDeadline(current.map((item) => (item.id === updated.id ? updated : item))));
        toast.success(`${updated.judul} berhasil diperbarui.`);
      } else {
        const created = await tugasApi.create(values);
        setItems((current) => sortByDeadline([...current, created]));
        toast.success(`${created.judul} berhasil ditambahkan.`);
      }
      setEditor(null);
    } catch (error) {
      toast.error(error.message);
      throw error;
    }
  };

  const openDelete = (item) => {
    setEditor(null);
    setDeleteTarget(item);
  };

  const handleDelete = async () => {
    setIsDeleting(true);
    try {
      await tugasApi.remove(deleteTarget.id);
      setItems((current) => current.filter((item) => item.id !== deleteTarget.id));
      toast.success(`${deleteTarget.judul} berhasil dihapus.`);
    } catch (error) {
      toast.error(error.message);
    } finally {
      setIsDeleting(false);
      setDeleteTarget(null);
    }
  };

  const getRowHighlight = (item) => {
    if (deleteTarget?.id === item.id) {
      return 'danger';
    }
    if (editor?.mode === 'edit' && editor.item.id === item.id) {
      return 'active';
    }
    return undefined;
  };

  const columns = [
    {
      key: 'judul',
      header: 'Tugas',
      render: (item) => (
        <div className={styles.lead}>
          <IconTile icon={ClipboardList} />
          <div className={styles.stack}>
            <Link to={`/tugas/${item.id}`} className={styles.title}>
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
      width: 140,
      render: (item) => {
        const isUrgent = item.status !== 'siap' && daysUntil(item.deadline) <= 3;
        return (
          <div className={styles.stack}>
            <span className={styles.date}>{formatShortDate(item.deadline)}</span>
            <span className={cx(styles.muted, isUrgent && styles.urgent)}>{describeDeadline(item.deadline)}</span>
          </div>
        );
      },
    },
    {
      key: 'format_file',
      header: 'Format',
      width: 90,
      render: (item) => (
        <StatusBadge status="info" showIcon={false}>
          {item.format_file}
        </StatusBadge>
      ),
    },
    {
      key: 'progres',
      header: 'Progres',
      width: 140,
      render: (item) => (
        <div className={styles.progress}>
          <div className={styles.progressLabel}>
            <span className={styles.muted}>Bagian</span>
            <span className={styles.date}>
              {item.bagian_selesai}/{item.bagian_total}
            </span>
          </div>
          <ProgressBar
            value={item.bagian_selesai}
            max={item.bagian_total}
            label={`Progres ${item.judul}`}
          />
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
    ...(isKetua
      ? [
          {
            key: 'aksi',
            header: 'Aksi',
            width: 104,
            render: (item) => (
              <div className={styles.actions}>
                <IconButton
                  icon={Pencil}
                  label={`Edit ${item.judul}`}
                  onClick={() => setEditor({ mode: 'edit', item })}
                />
                <IconButton
                  icon={Trash2}
                  label={`Hapus ${item.judul}`}
                  variant="danger"
                  onClick={() => openDelete(item)}
                />
              </div>
            ),
          },
        ]
      : []),
  ];

  return (
    <>
      <PageHeader
        title="Tugas"
        subtitle={isKetua ? 'Kelola tugas dari setiap mata kuliah' : 'Pantau tugas dari setiap mata kuliah'}
        action={
          isKetua && (
            <Button icon={Plus} onClick={() => setEditor({ mode: 'create' })}>
              Tambah Tugas
            </Button>
          )
        }
      />

      {loadError && (
        <Alert variant="danger" className={styles.alert}>
          {loadError}
        </Alert>
      )}

      <ManageLayout
        panelKey={editor ? (editor.item?.id ?? 'create') : null}
        panel={
          editor && (
            <TugasForm
              key={editor.mode === 'edit' ? editor.item.id : 'create'}
              isEdit={editor.mode === 'edit'}
              initialValues={editor.mode === 'edit' ? pickFormValues(editor.item) : undefined}
              mataKuliahOptions={mataKuliahOptions}
              onSubmit={handleSubmit}
              onCancel={() => setEditor(null)}
            />
          )
        }
      >
        <TableCard
          title="Daftar Tugas"
          subtitle={`${items.length} tugas aktif`}
          toolbar={<SearchBar value={query} onChange={handleSearch} placeholder="Cari judul tugas" />}
          filters={
            filterOptions.length > 1 && (
              <ChipGroup
                label="Saring berdasarkan mata kuliah"
                options={filterOptions}
                value={filter}
                onChange={handleFilter}
              />
            )
          }
          footer={
            <Pagination
              page={page}
              pageCount={pageCount}
              onPageChange={setPage}
              summary={
                filteredItems.length === 0
                  ? 'Tidak ada tugas yang ditampilkan'
                  : `Menampilkan ${rangeStart}–${rangeEnd} dari ${filteredItems.length} tugas`
              }
            />
          }
        >
          <DataTable
            columns={columns}
            rows={pageItems}
            isLoading={isLoading}
            getRowHighlight={getRowHighlight}
            emptyMessage={query || filter !== ALL ? 'Tugas yang dicari tidak ditemukan.' : 'Belum ada tugas.'}
          />
        </TableCard>
      </ManageLayout>

      <ConfirmDialog
        isOpen={deleteTarget !== null}
        title="Hapus tugas?"
        message={`${deleteTarget?.judul} beserta persyaratan dan pembagian kerjanya akan dihapus dan tidak bisa dikembalikan.`}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
        isProcessing={isDeleting}
      />
    </>
  );
}
