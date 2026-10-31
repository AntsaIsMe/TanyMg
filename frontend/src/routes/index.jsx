import { createBrowserRouter } from 'react-router-dom';
import TerrainPage from '../pages/TerrainPage';

export const router = createBrowserRouter([
  {
    path: '/',
    element: <TerrainPage />,
  },
]);
