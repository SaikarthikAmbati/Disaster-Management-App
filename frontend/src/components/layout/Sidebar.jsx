import { NavLink } from 'react-router-dom';
import { Activity, BarChart3, ClipboardList, LayoutDashboard, Map, Package, ShieldAlert } from 'lucide-react';
import { useAuthStore } from '../../stores/authStore';

const nav = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard, roles: ['ADMIN', 'TEHSIL_OFFICER', 'NGO_COORDINATOR', 'VOLUNTEER', 'CITIZEN'] },
  { to: '/map', label: 'Map', icon: Map, roles: ['ADMIN', 'TEHSIL_OFFICER', 'NGO_COORDINATOR', 'VOLUNTEER', 'CITIZEN'] },
  { to: '/incidents', label: 'Incidents', icon: ShieldAlert, roles: ['ADMIN', 'TEHSIL_OFFICER', 'VOLUNTEER', 'CITIZEN'] },
  { to: '/resources', label: 'Resources', icon: Package, roles: ['ADMIN', 'TEHSIL_OFFICER', 'NGO_COORDINATOR'] },
  { to: '/assignments', label: 'Assignments', icon: ClipboardList, roles: ['ADMIN', 'TEHSIL_OFFICER', 'VOLUNTEER'] },
  { to: '/analytics', label: 'Analytics', icon: BarChart3, roles: ['ADMIN'] },
];

export default function Sidebar() {
  const user = useAuthStore((state) => state.user);
  const visible = nav.filter((item) => item.roles.includes(user?.role));

  return (
    <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 flex-col bg-command-sidebar text-slate-100 lg:flex">
      <div className="flex h-16 items-center gap-3 border-b border-slate-700 px-5">
        <div className="flex h-9 w-9 items-center justify-center rounded-md bg-red-500 text-white">
          <Activity className="h-5 w-5" />
        </div>
        <div>
          <p className="text-sm font-extrabold">DisasterLink</p>
          <p className="text-xs text-slate-400">Command Center</p>
        </div>
      </div>
      <nav className="flex-1 space-y-1 p-3">
        {visible.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.to === '/'}
            className={({ isActive }) =>
              `flex h-10 items-center gap-3 rounded-md px-3 text-sm font-semibold transition ${
                isActive ? 'bg-slate-700 text-white' : 'text-slate-300 hover:bg-slate-800 hover:text-white'
              }`
            }
          >
            <item.icon className="h-4 w-4" />
            {item.label}
          </NavLink>
        ))}
      </nav>
    </aside>
  );
}
