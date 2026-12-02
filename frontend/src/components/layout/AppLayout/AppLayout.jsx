import { Outlet, useLocation } from 'react-router-dom';
import TopNav from '../TopNav/TopNav';
import styles from './AppLayout.module.css';

export default function AppLayout() {
  const location = useLocation();

  return (
    <div className={styles.layout}>
      <TopNav />
      {/* Key berdasarkan alamat halaman memicu ulang animasi masuk setiap kali halaman berganti. */}
      <main key={location.pathname} className={styles.content}>
        <Outlet />
      </main>
    </div>
  );
}
