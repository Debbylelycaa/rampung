import { useState } from 'react';
import { Clock, ClipboardList, User } from 'lucide-react';
import { FormPanel, InputField, SelectField } from '../../components/ui';

const EMPTY_BAGIAN = { pengguna_id: '', judul: '', status: 'belum' };

const STATUS_OPTIONS = [
  { value: 'belum', label: 'Belum dikerjakan' },
  { value: 'sedang', label: 'Sedang dikerjakan' },
  { value: 'selesai', label: 'Selesai' },
];

// Form tambah dan edit pembagian kerja yang ditampilkan di dalam modal.
export default function BagianKerjaForm({
  initialValues = EMPTY_BAGIAN,
  isEdit = false,
  members,
  onSubmit,
  onCancel,
}) {
  const [values, setValues] = useState(initialValues);
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const memberOptions = members.map((member) => ({ value: String(member.id), label: member.nama }));

  const handleChange = (event) => {
    const { name, value } = event.target;
    setValues((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: undefined }));
  };

  const handleSubmit = async () => {
    const nextErrors = {};
    if (!values.pengguna_id) {
      nextErrors.pengguna_id = 'Pilih anggota yang mengerjakan.';
    }
    if (!values.judul.trim()) {
      nextErrors.judul = 'Pekerjaan wajib diisi.';
    }
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      return;
    }

    setIsSubmitting(true);
    try {
      await onSubmit({ pengguna_id: Number(values.pengguna_id), judul: values.judul.trim(), status: values.status });
    } catch {
      setIsSubmitting(false);
    }
  };

  return (
    <FormPanel
      title={isEdit ? 'Edit Pembagian Kerja' : 'Bagi Pekerjaan'}
      subtitle="Tentukan siapa mengerjakan bagian apa."
      submitLabel={isEdit ? 'Simpan Perubahan' : 'Simpan'}
      onSubmit={handleSubmit}
      onCancel={onCancel}
      isSubmitting={isSubmitting}
    >
      <SelectField
        label="Anggota"
        name="pengguna_id"
        icon={User}
        placeholder="Pilih anggota"
        options={memberOptions}
        value={values.pengguna_id}
        onChange={handleChange}
        error={errors.pengguna_id}
      />
      <InputField
        label="Pekerjaan"
        name="judul"
        icon={ClipboardList}
        placeholder="Contoh: Soal 1 – Pendahuluan"
        value={values.judul}
        onChange={handleChange}
        error={errors.judul}
      />
      <SelectField
        label="Progres"
        name="status"
        icon={Clock}
        options={STATUS_OPTIONS}
        value={values.status}
        onChange={handleChange}
      />
    </FormPanel>
  );
}
