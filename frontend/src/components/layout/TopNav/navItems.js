import { BookOpen, ClipboardList, LayoutGrid, Users } from 'lucide-react';

export const NAV_ITEMS = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutGrid },
  { to: '/mata-kuliah', label: 'Mata Kuliah', icon: BookOpen, roles: ['ketua'] },
  { to: '/tugas', label: 'Tugas', icon: ClipboardList },
  { to: '/anggota', label: 'Anggota', icon: Users, roles: ['ketua'] },
];

export function getVisibleNavItems(role) {
  return NAV_ITEMS.filter((item) => !item.roles || item.roles.includes(role));
}
