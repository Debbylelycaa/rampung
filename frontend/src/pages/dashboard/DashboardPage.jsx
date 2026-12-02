import { useAuth } from '../../hooks/useAuth';

export default function DashboardPage() {
  const { user } = useAuth();
  return <h1>Halo, {user.nama}</h1>;
}
