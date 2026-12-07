import { useEffect, useRef } from 'react';
import { cx } from '../../../utils/cx';
import styles from './ManageLayout.module.css';

/**
 * Tata letak halaman kelola berisi tabel dan panel form di sisi kanan.
 * Prop panelKey dipakai untuk menggulir halaman ke panel setiap kali isi panel berganti.
 */
export default function ManageLayout({ panel, panelKey, children }) {
  const panelRef = useRef(null);

  useEffect(() => {
    if (panelKey !== undefined && panelKey !== null) {
      panelRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }, [panelKey]);

  return (
    <div className={cx(styles.layout, panel && styles.withPanel)}>
      <div className={styles.content}>{children}</div>
      {panel && (
        <div ref={panelRef} className={styles.panel}>
          {panel}
        </div>
      )}
    </div>
  );
}
