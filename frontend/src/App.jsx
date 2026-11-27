import { lazy, Suspense, useEffect } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuthStore } from './stores/authStore';
import RoleGuard from './components/ui/RoleGuard';
import UpdatePrompt from './components/ui/UpdatePrompt';
import InstallPrompt from './components/ui/InstallPrompt';
import ToastContainer from './components/ui/ToastContainer';
import { api } from './services/api';

// Sondea /health periódicamente para que el banner de "servidor/BD no disponible"
// se actualice incluso si el usuario no está haciendo ninguna otra petición (ej.
// mirando una pantalla sin recargar datos). api.get ya reporta el resultado a
// serverStatusStore como efecto secundario — aquí solo hace falta ignorar el throw
// en caso de 503 (degraded) o de fallo de red (unreachable).
const HEALTH_POLL_INTERVAL_MS = 30_000;

function useServerHealthPolling() {
  useEffect(() => {
    const poll = () => { api.get('/health').catch(() => {}); };
    poll();
    const id = setInterval(poll, HEALTH_POLL_INTERVAL_MS);
    return () => clearInterval(id);
  }, []);
}

const LoginPage      = lazy(() => import('./pages/LoginPage'));
const HabeasDataPage = lazy(() => import('./pages/HabeasDataPage'));
const HomePage       = lazy(() => import('./pages/HomePage'));
const DashboardPage  = lazy(() => import('./pages/DashboardPage'));
const GeneratorPage = lazy(() => import('./pages/GeneratorPage'));
const EdilPage      = lazy(() => import('./pages/EdilPage'));
const UsersPage     = lazy(() => import('./pages/UsersPage'));
const DocTypesPage  = lazy(() => import('./pages/DocTypesPage'));
const ReportsPage   = lazy(() => import('./pages/ReportsPage'));
const AuditLogsPage = lazy(() => import('./pages/AuditLogsPage'));
const ProfilePage   = lazy(() => import('./pages/ProfilePage'));
const JalConfigPage = lazy(() => import('./pages/JalConfigPage'));
const BackupPage    = lazy(() => import('./pages/BackupPage'));
const TrasladoPage  = lazy(() => import('./pages/TrasladoPage'));
const HelpPage      = lazy(() => import('./pages/HelpPage'));

// Mientras llega el código de una pantalla: mensaje discreto, sin destellos.
function PageLoader() {
  return (
    <div role="status" className="min-h-screen flex items-center justify-center bg-bg text-ink-muted">
      Cargando…
    </div>
  );
}

export default function App() {
  const { isAuthenticated, loading } = useAuthStore();
  useServerHealthPolling();

  if (loading) return <PageLoader />;

  return (
    <>
      <UpdatePrompt />
      <InstallPrompt />
      <ToastContainer />
      <Suspense fallback={<PageLoader />}>
        <Routes>
        <Route
          path="/login"
          element={isAuthenticated ? <Navigate to="/inicio" replace /> : <LoginPage />}
        />

        <Route
          path="/habeas-data"
          element={
            <RoleGuard requireAuth roles={['administrador', 'edil', 'auxiliar']}>
              <HabeasDataPage />
            </RoleGuard>
          }
        />

        <Route
          path="/"
          element={<Navigate to={isAuthenticated ? '/inicio' : '/login'} replace />}
        />

        <Route
          path="/inicio"
          element={
            <RoleGuard requireAuth roles={['auxiliar', 'administrador', 'edil']}>
              <HomePage />
            </RoleGuard>
          }
        />

        <Route
          path="/generador"
          element={
            <RoleGuard requireAuth roles={['auxiliar', 'administrador', 'edil']}>
              <GeneratorPage />
            </RoleGuard>
          }
        />

        <Route
          path="/edil"
          element={
            <RoleGuard requireAuth roles={['edil', 'administrador']}>
              <EdilPage />
            </RoleGuard>
          }
        />

        <Route
          path="/admin"
          element={
            <RoleGuard requireAuth roles={['administrador', 'edil']}>
              <DashboardPage />
            </RoleGuard>
          }
        />

        <Route
          path="/admin/usuarios"
          element={
            <RoleGuard requireAuth roles={['administrador']}>
              <UsersPage />
            </RoleGuard>
          }
        />

        <Route
          path="/admin/tipos-documento"
          element={
            <RoleGuard requireAuth roles={['administrador']}>
              <DocTypesPage />
            </RoleGuard>
          }
        />

        <Route
          path="/reportes"
          element={
            <RoleGuard requireAuth roles={['edil', 'administrador']}>
              <ReportsPage />
            </RoleGuard>
          }
        />

        <Route
          path="/admin/auditoria"
          element={
            <RoleGuard requireAuth roles={['administrador', 'edil']}>
              <AuditLogsPage />
            </RoleGuard>
          }
        />

        <Route
          path="/admin/jal-config"
          element={
            <RoleGuard requireAuth roles={['administrador']}>
              <JalConfigPage />
            </RoleGuard>
          }
        />

        <Route
          path="/admin/configuracion/backup"
          element={
            <RoleGuard requireAuth roles={['administrador']}>
              <BackupPage />
            </RoleGuard>
          }
        />

        <Route
          path="/admin/trasladar"
          element={
            <RoleGuard requireAuth roles={['administrador']}>
              <TrasladoPage />
            </RoleGuard>
          }
        />

        <Route
          path="/perfil"
          element={
            <RoleGuard requireAuth roles={['administrador', 'edil', 'auxiliar']}>
              <ProfilePage />
            </RoleGuard>
          }
        />

        <Route
          path="/ayuda"
          element={
            <RoleGuard requireAuth roles={['administrador', 'edil', 'auxiliar']}>
              <HelpPage />
            </RoleGuard>
          }
        />

        <Route path="*" element={<Navigate to={isAuthenticated ? '/inicio' : '/login'} replace />} />
        </Routes>
      </Suspense>
    </>
  );
}
