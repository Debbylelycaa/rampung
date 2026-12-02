import { useState } from 'react';
import { IdCard, Lock, Mail, User, UserPlus } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { authApi } from '../../api';
import { AuthCard, AuthLayout } from '../../components/auth';
import { Alert, Button, InputField } from '../../components/ui';
import styles from './ActivationPage.module.css';

const MIN_PASSWORD_LENGTH = 8;

const INITIAL_FORM = { nim: '', email: '', password: '', confirmPassword: '' };

export default function ActivationPage() {
  const navigate = useNavigate();

  const [form, setForm] = useState(INITIAL_FORM);
  const [fieldErrors, setFieldErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [lookup, setLookup] = useState({ key: '', nama: '', isChecking: false });

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
    setFieldErrors((current) => ({ ...current, [name]: undefined }));
  };

  const checkAccount = async () => {
    const nim = form.nim.trim();
    const email = form.email.trim();
    const key = `${nim}|${email.toLowerCase()}`;
    if (!nim || !email || key === lookup.key) {
      return;
    }

    setServerError('');
    setLookup({ key, nama: '', isChecking: true });
    try {
      const { nama } = await authApi.checkActivation(nim, email);
      setLookup({ key, nama, isChecking: false });
    } catch (error) {
      setLookup({ key, nama: '', isChecking: false });
      setServerError(error.message);
    }
  };

  const validate = () => {
    const errors = {};
    if (!form.nim.trim()) {
      errors.nim = 'NIM wajib diisi.';
    }
    if (!form.email.trim()) {
      errors.email = 'Email wajib diisi.';
    }
    if (form.password.length < MIN_PASSWORD_LENGTH) {
      errors.password = `Password minimal ${MIN_PASSWORD_LENGTH} karakter.`;
    }
    if (form.confirmPassword !== form.password) {
      errors.confirmPassword = 'Konfirmasi password tidak sama.';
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
      await authApi.activate({ nim: form.nim.trim(), email: form.email.trim(), password: form.password });
      navigate('/login', {
        replace: true,
        state: { message: 'Akun berhasil diaktifkan. Silakan login.', identitas: form.nim.trim() },
      });
    } catch (error) {
      setServerError(error.message);
      setIsSubmitting(false);
    }
  };

  return (
    <AuthLayout
      heroOverline="Bergabung dengan kelompok"
      heroDescription="Aktifkan akunmu memakai NIM yang sudah didaftarkan ketua, lalu mulai kerjakan bagianmu bersama tim."
    >
      <AuthCard
        wide
        title="Aktivasi Akun Anggota"
        subtitle="Lengkapi data untuk mengaktifkan akunmu."
        footer={
          <>
            Sudah punya akun? <Link to="/login">Masuk</Link>
          </>
        }
      >
        <form className={styles.form} onSubmit={handleSubmit} noValidate>
          <Alert variant="info">
            Gunakan NIM dan email yang sudah didaftarkan oleh ketua kelompok. Hubungi ketua jika datamu belum terdaftar.
          </Alert>
          {serverError && <Alert variant="danger">{serverError}</Alert>}

          <div className={styles.row}>
            <InputField
              label="NIM"
              name="nim"
              icon={IdCard}
              placeholder="Masukkan NIM"
              inputMode="numeric"
              value={form.nim}
              onChange={handleChange}
              onBlur={checkAccount}
              error={fieldErrors.nim}
            />
            <InputField
              label="Email"
              name="email"
              type="email"
              icon={Mail}
              placeholder="nama@student.ac.id"
              autoComplete="email"
              value={form.email}
              onChange={handleChange}
              onBlur={checkAccount}
              error={fieldErrors.email}
            />
          </div>

          <InputField
            label="Nama Lengkap"
            icon={User}
            placeholder={lookup.isChecking ? 'Mengecek data...' : 'Terisi otomatis setelah NIM dicek'}
            value={lookup.nama}
            readOnly
          />

          <div className={styles.row}>
            <InputField
              label="Password"
              name="password"
              type="password"
              icon={Lock}
              placeholder="Buat password"
              autoComplete="new-password"
              value={form.password}
              onChange={handleChange}
              error={fieldErrors.password}
            />
            <InputField
              label="Konfirmasi Password"
              name="confirmPassword"
              type="password"
              icon={Lock}
              placeholder="Ulangi password"
              autoComplete="new-password"
              value={form.confirmPassword}
              onChange={handleChange}
              error={fieldErrors.confirmPassword}
            />
          </div>

          <Button type="submit" icon={UserPlus} fullWidth disabled={isSubmitting} className={styles.submit}>
            {isSubmitting ? 'Memproses...' : 'Aktivasi Akun'}
          </Button>
        </form>
      </AuthCard>
    </AuthLayout>
  );
}
