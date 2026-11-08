import { Outlet, Navigate, useLocation } from 'react-router-dom';
import Header from './Header';
import Footer from './Footer';
import AppBackground from './AppBackground';
import { useAuth } from '../../auth/authContext';
import DossierCountsProvider from '../dossiers/DossierCountsProvider';

/** Pages accessibles sans session. */
const PUBLIC_PATHS = new Set(['/login', '/register', '/auth/admin']);

export default function Layout() {
  const { compte } = useAuth();
  const location = useLocation();

  if (!compte && !PUBLIC_PATHS.has(location.pathname)) {
    return <Navigate to="/login" replace />;
  }

  return (
    <DossierCountsProvider>
      <div className="flex h-dvh flex-col relative">
        <AppBackground />
        <Header />
        <main className="min-h-0 flex-1 overflow-y-auto relative">
          <Outlet />
        </main>
        {compte && <Footer />}
      </div>
    </DossierCountsProvider>
  );
}
