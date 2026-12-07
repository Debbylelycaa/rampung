import { useState } from 'react';
import { Book, Calendar, ClipboardList, FileText } from 'lucide-react';
import { FormPanel, InputField, SegmentedControl, SelectField } from '../../components/ui';
import { daysUntil } from '../../utils/format';
import styles from './TugasPage.module.css';

const EMPTY_TUGAS = {
  mata_kuliah_id: '',
  judul: '',
  deadline: '',
  format_file: '.docx',
  tipe: 'kelompok',
  deskripsi: '',
};

const FORMAT_OPTIONS = ['.docx', '.pdf', '.pptx', '.xlsx', '.zip'].map((format) => ({ value: format, label: format }));

const TIPE_OPTIONS = [
  { value: 'kelompok', label: 'Kelompok' },
  { value: 'individu', label: 'Individu' },
];

function validate(values, isEdit) {
  const errors = {};
  if (!values.mata_kuliah_id) {
    errors.mata_kuliah_id = 'Pilih mata kuliah.';
  }
  if (!values.judul.trim()) {
    errors.judul = 'Judul tugas wajib diisi.';
  }
  if (!values.deadline) {
    errors.deadline = 'Deadline wajib diisi.';
  } else if (!isEdit && daysUntil(values.deadline) < 0) {
    errors.deadline = 'Deadline tidak boleh sebelum hari ini.';
  }
  return errors;
}

/**
 * Form tambah dan edit tugas di panel sisi kanan.
 * Status tugas tidak diisi di sini karena dihitung otomatis dari progres pembagian kerja.
 */
export default function TugasForm({
  initialValues = EMPTY_TUGAS,
  isEdit = false,
  mataKuliahOptions,
  onSubmit,
  onCancel,
}) {
  const [values, setValues] = useState(initialValues);
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const setField = (name, value) => {
    setValues((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: undefined }));
  };

  const handleChange = (event) => setField(event.target.name, event.target.value);

  const handleSubmit = async () => {
    const nextErrors = validate(values, isEdit);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      return;
    }

    setIsSubmitting(true);
    try {
      await onSubmit({
        ...values,
        mata_kuliah_id: Number(values.mata_kuliah_id),
        judul: values.judul.trim(),
        deskripsi: values.deskripsi.trim(),
      });
    } catch {
      setIsSubmitting(false);
    }
  };

  return (
    <FormPanel
      title={isEdit ? 'Edit Tugas' : 'Tambah Tugas'}
      subtitle="Status tugas dihitung otomatis dari progres pembagian kerja."
      submitLabel={isEdit ? 'Simpan Perubahan' : 'Simpan'}
      onSubmit={handleSubmit}
      onCancel={onCancel}
      isSubmitting={isSubmitting}
    >
      <SelectField
        label="Mata Kuliah"
        name="mata_kuliah_id"
        icon={Book}
        placeholder="Pilih mata kuliah"
        options={mataKuliahOptions}
        value={values.mata_kuliah_id}
        onChange={handleChange}
        error={errors.mata_kuliah_id}
      />
      <InputField
        label="Judul Tugas"
        name="judul"
        icon={ClipboardList}
        placeholder="Contoh: Tugas 9 – Dasar Komputasi Awan"
        value={values.judul}
        onChange={handleChange}
        error={errors.judul}
      />
      <div className={styles.formRow}>
        <InputField
          label="Deadline"
          name="deadline"
          type="date"
          icon={Calendar}
          value={values.deadline}
          onChange={handleChange}
          error={errors.deadline}
        />
        <SelectField
          label="Format File"
          name="format_file"
          icon={FileText}
          options={FORMAT_OPTIONS}
          value={values.format_file}
          onChange={handleChange}
        />
      </div>
      <SegmentedControl
        label="Tipe Tugas"
        options={TIPE_OPTIONS}
        value={values.tipe}
        onChange={(value) => setField('tipe', value)}
      />
      <InputField
        label="Deskripsi"
        name="deskripsi"
        icon={FileText}
        placeholder="Tulis deskripsi singkat tugas"
        multiline
        value={values.deskripsi}
        onChange={handleChange}
      />
    </FormPanel>
  );
}
