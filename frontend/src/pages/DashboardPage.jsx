import { useEffect, useMemo, useState } from 'react';
import { AlertTriangle, PackageCheck, RadioTower, Users } from 'lucide-react';
import toast from 'react-hot-toast';
import { analyticsApi } from '../api/analytics';
import { incidentsApi } from '../api/incidents';
import { resourcesApi } from '../api/resources';
import Badge from '../components/ui/Badge';
import Skeleton from '../components/ui/Skeleton';
import StatCard from '../components/ui/StatCard';
import MapView from '../components/MapView';
import { incidentStatusStyles, severityStyles } from '../utils/constants';
import { useAuthStore } from '../stores/authStore';

export default function DashboardPage() {
  const role = useAuthStore((state) => state.user?.role);
  const [loading, setLoading] = useState(true);
  const [incidents, setIncidents] = useState([]);
  const [resources, setResources] = useState([]);
  const [analytics, setAnalytics] = useState(null);

  useEffect(() => {
    Promise.all([
      incidentsApi.getAll(),
      resourcesApi.getAll(),
      role === 'ADMIN' ? analyticsApi.summary().catch(() => null) : Promise.resolve(null),
    ])
      .then(([incidentData, resourceData, analyticsData]) => {
        setIncidents(incidentData);
        setResources(resourceData);
        setAnalytics(analyticsData);
      })
      .catch((error) => toast.error(error.response?.data?.error || 'Dashboard load failed'))
      .finally(() => setLoading(false));
  }, [role]);

  const stats = useMemo(() => {
    const active = incidents.filter((item) => !['RESOLVED', 'CLOSED'].includes(item.status)).length;
    return {
      total: analytics?.total_incidents ?? incidents.length,
      active,
      deployed: analytics?.resources_deployed ?? resources.filter((item) => item.status === 'DEPLOYED').length,
      volunteers: analytics?.active_volunteers ?? '-',
    };
  }, [analytics, incidents, resources]);

  if (loading) {
    return <Skeleton className="h-[520px]" />;
  }

  return (
    <div className="space-y-5">
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total Incidents" value={stats.total} icon={AlertTriangle} tone="red" />
        <StatCard label="Active Incidents" value={stats.active} icon={RadioTower} tone="amber" />
        <StatCard label="Resources Deployed" value={stats.deployed} icon={PackageCheck} tone="sky" />
        <StatCard label="Active Volunteers" value={stats.volunteers} icon={Users} tone="green" />
      </div>
      <div className="grid gap-5 xl:grid-cols-[1.15fr_.85fr]">
        <section className="panel p-4">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-extrabold text-slate-950">Recent Incidents</h2>
            <span className="text-xs font-bold text-slate-500">{incidents.length} tracked</span>
          </div>
          <div className="divide-y divide-slate-100">
            {incidents.slice(0, 8).map((incident) => (
              <div key={incident.id} className="grid gap-3 py-3 sm:grid-cols-[1fr_auto_auto] sm:items-center">
                <div>
                  <p className="font-bold text-slate-900">{incident.type} · {incident.location_name || 'Unknown'}</p>
                  <p className="text-sm text-slate-500">{incident.description || 'No description'}</p>
                </div>
                <Badge className={severityStyles[incident.severity]}>{incident.severity}</Badge>
                <Badge className={incidentStatusStyles[incident.status]}>{incident.status}</Badge>
              </div>
            ))}
          </div>
        </section>
        <section className="panel p-4">
          <div className="mb-3">
            <h2 className="font-extrabold text-slate-950">Map Preview</h2>
            <p className="text-sm text-slate-500">Latest operational reports</p>
          </div>
          <MapView incidents={incidents.slice(0, 20)} compact height="h-[360px]" />
        </section>
      </div>
    </div>
  );
}
