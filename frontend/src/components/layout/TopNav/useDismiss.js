import { useEffect } from 'react';

/**
 * Menutup elemen melayang (dropdown atau panel) saat pengguna mengklik di luar elemen
 * atau menekan tombol Escape.
 */
export function useDismiss(ref, isOpen, onDismiss) {
  useEffect(() => {
    if (!isOpen) {
      return undefined;
    }
    const handlePointerDown = (event) => {
      if (!ref.current?.contains(event.target)) {
        onDismiss();
      }
    };
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        onDismiss();
      }
    };
    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [ref, isOpen, onDismiss]);
}
