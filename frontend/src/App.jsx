import { RouterProvider } from 'react-router-dom';
import { router } from './routes';
import './App.css';
import Header from './components/shared/Header';

function App() {
  return(
    <>
      <Header/>
      <RouterProvider router={router} />;
    </>
  )
}

export default App;

