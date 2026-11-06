import { Outlet, Navigate, useLocation } from 'react-router-dom';
import Header from './Header';
import Footer from './Footer';
import { useAuth } from '../../auth/authContext';

export default function Layout() {
  const { compte } = useAuth();
  const location = useLocation();

  if (!compte && location.pathname !== '/login') {
    return <Navigate to="/login" replace />;
  }

  return (
    <div className="flex h-dvh flex-col relative">
      <Header />
      <main className="min-h-0 flex-1 overflow-y-auto relative">
        <Outlet />
      </main>
      {compte && <Footer />}
    </div>
  );
}
