import { Link } from 'react-router-dom';

export default function NotFoundPage() {
  return (
    <main>
      <h1>Halaman tidak ditemukan</h1>
      <p className="text-muted">Alamat yang Anda buka tidak tersedia.</p>
      <Link to="/">Kembali ke beranda</Link>
    </main>
  );
}
