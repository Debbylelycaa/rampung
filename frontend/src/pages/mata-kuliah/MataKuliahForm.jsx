import { useState } from 'react';
import { Book, IdCard, User, Users } from 'lucide-react';
import { FormPanel, InputField } from '../../components/ui';
import styles from './MataKuliahPage.module.css';

const EMPTY_MATA_KULIAH = { nama: '', kode: '', kelas: '', dosen: '' };

const REQUIRED_MESSAGES = {
  nama: 'Nama mata kuliah wajib diisi.',
  kode: 'Kode wajib diisi.',
  kelas: 'Kelas wajib diisi.',
  dosen: 'Dosen pengampu wajib diisi.',
};

/**
 * Form tambah dan edit mata kuliah di panel sisi kanan.
 */
export default function MataKuliahForm({ initialValues = EMPTY_MATA_KULIAH, isEdit = false, onSubmit, onCancel }) {
  const [values, setValues] = useState(initialValues);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (event) => {
    const { name, value } = event.target;
    // Kode mata kuliah selalu ditulis dengan huruf kapital, sama seperti yang disimpan backend.
    const nextValue = name === 'kode' ? value.toUpperCase() : value;
    setValues((current) => ({ ...current, [name]: nextValue }));
    setErrors((current) => ({ ...current, [name]: undefined }));
  };

  const validate = () => {
    const nextErrors = {};
    Object.entries(REQUIRED_MESSAGES).forEach(([field, message]) => {
      if (!values[field].trim()) {
        nextErrors[field] = message;
      }
    });
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async () => {
    setServerError('');
    if (!validate()) {
      return;
    }

    setIsSubmitting(true);
    try {
      const trimmed = Object.fromEntries(Object.entries(values).map(([key, value]) => [key, value.trim()]));
      // Setelah berhasil, halaman menutup panel sehingga state di sini tidak perlu diubah lagi.
      await onSubmit(trimmed);
    } catch (error) {
      setServerError(error.message);
      setIsSubmitting(false);
    }
  };

  return (
    <FormPanel
      title={isEdit ? 'Edit Mata Kuliah' : 'Tambah Mata Kuliah'}
      subtitle={
        isEdit ? 'Ubah data lalu simpan perubahan.' : 'Isi data lalu simpan. Pilih ikon pensil pada tabel untuk mengubah data.'
      }
      submitLabel={isEdit ? 'Simpan Perubahan' : 'Simpan'}
      onSubmit={handleSubmit}
      onCancel={onCancel}
      isSubmitting={isSubmitting}
      error={serverError}
    >
      <InputField
        label="Nama Mata Kuliah"
        name="nama"
        icon={Book}
        placeholder="Contoh: Cloud Computing"
        value={values.nama}
        onChange={handleChange}
        error={errors.nama}
        autoFocus
      />
      <div className={styles.formRow}>
        <InputField
          label="Kode"
          name="kode"
          icon={IdCard}
          placeholder="CC101"
          value={values.kode}
          onChange={handleChange}
          error={errors.kode}
        />
        <InputField
          label="Kelas"
          name="kelas"
          icon={Users}
          placeholder="IF-48-07"
          value={values.kelas}
          onChange={handleChange}
          error={errors.kelas}
        />
      </div>
      <InputField
        label="Dosen Pengampu"
        name="dosen"
        icon={User}
        placeholder="Nama dosen"
        value={values.dosen}
        onChange={handleChange}
        error={errors.dosen}
      />
    </FormPanel>
  );
}
