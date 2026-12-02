import { useState } from 'react';
import { ArrowRight, Lock, Mail, UserPlus } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import { AuthCard, AuthLayout } from '../../components/auth';
import { Alert, Button, Checkbox, InputField } from '../../components/ui';
import { useAuth } from '../../hooks/useAuth';
import styles from './LoginPage.module.css';

const NOTICES = {
  forgotPassword: 'Hubungi ketua kelompok untuk mengatur ulang password akunmu.',
  registerGroup: 'Pendaftaran kelompok baru sedang disiapkan. Untuk saat ini, hubungi pengelola aplikasi.',
};

export default function LoginPage() {
  const { login } = useAuth();
  const location = useLocation();

  const [form, setForm] = useState({ identitas: location.state?.identitas ?? '', password: '' });
  const [remember, setRemember] = useState(true);
  const [fieldErrors, setFieldErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [notice, setNotice] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const successMessage = location.state?.message;

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
    setFieldErrors((current) => ({ ...current, [name]: undefined }));
  };

  const validate = () => {
    const errors = {};
    if (!form.identitas.trim()) {
      errors.identitas = 'NIM atau email wajib diisi.';
    }
    if (!form.password) {
      errors.password = 'Password wajib diisi.';
    }
    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setServerError('');
    if (!validate()) {
      return;
    }

    setIsSubmitting(true);
    try {
      await login(form.identitas.trim(), form.password, { remember });
    } catch (error) {
      setServerError(error.message);
      setIsSubmitting(false);
    }
  };

  return (
    <AuthLayout
      heroOverline="Group task manager"
      heroDescription="Kelola deadline, persyaratan, dan pembagian kerja kelompok dalam satu tempat sampai tugas benar-benar rampung."
    >
      <AuthCard
        title="Selamat datang kembali"
        subtitle="Masuk untuk melanjutkan tugas kelompokmu."
        footer={
          <>
            Ketua kelompok?{' '}
            <button type="button" className={styles.footerLink} onClick={() => setNotice('registerGroup')}>
              Daftarkan kelompok baru
            </button>
          </>
        }
      >
        <form className={styles.form} onSubmit={handleSubmit} noValidate>
          {successMessage && <Alert variant="success">{successMessage}</Alert>}
          {serverError && <Alert variant="danger">{serverError}</Alert>}

          <InputField
            label="NIM atau Email"
            name="identitas"
            icon={Mail}
            placeholder="Masukkan NIM atau email"
            autoComplete="username"
            value={form.identitas}
            onChange={handleChange}
            error={fieldErrors.identitas}
          />
          <InputField
            label="Password"
            name="password"
            type="password"
            icon={Lock}
            placeholder="Masukkan password"
            autoComplete="current-password"
            value={form.password}
            onChange={handleChange}
            error={fieldErrors.password}
          />

          <div className={styles.optionsRow}>
            <Checkbox label="Ingat saya" checked={remember} onChange={(event) => setRemember(event.target.checked)} />
            <button type="button" className={styles.textButton} onClick={() => setNotice('forgotPassword')}>
              Lupa password?
            </button>
          </div>

          {notice && <Alert variant="info">{NOTICES[notice]}</Alert>}

          <Button type="submit" icon={ArrowRight} fullWidth disabled={isSubmitting}>
            {isSubmitting ? 'Memproses...' : 'Masuk'}
          </Button>

          <p className={styles.divider}>Belum punya akun?</p>

          <Button as={Link} to="/activate" variant="secondary" icon={UserPlus} fullWidth>
            Aktivasi Akun Anggota
          </Button>
        </form>
      </AuthCard>
    </AuthLayout>
  );
}
