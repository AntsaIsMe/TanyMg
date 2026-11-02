import { createBrowserRouter } from 'react-router-dom';
import TerrainPage from '../pages/TerrainPage';
import OneParcelle from '../pages/OneParcelle';
import Layout from '../components/shared/Layout';

export const router = createBrowserRouter([
  {
    element: <Layout />,
    children: [
      { path: '/', element: <TerrainPage /> },
      { path: '/carte', element: <TerrainPage /> },
      { path: '/parcelle/:id', element: <OneParcelle />}
    ],
  },
]);
