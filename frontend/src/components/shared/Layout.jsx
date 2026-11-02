import { Outlet } from 'react-router-dom';
import Header from './Header';
import Footer from './Footer';

export default function Layout() {
  return (
    <div className="flex h-dvh flex-col relative">
      <Header />
      <main className="min-h-0 flex-1 overflow-y-auto relative">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}