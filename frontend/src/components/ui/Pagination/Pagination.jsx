import { ArrowLeft, ChevronRight } from 'lucide-react';
import { cx } from '../../../utils/cx';
import styles from './Pagination.module.css';

// Navigasi halaman tabel beserta keterangan rentang data yang sedang ditampilkan.
export default function Pagination({ page, pageCount, onPageChange, summary }) {
  const pages = Array.from({ length: pageCount }, (_, index) => index + 1);

  return (
    <nav className={styles.pagination} aria-label="Navigasi halaman tabel">
      <p className={styles.summary}>{summary}</p>
      <button
        type="button"
        className={styles.page}
        onClick={() => onPageChange(page - 1)}
        disabled={page === 1}
        aria-label="Halaman sebelumnya"
      >
        <ArrowLeft size={15} aria-hidden="true" />
      </button>
      {pages.map((number) => (
        <button
          key={number}
          type="button"
          className={cx(styles.page, number === page && styles.current)}
          onClick={() => onPageChange(number)}
          aria-current={number === page ? 'page' : undefined}
        >
          {number}
        </button>
      ))}
      <button
        type="button"
        className={styles.page}
        onClick={() => onPageChange(page + 1)}
        disabled={page === pageCount}
        aria-label="Halaman berikutnya"
      >
        <ChevronRight size={15} aria-hidden="true" />
      </button>
    </nav>
  );
}
