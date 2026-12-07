import { Link } from 'react-router-dom';
import Logo from '../../layout/Logo/Logo';
import AuthHero from '../AuthHero/AuthHero';
import styles from './AuthLayout.module.css';

/**
 * Tata letak halaman login dan aktivasi.
 */
export default function AuthLayout({ heroOverline, heroDescription, children }) {
  return (
    <div className={styles.layout}>
      <div className={styles.heroColumn}>
        <AuthHero overline={heroOverline} description={heroDescription} />
      </div>

      <main className={styles.formColumn}>
        <div className={styles.mobileLogo}>
          <Logo />
        </div>
        {children}
        <Link to="/team" className={styles.teamLink}>
          Kenali tim pengembang Rampung
        </Link>
      </main>
    </div>
  );
}
