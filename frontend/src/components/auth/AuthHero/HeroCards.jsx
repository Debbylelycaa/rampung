import { CircleCheck } from 'lucide-react';
import TiltCard from '../TiltCard/TiltCard';
import styles from './AuthHero.module.css';

const MEMBERS = ['Dira', 'Andi', 'Siti', 'Budi'];
const REQUIREMENTS = ['Format file .docx', 'Tabel pernyataan', 'Unggah ke LMS'];

export function FloatingTaskCard() {
  return (
    <TiltCard className={styles.taskCard}>
      <div className={styles.taskTop}>
        <span className={styles.readyBadge}>
          <CircleCheck size={14} aria-hidden="true" />
          Siap dikumpulkan
        </span>
        <span className={styles.taskDate}>25 Nov</span>
      </div>
      <p className={styles.taskTitle}>Tugas 9 – Dasar Komputasi Awan</p>
      <p className={styles.taskMeta}>Cloud Computing · Kelompok</p>
      <div className={styles.progressTrack}>
        <span className={styles.progressFill} />
      </div>
      <div className={styles.taskBottom}>
        <span className={styles.avatars}>
          {MEMBERS.map((name, index) => (
            <span key={name} className={styles.avatar} style={{ '--index': index }} data-color={index}>
              {name.charAt(0)}
            </span>
          ))}
        </span>
        <span className={styles.taskDone}>4/4 bagian selesai</span>
      </div>
    </TiltCard>
  );
}

export function FloatingChecklist() {
  return (
    <TiltCard className={styles.checklistCard}>
      <p className={styles.checklistTitle}>Persyaratan pengumpulan</p>
      <ul className={styles.checklist}>
        {REQUIREMENTS.map((item, index) => (
          <li key={item} style={{ '--index': index }}>
            <span className={styles.checkBox}>
              <svg viewBox="0 0 12 12" aria-hidden="true">
                <path d="M2.5 6.2 5 8.6 9.5 3.6" />
              </svg>
            </span>
            {item}
          </li>
        ))}
      </ul>
    </TiltCard>
  );
}
