import { useCallback, useLayoutEffect, useRef, useState } from 'react';
import { Bell, ChevronDown, LogOut } from 'lucide-react';
import { NavLink, useLocation } from 'react-router-dom';
import { ROLE_LABELS } from '../../../constants/roles';
import { useAuth } from '../../../hooks/useAuth';
import { useToast } from '../../../hooks/useToast';
import { cx } from '../../../utils/cx';
import Avatar from '../../ui/Avatar/Avatar';
import Logo from '../Logo/Logo';
import { getVisibleNavItems } from './navItems';
import { useDismiss } from './useDismiss';
import styles from './TopNav.module.css';

export default function TopNav() {
  const { user, logout } = useAuth();
  const toast = useToast();
  const navItems = getVisibleNavItems(user.peran);

  const [openPanel, setOpenPanel] = useState(null);
  const actionsRef = useRef(null);
  const closePanel = useCallback(() => setOpenPanel(null), []);
  useDismiss(actionsRef, openPanel !== null, closePanel);

  const handleLogout = () => {
    logout();
    toast.info('Kamu sudah keluar dari Rampung.');
  };

  const togglePanel = (panel) => setOpenPanel((current) => (current === panel ? null : panel));

  const location = useLocation();
  const menuRef = useRef(null);
  const indicatorRef = useRef(null);

  useLayoutEffect(() => {
    const menu = menuRef.current;
    const indicator = indicatorRef.current;
    if (!menu || !indicator) {
      return undefined;
    }

    const moveIndicator = () => {
      const activeLink = menu.querySelector('[aria-current="page"]');
      indicator.style.opacity = activeLink ? '1' : '0';
      if (activeLink) {
        indicator.style.width = `${activeLink.offsetWidth}px`;
        indicator.style.transform = `translateX(${activeLink.offsetLeft}px)`;
      }
    };

    moveIndicator();
    const frame = requestAnimationFrame(() => {
      indicator.dataset.ready = 'true';
    });
    const observer = new ResizeObserver(moveIndicator);
    observer.observe(menu);

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, [location.pathname]);

  return (
    <>
      <header className={styles.topNav}>
        <Logo />

        <nav aria-label="Navigasi utama" className={styles.menu} ref={menuRef}>
          <span className={styles.indicator} ref={indicatorRef} aria-hidden="true" />
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) => cx(styles.link, isActive && styles.active)}
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className={styles.actions} ref={actionsRef}>
          <button
            type="button"
            className={styles.notification}
            onClick={() => togglePanel('notification')}
            aria-label="Notifikasi"
            aria-expanded={openPanel === 'notification'}
          >
            <Bell size={19} aria-hidden="true" />
          </button>

          <button
            type="button"
            className={styles.userChip}
            onClick={() => togglePanel('profile')}
            aria-label="Menu profil"
            aria-expanded={openPanel === 'profile'}
            aria-haspopup="menu"
          >
            <Avatar name={user.nama} id={user.id} size="small" />
            <span className={styles.userText}>
              <span className={styles.userName}>{user.nama}</span>
              <span className={styles.userRole}>{ROLE_LABELS[user.peran]}</span>
            </span>
            <ChevronDown size={16} aria-hidden="true" className={styles.chevron} />
          </button>

          {openPanel === 'notification' && (
            <div className={styles.panel}>
              <p className={styles.panelTitle}>Notifikasi</p>
              <p className="text-muted">Belum ada notifikasi baru.</p>
            </div>
          )}

          {openPanel === 'profile' && (
            <div className={styles.panel} role="menu">
              <button type="button" role="menuitem" className={styles.logout} onClick={handleLogout}>
                <LogOut size={16} aria-hidden="true" />
                Keluar
              </button>
            </div>
          )}
        </div>
      </header>

      <nav aria-label="Navigasi utama" className={styles.bottomNav}>
        {navItems.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) => cx(styles.bottomLink, isActive && styles.bottomActive)}
          >
            <Icon size={20} aria-hidden="true" />
            {label}
          </NavLink>
        ))}
      </nav>
    </>
  );
}
