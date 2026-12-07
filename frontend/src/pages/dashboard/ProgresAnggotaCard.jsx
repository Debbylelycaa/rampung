import { Link } from 'react-router-dom';
import { Alert, Avatar, Card, ProgressBar } from '../../components/ui';
import styles from './DashboardPage.module.css';

// Progres setiap anggota pada tugas fokus, dihitung dari bagian kerja masing-masing.
export default function ProgresAnggotaCard({ tugas, anggota }) {
  const rows = anggota.map((member) => {
    const parts = tugas.bagian_kerja.filter((part) => part.pengguna?.id === member.id);
    return {
      member,
      parts,
      done: parts.filter((part) => part.status === 'selesai').length,
    };
  });
  const mostBehind = rows
    .map((row) => ({ ...row, remaining: row.parts.length - row.done }))
    .sort((a, b) => b.remaining - a.remaining)[0];

  return (
    <Card className={styles.sideCard}>
      <div className={styles.sideHeader}>
        <div className={styles.stack}>
          <h2 className={styles.sideHeading}>Progres Anggota</h2>
          <p className={styles.muted}>{tugas.judul}</p>
        </div>
        <Link to={`/tugas/${tugas.id}`} className={styles.manageLink}>
          Kelola
        </Link>
      </div>

      <ul className={styles.memberList}>
        {rows.map(({ member, parts, done }) => (
          <li key={member.id} className={styles.memberRow}>
            <Avatar name={member.nama} id={member.id} />
            <div className={styles.memberInfo}>
              <div className={styles.memberTop}>
                <span className={styles.itemTitle}>{member.nama}</span>
                <span className={styles.muted}>
                  {done}/{parts.length} bagian
                </span>
              </div>
              <span className={styles.muted}>
                {member.peran === 'ketua' ? 'Ketua · ' : ''}
                {parts.length > 0 ? parts.map((part) => part.judul).join(', ') : 'Belum ada bagian'}
              </span>
              <ProgressBar value={done} max={parts.length} label={`Progres ${member.nama}`} />
            </div>
          </li>
        ))}
      </ul>

      <Alert variant="info">
        {mostBehind && mostBehind.remaining > 0
          ? `${mostBehind.member.nama} masih punya ${mostBehind.remaining} bagian yang belum selesai.`
          : 'Semua bagian kerja pada tugas ini sudah selesai.'}
      </Alert>
    </Card>
  );
}
