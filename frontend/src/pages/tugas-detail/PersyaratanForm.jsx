import { useState } from 'react';
import { ListChecks } from 'lucide-react';
import { FormPanel, InputField } from '../../components/ui';

// Form tambah dan edit persyaratan pengumpulan yang ditampilkan di dalam modal.
export default function PersyaratanForm({ initialValue = '', isEdit = false, onSubmit, onCancel }) {
  const [deskripsi, setDeskripsi] = useState(initialValue);
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async () => {
    if (!deskripsi.trim()) {
      setError('Persyaratan wajib diisi.');
      return;
    }
    setIsSubmitting(true);
    try {
      await onSubmit({ deskripsi: deskripsi.trim() });
    } catch {
      setIsSubmitting(false);
    }
  };

  return (
    <FormPanel
      title={isEdit ? 'Edit Syarat' : 'Tambah Syarat'}
      subtitle="Tulis aturan pengumpulan dari dosen."
      submitLabel={isEdit ? 'Simpan Perubahan' : 'Simpan'}
      onSubmit={handleSubmit}
      onCancel={onCancel}
      isSubmitting={isSubmitting}
    >
      <InputField
        label="Persyaratan"
        icon={ListChecks}
        placeholder="Contoh: Format file .docx"
        value={deskripsi}
        onChange={(event) => {
          setDeskripsi(event.target.value);
          setError('');
        }}
        error={error}
        autoFocus
      />
    </FormPanel>
  );
}
