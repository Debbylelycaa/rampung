import { PageHeader } from '../../components/layout';
import { useAuth } from '../../hooks/useAuth';
import { formatLongDate } from '../../utils/format';

export default function DashboardPage() {
  const { user } = useAuth();
  return <PageHeader eyebrow={formatLongDate()} title={`Halo, ${user.nama}!`} />;
}
