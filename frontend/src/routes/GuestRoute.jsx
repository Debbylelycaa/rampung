import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

export default function GuestRoute() {
  const { user, isLoading } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return null;
  }
  if (user !== null) {
    return <Navigate to={location.state?.from ?? '/dashboard'} replace />;
  }
  return <Outlet />;
}
