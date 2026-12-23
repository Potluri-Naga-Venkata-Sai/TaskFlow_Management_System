import { useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Sidebar from './Sidebar';
import Navbar from './Navbar';
import AmbientBackground from '../common/AmbientBackground';

export default function MainLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();

  return (
    <div className="theme-canvas relative flex min-h-screen transition-colors duration-200">
      {/* Shared animated grid, orbs & particles behind the entire main UI */}
      <AmbientBackground variant="app" />

      <div className="relative z-10 flex min-h-screen w-full min-w-0">
        <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

        <div className="flex min-w-0 flex-1 flex-col">
          <Navbar onOpenMenu={() => setSidebarOpen(true)} />
          <main className="mx-auto w-full max-w-[1400px] flex-1 px-4 py-6 sm:px-6 lg:px-8">
            <div key={location.pathname} className="animate-page-in">
              <Outlet />
            </div>
          </main>
        </div>
      </div>
    </div>
  );
}
