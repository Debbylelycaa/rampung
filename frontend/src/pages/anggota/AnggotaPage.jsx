import { useEffect, useState } from 'react';
import { Crown, Pencil, Plus, Trash2 } from 'lucide-react';
import { anggotaApi } from '../../api';
import { ManageLayout, PageHeader } from '../../components/layout';
import {
  Alert,
  Avatar,
  Button,
  ConfirmDialog,
  DataTable,
  IconButton,
  Pagination,
  SearchBar,
  StatusBadge,
  TableCard,
} from '../../components/ui';
import { useAuth } from '../../hooks/useAuth';
import { usePagination } from '../../hooks/usePagination';
import { useToast } from '../../hooks/useToast';
import AnggotaForm from './AnggotaForm';
import styles from './AnggotaPage.module.css';

const PAGE_SIZE = 8;

const ketuaFirst = (a, b) => Number(b.peran === 'ketua') - Number(a.peran === 'ketua');
const sortAnggota = (items) => [...items].sort((a, b) => ketuaFirst(a, b) || a.nama.localeCompare(b.nama, 'id'));

const pickFormValues = ({ nama, nim, email, peran }) => ({ nama, nim, email, peran });

function matchesQuery(item, query) {
  const keyword = query.trim().toLowerCase();
  return [item.nama, item.nim, item.email].some((text) => text.toLowerCase().includes(keyword));
}

/**
 * Halaman kelola anggota khusus ketua kelompok.
 * Anggota baru terdaftar dalam status belum aktif sampai ia membuat password di halaman aktivasi.
 */
