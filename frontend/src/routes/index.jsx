import { createBrowserRouter } from 'react-router-dom';
import TerrainPage from '../pages/TerrainPage';
import OneParcelle from '../pages/OneParcelle';
import ParcellesPage from '../pages/ParcellesPage';
import Layout from '../components/shared/Layout';
import SellPage from '../pages/SellPage';
import DossierPage from '../pages/DossierPage';
import LoginPage from '../pages/auth/LoginPage';
import RegisterPage from '../pages/auth/RegisterPage';
import AdminRegisterPage from '../pages/auth/AdminRegisterPage';
import ProfilePage from '../pages/profile/ProfilePage';
import AdminCompteReviewPage from '../pages/profile/AdminCompteReviewPage';

export const router = createBrowserRouter([
  {
    element: <Layout />,
    children: [
      { path: '/', element: <TerrainPage /> },
      { path: '/carte', element: <TerrainPage /> },
      { path: '/parcelles', element: <ParcellesPage /> },
      { path: '/parcelle/:id', element: <OneParcelle />},
      { path: '/vendre', element: <SellPage />},
      { path: '/dossiers', element: <DossierPage />},
      { path: '/login', element: <LoginPage />},
      { path: '/register', element: <RegisterPage />},
      { path: '/auth/admin', element: <AdminRegisterPage />},
      { path: '/profil', element: <ProfilePage />},
      { path: '/admin/approbations/:id', element: <AdminCompteReviewPage />},
      { path: '/comptes/:id', element: <AdminCompteReviewPage />},
      { path: '/profil/:id', element: <AdminCompteReviewPage />},
    ],
  },
]);
