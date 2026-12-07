import { Search } from 'lucide-react';
import { cx } from '../../../utils/cx';
import styles from './SearchBar.module.css';

// Kotak pencarian untuk menyaring isi tabel.
export default function SearchBar({ value, onChange, placeholder = 'Cari', className, ...props }) {
  return (
    <label className={cx(styles.searchBar, className)}>
      <Search size={17} aria-hidden="true" />
      <input
        type="search"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        aria-label={placeholder}
        className={styles.input}
        {...props}
      />
    </label>
  );
}
