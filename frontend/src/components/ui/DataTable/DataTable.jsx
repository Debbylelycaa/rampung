import { cx } from '../../../utils/cx';
import styles from './DataTable.module.css';

/**
 * Tabel data generik yang dipakai di halaman kelola.
 * Setiap kolom berisi key, header, serta render opsional untuk isi sel yang tidak sekadar teks.
 * Prop getRowHighlight dapat mengembalikan active atau danger untuk menyorot baris tertentu.
 */
export default function DataTable({
  columns,
  rows,
  getRowKey = (row) => row.id,
  getRowHighlight,
  isLoading = false,
  emptyMessage = 'Belum ada data.',
}) {
  const renderBody = () => {
    if (isLoading) {
      return <StateRow colSpan={columns.length}>Memuat data...</StateRow>;
    }
    if (rows.length === 0) {
      return <StateRow colSpan={columns.length}>{emptyMessage}</StateRow>;
    }
    return rows.map((row) => (
      <tr key={getRowKey(row)} className={styles[getRowHighlight?.(row)]}>
        {columns.map((column) => (
          <td key={column.key} className={cx(column.align === 'right' && styles.alignRight)}>
            {column.render ? column.render(row) : row[column.key]}
          </td>
        ))}
      </tr>
    ));
  };

  return (
    <div className={styles.wrapper}>
      <table className={styles.table}>
        <thead>
          <tr>
            {columns.map((column) => (
              <th
                key={column.key}
                scope="col"
                style={{ width: column.width }}
                className={cx(column.align === 'right' && styles.alignRight)}
              >
                {column.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>{renderBody()}</tbody>
      </table>
    </div>
  );
}

function StateRow({ colSpan, children }) {
  return (
    <tr>
      <td colSpan={colSpan} className={styles.state}>
        {children}
      </td>
    </tr>
  );
}
