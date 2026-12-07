import { useEffect, useRef, useState } from 'react';
import { Book, Pencil, Plus, Trash2 } from 'lucide-react';
import { mataKuliahApi } from '../../api';
import { PageHeader } from '../../components/layout';
import {
  Alert,
  Button,
  ConfirmDialog,
  DataTable,
  IconButton,
  IconTile,
  Pagination,
  SearchBar,
  StatusBadge,
  TableCard,
} from '../../components/ui';
import { usePagination } from '../../hooks/usePagination';
import { useToast } from '../../hooks/useToast';
import { cx } from '../../utils/cx';
import MataKuliahForm from './MataKuliahForm';
import styles from './MataKuliahPage.module.css';

const PAGE_SIZE = 8;
const TONES = ['blue', 'green', 'amber', 'neutral'];

const sortByNama = (items) => [...items].sort((a, b) => a.nama.localeCompare(b.nama, 'id'));

// Mengambil isian form saja agar kolom tambahan seperti id dan jumlah_tugas tidak ikut dikirim.
const pickFormValues = ({ nama, kode, kelas, dosen }) => ({ nama, kode, kelas, dosen });

function matchesQuery(item, query) {
  const keyword = query.trim().toLowerCase();
  return [item.nama, item.kode, item.dosen].some((text) => text.toLowerCase().includes(keyword));
}

/**
 * Halaman kelola mata kuliah khusus ketua kelompok.
 * Panel form muncul di sisi kanan saat menambah atau mengedit, sedangkan penghapusan memakai dialog konfirmasi.
 */
export default function MataKuliahPage() {
  const [items, setItems] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [query, setQuery] = useState('');
  // Berisi null saat panel tertutup, atau objek mode create dan edit beserta data yang diedit.
  const [editor, setEditor] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const panelRef = useRef(null);
  const toast = useToast();

  const filteredItems = items.filter((item) => matchesQuery(item, query));
  const { page, pageCount, setPage, pageItems, rangeStart, rangeEnd } = usePagination(filteredItems, PAGE_SIZE);

  useEffect(() => {
    let ignore = false;
    mataKuliahApi
      .list()
      .then((data) => !ignore && setItems(data))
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
  }, [toast]);

  // Di layar sempit panel berada di atas tabel, jadi halaman digulir agar form langsung terlihat.
  useEffect(() => {
    if (editor) {
      panelRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }, [editor]);

  const handleSearch = (value) => {
    setQuery(value);
    setPage(1);
  };

  const handleSubmit = async (values) => {
    try {
      if (editor.mode === 'edit') {
        const updated = await mataKuliahApi.update(editor.item.id, values);
        setItems((current) => sortByNama(current.map((item) => (item.id === updated.id ? updated : item))));
        toast.success(`${updated.nama} berhasil diperbarui.`);
      } else {
        const created = await mataKuliahApi.create(values);
        setItems((current) => sortByNama([...current, created]));
        toast.success(`${created.nama} berhasil ditambahkan.`);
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
      await mataKuliahApi.remove(deleteTarget.id);
      setItems((current) => current.filter((item) => item.id !== deleteTarget.id));
      toast.success(`${deleteTarget.nama} berhasil dihapus.`);
    } catch (error) {
      toast.error(error.message);
    } finally {
      setDeleteTarget(null);
      setIsDeleting(false);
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
      key: 'nama',
      header: 'Mata Kuliah',
      render: (item) => (
        <div className={styles.lead}>
          <IconTile icon={Book} tone={TONES[(item.id - 1) % TONES.length]} />
          <span className={styles.name}>{item.nama}</span>
        </div>
      ),
    },
    { key: 'kode', header: 'Kode', width: 110, render: (item) => <span className={styles.code}>{item.kode}</span> },
    { key: 'kelas', header: 'Kelas', width: 110 },
    { key: 'dosen', header: 'Dosen', width: 190 },
    {
      key: 'jumlah_tugas',
      header: 'Tugas',
      width: 100,
      render: (item) => (
        <StatusBadge status="info" showIcon={false}>
          {item.jumlah_tugas} tugas
        </StatusBadge>
      ),
    },
    {
      key: 'aksi',
      header: 'Aksi',
      width: 104,
      render: (item) => (
        <div className={styles.actions}>
          <IconButton icon={Pencil} label={`Edit ${item.nama}`} onClick={() => setEditor({ mode: 'edit', item })} />
          <IconButton icon={Trash2} label={`Hapus ${item.nama}`} variant="danger" onClick={() => openDelete(item)} />
        </div>
      ),
    },
  ];

  const deleteMessage =
    deleteTarget?.jumlah_tugas > 0
      ? `${deleteTarget.nama} beserta ${deleteTarget.jumlah_tugas} tugas di dalamnya akan dihapus dan tidak bisa dikembalikan.`
      : `${deleteTarget?.nama} akan dihapus dan tidak bisa dikembalikan.`;

  return (
    <>
      <PageHeader
        title="Mata Kuliah"
        subtitle="Kelola mata kuliah yang diambil kelompok semester ini"
        action={
          <Button icon={Plus} onClick={() => setEditor({ mode: 'create' })}>
            Tambah Mata Kuliah
          </Button>
        }
      />

      {loadError && (
        <Alert variant="danger" className={styles.alert}>
          {loadError}
        </Alert>
      )}

      <div className={cx(styles.main, editor && styles.withPanel)}>
        <TableCard
          className={styles.tableCard}
          title="Daftar Mata Kuliah"
          subtitle={`${items.length} mata kuliah terdaftar`}
          toolbar={<SearchBar value={query} onChange={handleSearch} placeholder="Cari mata kuliah" />}
          footer={
            <Pagination
              page={page}
              pageCount={pageCount}
              onPageChange={setPage}
              summary={
                filteredItems.length === 0
                  ? 'Tidak ada mata kuliah yang ditampilkan'
                  : `Menampilkan ${rangeStart}–${rangeEnd} dari ${filteredItems.length} mata kuliah`
              }
            />
          }
        >
          <DataTable
            columns={columns}
            rows={pageItems}
            isLoading={isLoading}
            getRowHighlight={getRowHighlight}
            emptyMessage={query ? 'Mata kuliah yang dicari tidak ditemukan.' : 'Belum ada mata kuliah.'}
          />
        </TableCard>

        {editor && (
          <div ref={panelRef} className={styles.panel}>
            <MataKuliahForm
              key={editor.mode === 'edit' ? editor.item.id : 'create'}
              isEdit={editor.mode === 'edit'}
              initialValues={editor.mode === 'edit' ? pickFormValues(editor.item) : undefined}
              onSubmit={handleSubmit}
              onCancel={() => setEditor(null)}
            />
          </div>
        )}
      </div>

      <ConfirmDialog
        isOpen={deleteTarget !== null}
        title="Hapus mata kuliah?"
        message={deleteMessage}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
        isProcessing={isDeleting}
      />
    </>
  );
}
