import { useState } from 'react';

/**
 * Membagi daftar data menjadi beberapa halaman tampilan.
 * Nomor halaman otomatis dibatasi agar tetap valid ketika jumlah data berkurang.
 */
export function usePagination(items, pageSize) {
  const [page, setPage] = useState(1);
  const pageCount = Math.max(1, Math.ceil(items.length / pageSize));
  const currentPage = Math.min(page, pageCount);
  const startIndex = (currentPage - 1) * pageSize;

  return {
    page: currentPage,
    pageCount,
    setPage,
    pageItems: items.slice(startIndex, startIndex + pageSize),
    rangeStart: items.length === 0 ? 0 : startIndex + 1,
    rangeEnd: Math.min(startIndex + pageSize, items.length),
  };
}