export default function AnggotaPage() {
  const { user, refreshUser } = useAuth();
  const toast = useToast();
  const [items, setItems] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [query, setQuery] = useState('');
  const [editor, setEditor] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [transferRequest, setTransferRequest] = useState(null);
  const [isTransferring, setIsTransferring] = useState(false);

  const filteredItems = items.filter((item) => matchesQuery(item, query));
  const activeCount = items.filter((item) => item.akun_aktif).length;
  const { page, pageCount, setPage, pageItems, rangeStart, rangeEnd } = usePagination(filteredItems, PAGE_SIZE);

  useEffect(() => {
    let ignore = false;
    anggotaApi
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

  const handleSearch = (value) => {
    setQuery(value);
    setPage(1);
  };

  const handleSubmit = async (values) => {
    const isTransfer = editor.mode === 'edit' && values.peran === 'ketua' && editor.item.peran !== 'ketua';
    if (isTransfer) {
      setTransferRequest({ item: editor.item, values });
      return false;
    }

    try {
      if (editor.mode === 'edit') {
        const updated = await anggotaApi.update(editor.item.id, values);
        setItems((current) => sortAnggota(current.map((item) => (item.id === updated.id ? updated : item))));
        toast.success(`Data ${updated.nama} berhasil diperbarui.`);
        if (updated.id === user.id) {
          await refreshUser();
        }
      } else {
        const created = await anggotaApi.create(values);
        setItems((current) => sortAnggota([...current, created]));
        toast.success(`${created.nama} berhasil ditambahkan. Minta ia mengaktifkan akunnya.`);
      }
      setEditor(null);
    } catch (error) {
      toast.error(error.message);
      throw error;
    }
  };

  const handleTransfer = async () => {
    setIsTransferring(true);
    try {
      await anggotaApi.update(transferRequest.item.id, transferRequest.values);
      toast.success(`${transferRequest.values.nama} sekarang menjadi ketua kelompok.`);
      await refreshUser();
    } catch (error) {
      toast.error(error.message);
      setIsTransferring(false);
      setTransferRequest(null);
    }
  };

  const getRoleNote = (item) => {
    if (!item) {
      return 'Anggota baru selalu terdaftar sebagai anggota.';
    }
    if (item.id === user.id) {
      return 'Role ketua tidak dapat diubah dari akunmu sendiri.';
    }
    if (!item.akun_aktif) {
      return 'Peran ketua dapat diserahkan setelah akun ini aktif.';
    }
    return 'Pilih Ketua untuk menyerahkan peran ketua kepada anggota ini.';
  };

  const openDelete = (item) => {
    setEditor(null);
    setDeleteTarget(item);
  };

  const handleDelete = async () => {
    setIsDeleting(true);
    try {
      await anggotaApi.remove(deleteTarget.id);
      setItems((current) => current.filter((item) => item.id !== deleteTarget.id));
      toast.success(`${deleteTarget.nama} berhasil dikeluarkan dari kelompok.`);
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
      key: 'nama',
      header: 'Nama',
      render: (item) => (
        <div className={styles.lead}>
          <Avatar name={item.nama} id={item.id} />
          <div className={styles.identity}>
            <span className={styles.name}>{item.nama}</span>
            <span className={styles.email}>{item.email}</span>
          </div>
        </div>
      ),
    },
    { key: 'nim', header: 'NIM', width: 140, render: (item) => <span className={styles.nim}>{item.nim}</span> },
    {
      key: 'peran',
      header: 'Role',
      width: 110,
      render: (item) => (
        <StatusBadge status={item.peran === 'ketua' ? 'info' : 'belum'} showIcon={false}>
          {item.peran === 'ketua' ? 'Ketua' : 'Anggota'}
        </StatusBadge>
      ),
    },
    {
      key: 'akun_aktif',
      header: 'Status Akun',
      width: 160,
      render: (item) =>
        item.akun_aktif ? (
          <StatusBadge status="siap">Aktif</StatusBadge>
        ) : (
          <StatusBadge status="sedang">Belum aktivasi</StatusBadge>
        ),
    },
    { key: 'jumlah_bagian', header: 'Bagian', width: 100, render: (item) => `${item.jumlah_bagian} bagian` },
    {
      key: 'aksi',
      header: 'Aksi',
      width: 104,
      render: (item) => {
        const isSelf = item.id === user.id;
        return (
          <div className={styles.actions}>
            <IconButton icon={Pencil} label={`Edit ${item.nama}`} onClick={() => setEditor({ mode: 'edit', item })} />
            <IconButton
              icon={Trash2}
              label={isSelf ? 'Kamu tidak dapat menghapus akunmu sendiri' : `Hapus ${item.nama}`}
              variant="danger"
              disabled={isSelf}
              onClick={() => openDelete(item)}
            />
          </div>
        );
      },
    },
  ];

  const deleteMessage =
    deleteTarget?.jumlah_bagian > 0
      ? `${deleteTarget.nama} akan dikeluarkan dari kelompok. Bagian kerja yang sudah ditugaskan padanya perlu dibagi ulang.`
      : `${deleteTarget?.nama} akan dikeluarkan dari kelompok.`;

  return (
    <>
      <PageHeader
        title="Anggota"
        subtitle="Kelola anggota kelompok dan role-nya"
        action={
          <Button icon={Plus} onClick={() => setEditor({ mode: 'create' })}>
            Tambah Anggota
          </Button>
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
            <AnggotaForm
              key={editor.mode === 'edit' ? editor.item.id : 'create'}
              isEdit={editor.mode === 'edit'}
              canChangeRole={Boolean(editor.item && editor.item.id !== user.id && editor.item.akun_aktif)}
              roleNote={getRoleNote(editor.item)}
              initialValues={editor.mode === 'edit' ? pickFormValues(editor.item) : undefined}
              onSubmit={handleSubmit}
              onCancel={() => setEditor(null)}
            />
          )
        }
      >
        <TableCard
          title="Daftar Anggota"
          subtitle={`${items.length} anggota · ${activeCount} akun aktif`}
          toolbar={<SearchBar value={query} onChange={handleSearch} placeholder="Cari nama atau NIM" />}
          footer={
            <Pagination
              page={page}
              pageCount={pageCount}
              onPageChange={setPage}
              summary={
                filteredItems.length === 0
                  ? 'Tidak ada anggota yang ditampilkan'
                  : `Menampilkan ${rangeStart}–${rangeEnd} dari ${filteredItems.length} anggota`
              }
            />
          }
        >
          <DataTable
            columns={columns}
            rows={pageItems}
            isLoading={isLoading}
            getRowHighlight={getRowHighlight}
            emptyMessage={query ? 'Anggota yang dicari tidak ditemukan.' : 'Belum ada anggota.'}
          />
        </TableCard>
      </ManageLayout>

      <ConfirmDialog
        isOpen={deleteTarget !== null}
        title="Hapus anggota?"
        message={deleteMessage}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
        isProcessing={isDeleting}
      />

      <ConfirmDialog
        isOpen={transferRequest !== null}
        icon={Crown}
        tone="info"
        title="Serahkan peran ketua?"
        message={`${transferRequest?.values.nama} akan menjadi ketua kelompok. Kamu akan menjadi anggota dan tidak bisa lagi mengelola mata kuliah, anggota, dan tugas.`}
        confirmLabel="Ya, Serahkan"
        processingLabel="Menyerahkan..."
        onConfirm={handleTransfer}
        onCancel={() => setTransferRequest(null)}
        isProcessing={isTransferring}
      />
    </>
  );
}
