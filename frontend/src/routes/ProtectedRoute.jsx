import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

// Membatasi rute untuk pengguna yang sudah login dan, jika diisi, hanya untuk peran tertentu.
export default function ProtectedRoute({ allowedRoles }) {
  const { user, isLoading } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return null;
  }
  if (user === null) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }
  if (allowedRoles && !allowedRoles.includes(user.peran)) {
    return <Navigate to="/dashboard" replace />;
  }
  return <Outlet />;
}
