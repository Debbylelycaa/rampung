import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

// Membatasi rute untuk pengguna yang belum login
export default function GuestRoute() {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return null;
  }
  if (user !== null) {
    return <Navigate to="/dashboard" replace />;
  }
  return <Outlet />;
}
