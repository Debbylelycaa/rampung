import { FileText } from 'lucide-react';
import { Avatar, Button, Card } from '../../components/ui';
import styles from './TugasDetailPage.module.css';

// Mengelompokkan bagian kerja per anggota. Bagian yang belum ditugaskan tidak dihitung sebagai kontribusi.
function groupByMember(parts) {
  const groups = new Map();
  parts
    .filter((part) => part.pengguna)
    .forEach((part) => {
      const group = groups.get(part.pengguna.id) ?? { pengguna: part.pengguna, pekerjaan: [] };
      group.pekerjaan.push(part.judul);
      groups.set(part.pengguna.id, group);
    });
  return [...groups.values()].sort((a, b) => a.pengguna.id - b.pengguna.id);
}

/**
 * Rekap kontribusi setiap anggota sebagai bahan tabel pernyataan.
 * Hasil salinan berformat kolom yang dipisahkan tab sehingga dapat langsung ditempel ke tabel Word.
 */
export default function KontribusiCard({ parts, onCopy }) {
  const contributors = groupByMember(parts);

  const handleCopy = () => {
    const rows = contributors.map(({ pengguna, pekerjaan }) => [pengguna.nama, pengguna.nim, pekerjaan.join(', ')]);
    const text = [['Nama', 'NIM', 'Kontribusi Tugas'], ...rows].map((row) => row.join('\t')).join('\n');
    onCopy(text);
  };

  return (
    <Card className={styles.sideCard}>
      <div className={styles.stack}>
        <h2 className={styles.sideHeading}>Rekap Kontribusi</h2>
        <p className={styles.muted}>Bahan untuk tabel pernyataan</p>
      </div>

      {contributors.length === 0 ? (
        <p className={styles.muted}>Kontribusi muncul setelah pekerjaan dibagikan kepada anggota.</p>
      ) : (
        <ul className={styles.contributors}>
          {contributors.map(({ pengguna, pekerjaan }) => (
            <li key={pengguna.id} className={styles.lead}>
              <Avatar name={pengguna.nama} id={pengguna.id} />
              <div className={styles.stack}>
                <span className={styles.itemTitle}>{pengguna.nama}</span>
                <span className={styles.muted}>{pekerjaan.join(', ')}</span>
              </div>
            </li>
          ))}
        </ul>
      )}

      <Button variant="secondary" icon={FileText} fullWidth onClick={handleCopy} disabled={contributors.length === 0}>
        Salin ke Tabel Pernyataan
      </Button>
    </Card>
  );
}
