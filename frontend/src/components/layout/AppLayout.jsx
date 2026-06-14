import { Outlet } from 'react-router-dom';
import { useEffect } from 'react';
import Sidebar from './Sidebar';
import Topbar from './Topbar';
import { useAuthStore } from '../../stores/authStore';
import { useSocket } from '../../hooks/useSocket';

export default function AppLayout() {
  const hydrateUser = useAuthStore((state) => state.hydrateUser);
  useSocket();

  useEffect(() => {
    hydrateUser().catch(() => {});
  }, [hydrateUser]);

  return (
    <div className="min-h-screen bg-command-content">
      <Sidebar />
      <div className="lg:pl-64">
        <Topbar />
        <main className="p-4 lg:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
