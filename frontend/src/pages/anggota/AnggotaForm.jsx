import { useState } from 'react';
import { IdCard, Mail, User, Users } from 'lucide-react';
import { Alert, FormPanel, InputField, SelectField } from '../../components/ui';
import styles from './AnggotaPage.module.css';

const EMPTY_ANGGOTA = { nama: '', nim: '', email: '', peran: 'anggota' };

const ROLE_OPTIONS = [
  { value: 'anggota', label: 'Anggota' },
  { value: 'ketua', label: 'Ketua' },
];

function validate(values) {
  const errors = {};
  if (!values.nama.trim()) {
    errors.nama = 'Nama lengkap wajib diisi.';
  }
  if (!values.nim.trim()) {
    errors.nim = 'NIM wajib diisi.';
  } else if (!/^\d+$/.test(values.nim.trim())) {
    errors.nim = 'NIM hanya boleh berisi angka.';
  }
  if (!values.email.trim()) {
    errors.email = 'Email wajib diisi.';
  } else if (!values.email.includes('@')) {
    errors.email = 'Format email tidak valid.';
  }
  return errors;
}

/**
 * Form tambah dan edit anggota di panel sisi kanan.
 * Anggota baru selalu berperan anggota, sedangkan peran ketua hanya dapat diserahkan kepada anggota yang akunnya aktif.
 */
export default function AnggotaForm({
  initialValues = EMPTY_ANGGOTA,
  isEdit = false,
  canChangeRole = false,
  roleNote,
  onSubmit,
  onCancel,
}) {
  const [values, setValues] = useState(initialValues);
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setValues((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: undefined }));
  };

  const handleSubmit = async () => {
    const nextErrors = validate(values);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      return;
    }

    setIsSubmitting(true);
    try {
      const isDone = await onSubmit({
        nama: values.nama.trim(),
        nim: values.nim.trim(),
        email: values.email.trim().toLowerCase(),
        peran: values.peran,
      });
      if (isDone === false) {
        setIsSubmitting(false);
      }
    } catch {
      setIsSubmitting(false);
    }
  };

  return (
    <FormPanel
      title={isEdit ? 'Edit Anggota' : 'Tambah Anggota'}
      subtitle="Data ini dipakai anggota untuk aktivasi akun."
      submitLabel={isEdit ? 'Simpan Perubahan' : 'Simpan'}
      onSubmit={handleSubmit}
      onCancel={onCancel}
      isSubmitting={isSubmitting}
    >
      <InputField
        label="Nama Lengkap"
        name="nama"
        icon={User}
        placeholder="Nama anggota"
        value={values.nama}
        onChange={handleChange}
        error={errors.nama}
        autoFocus
      />
      <div className={styles.formRow}>
        <InputField
          label="NIM"
          name="nim"
          icon={IdCard}
          placeholder="1030124xxxxx"
          inputMode="numeric"
          value={values.nim}
          onChange={handleChange}
          error={errors.nim}
        />
        <SelectField
          label="Role"
          name="peran"
          icon={Users}
          options={ROLE_OPTIONS}
          value={values.peran}
          onChange={handleChange}
          disabled={!canChangeRole}
        />
      </div>
      {roleNote && <p className={styles.note}>{roleNote}</p>}
      <InputField
        label="Email"
        name="email"
        type="email"
        icon={Mail}
        placeholder="nama@student.telkomuniversity.ac.id"
        value={values.email}
        onChange={handleChange}
        error={errors.email}
      />
      <Alert variant="info">Anggota mengaktifkan akun di halaman Register memakai NIM dan email ini.</Alert>
    </FormPanel>
  );
}
