import { ArrowRight, BookOpen, Code, GraduationCap } from 'lucide-react';
import { Link } from 'react-router-dom';
import HeroScene from '../../components/auth/HeroScene/HeroScene';
import { HERO_SCENES } from '../../components/auth/HeroScene/scenes';
import TiltCard from '../../components/auth/TiltCard/TiltCard';
import { Logo } from '../../components/layout';
import { Avatar, Button } from '../../components/ui';
import { GROUP, TEAM_MEMBERS } from '../../constants/team';
import { useAuth } from '../../hooks/useAuth';
import styles from './TeamPage.module.css';

/**
 * Halaman profil seluruh anggota kelompok.
 * Halaman ini bersifat publik sehingga dapat dibuka tanpa login.
 */
export default function TeamPage() {
  const { user } = useAuth();

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <Logo />
        {user ? (
          <Button as={Link} to="/dashboard" size="small" icon={ArrowRight}>
            Ke Dashboard
          </Button>
        ) : (
          <Button as={Link} to="/login" size="small" icon={ArrowRight}>
            Masuk
          </Button>
        )}
      </header>

      <main>
        <section className={styles.stage}>
          <HeroScene scene={HERO_SCENES[0]} className={styles.scene} />

          <div className={styles.intro}>
            <p className={styles.overline}>
              Kelompok {GROUP.nama} · {GROUP.kelas}
            </p>
            <h1 className={styles.title}>Tim di balik Rampung.</h1>
            <p className={styles.lead}>
              Mahasiswa S1 Informatika Telkom University yang membangun Rampung, aplikasi pengelola tugas kelompok,
              untuk mata kuliah Komputasi Awan dan Terdistribusi.
            </p>
          </div>

          <ul className={styles.grid}>
            {TEAM_MEMBERS.map((member, index) => (
              <li key={member.nim} className={styles.item} style={{ '--index': index }}>
                <TiltCard className={styles.card}>
                  <div className={styles.cardTop}>
                    <Avatar name={member.nama} id={index + 1} size="large" />
                    <span className={styles.number}>{String(index + 1).padStart(2, '0')}</span>
                  </div>
                  <h2 className={styles.name}>{member.nama}</h2>
                  <p className={styles.nim}>{member.nim}</p>
                  <p className={styles.role}>{member.peran}</p>
                  <ul className={styles.focus}>
                    {member.fokus.map((item, step) => (
                      <li key={item} style={{ '--step': step }}>
                        <span className={styles.check}>
                          <svg viewBox="0 0 12 12" aria-hidden="true">
                            <path d="M2.5 6.2 5 8.6 9.5 3.6" />
                          </svg>
                        </span>
                        {item}
                      </li>
                    ))}
                  </ul>
                </TiltCard>
              </li>
            ))}
          </ul>
        </section>

        <section className={styles.about}>
          <div className={styles.aboutItem}>
            <BookOpen size={18} aria-hidden="true" />
            <div>
              <p className={styles.aboutLabel}>Mata kuliah</p>
              <p>{GROUP.mataKuliah}</p>
            </div>
          </div>
          <div className={styles.aboutItem}>
            <GraduationCap size={18} aria-hidden="true" />
            <div>
              <p className={styles.aboutLabel}>Dosen pengampu</p>
              <p>{GROUP.dosen}</p>
            </div>
          </div>
          <a className={styles.repoLink} href={GROUP.repository} target="_blank" rel="noreferrer">
            <Code size={18} aria-hidden="true" />
            Lihat kode di GitHub
          </a>
        </section>
      </main>
    </div>
  );
}
