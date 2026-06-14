import { LogOut, Radio } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '../../stores/authStore';
import { useSocketStore } from '../../stores/socketStore';
import { roleLabel } from '../../utils/auth';
import Button from '../ui/Button';

export default function Topbar() {
  const navigate = useNavigate();
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);
  const connected = useSocketStore((state) => state.connected);

  const onLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-slate-200 bg-white px-4 lg:px-6">
      <div>
        <p className="text-xs font-bold uppercase text-slate-500">Live Operations</p>
        <h1 className="text-lg font-extrabold text-slate-950">DisasterLink Dashboard</h1>
      </div>
      <div className="flex items-center gap-3">
        <div className={`hidden items-center gap-2 rounded-md px-2 py-1 text-xs font-bold sm:flex ${connected ? 'bg-green-50 text-green-700' : 'bg-slate-100 text-slate-500'}`}>
          <Radio className="h-4 w-4" />
          {connected ? 'Socket Live' : 'Socket Idle'}
        </div>
        <div className="hidden text-right sm:block">
          <p className="text-sm font-bold text-slate-900">{user?.name || user?.phone}</p>
          <p className="text-xs text-slate-500">{roleLabel(user?.role)}</p>
        </div>
        <Button variant="ghost" onClick={onLogout}>
          <LogOut className="h-4 w-4" />
          Logout
        </Button>
      </div>
    </header>
  );
}
