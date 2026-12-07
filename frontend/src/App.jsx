import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppLayout } from './components/layout';
import AuthProvider from './context/AuthProvider';
import ToastProvider from './context/ToastProvider';
import ActivationPage from './pages/activation/ActivationPage';
import AnggotaPage from './pages/anggota/AnggotaPage';
import DashboardPage from './pages/dashboard/DashboardPage';
import LoginPage from './pages/login/LoginPage';
import MataKuliahPage from './pages/mata-kuliah/MataKuliahPage';
import NotFoundPage from './pages/not-found/NotFoundPage';
import TeamPage from './pages/team/TeamPage';
import TugasDetailPage from './pages/tugas-detail/TugasDetailPage';
import TugasPage from './pages/tugas/TugasPage';
import GuestRoute from './routes/GuestRoute';
import ProtectedRoute from './routes/ProtectedRoute';

export default function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <AuthProvider>
          <Routes>
            <Route element={<GuestRoute />}>
              <Route path="/login" element={<LoginPage />} />
              <Route path="/activate" element={<ActivationPage />} />
            </Route>

            <Route element={<ProtectedRoute />}>
              <Route element={<AppLayout />}>
                <Route path="/dashboard" element={<DashboardPage />} />
                <Route path="/tugas" element={<TugasPage />} />
                <Route path="/tugas/:id" element={<TugasDetailPage />} />

                <Route element={<ProtectedRoute allowedRoles={['ketua']} />}>
                  <Route path="/mata-kuliah" element={<MataKuliahPage />} />
                  <Route path="/anggota" element={<AnggotaPage />} />
                </Route>
              </Route>
            </Route>

            <Route path="/team" element={<TeamPage />} />
            <Route path="/" element={<Navigate to="/dashboard" replace />} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </AuthProvider>
      </ToastProvider>
    </BrowserRouter>
  );
}
