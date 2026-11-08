import { createBrowserRouter } from 'react-router-dom';
import TerrainPage from '../pages/TerrainPage';
import OneParcelle from '../pages/OneParcelle';
import ParcellesPage from '../pages/ParcellesPage';
import Layout from '../components/shared/Layout';
import SellPage from '../pages/SellPage';
import DossiersPage from '../pages/dossiers/DossiersPage';
import LoginPage from '../pages/auth/LoginPage';
import RegisterPage from '../pages/auth/RegisterPage';
import AdminRegisterPage from '../pages/auth/AdminRegisterPage';
import ProfilePage from '../pages/profile/ProfilePage';
import AdminCompteReviewPage from '../pages/profile/AdminCompteReviewPage';
import MesDemandesPage from '../pages/demandes/MesDemandesPage';
import DemandesRecuesPage from '../pages/demandes/DemandesRecuesPage';
import DemandeDetailPage from '../pages/demandes/DemandeDetailPage';
import AdminDemandesPage from '../pages/demandes/AdminDemandesPage';
import VenteDemandesPage from '../pages/admin/VenteDemandesPage';
import VenteDetailPage from '../pages/vente/VenteDetailPage';

export const router = createBrowserRouter([
  {
    element: <Layout />,
    children: [
      { path: '/', element: <TerrainPage /> },
      { path: '/carte', element: <TerrainPage /> },
      { path: '/parcelles', element: <ParcellesPage /> },
      { path: '/parcelle/:id', element: <OneParcelle />},
      { path: '/vendre', element: <SellPage />},
      { path: '/dossiers', element: <DossiersPage />},
      { path: '/login', element: <LoginPage />},
      { path: '/register', element: <RegisterPage />},
      { path: '/auth/admin', element: <AdminRegisterPage />},
      { path: '/profil', element: <ProfilePage />},
      { path: '/demandes', element: <MesDemandesPage />},
      { path: '/demandes/recues', element: <DemandesRecuesPage />},
      { path: '/demandes/:id', element: <DemandeDetailPage />},
      { path: '/admin/demandes', element: <AdminDemandesPage />},
      { path: '/admin/dossiers', element: <VenteDemandesPage />},
      { path: '/vente/:id', element: <VenteDetailPage />},
      { path: '/admin/approbations/:id', element: <AdminCompteReviewPage />},
      { path: '/comptes/:id', element: <AdminCompteReviewPage />},
      { path: '/profil/:id', element: <AdminCompteReviewPage />},
    ],
  },
]);
