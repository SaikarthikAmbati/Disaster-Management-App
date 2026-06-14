import { useEffect, useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import { Bar, BarChart, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Activity, Clock, PackageCheck, Users } from 'lucide-react';
import { analyticsApi } from '../api/analytics';
import Button from '../components/ui/Button';
import StatCard from '../components/ui/StatCard';
import { ZONES } from '../utils/constants';

const palette = ['#0284c7', '#dc2626', '#16a34a', '#ca8a04', '#7c3aed', '#0f766e', '#be123c', '#475569'];

export default function AnalyticsPage() {
  const [zone, setZone] = useState('');
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const data = zone ? await analyticsApi.zone(zone) : await analyticsApi.summary();
      setAnalytics(data);
    } catch (error) {
      toast.error(error.response?.data?.error || 'Analytics load failed');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const typeData = useMemo(() => toChartData(analytics?.by_type), [analytics]);
  const severityData = useMemo(() => toChartData(analytics?.by_severity), [analytics]);
  const statusData = useMemo(() => toChartData(analytics?.by_status), [analytics]);

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-xl font-extrabold text-slate-950">Analytics</h2>
          <p className="text-sm text-slate-500">Operational totals, response mix, and resolution health.</p>
        </div>
        <div className="flex gap-2">
          <select className="input w-44" value={zone} onChange={(event) => setZone(event.target.value)}>
            <option value="">All zones</option>
            {ZONES.map((item) => <option key={item} value={item}>{item}</option>)}
          </select>
          <Button loading={loading} onClick={load}>Refresh</Button>
        </div>
      </div>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Incidents" value={analytics?.total_incidents ?? 0} icon={Activity} tone="red" />
        <StatCard label="Resources" value={analytics?.total_resources ?? 0} icon={PackageCheck} tone="sky" />
        <StatCard label="Active Volunteers" value={analytics?.active_volunteers ?? '-'} icon={Users} tone="green" />
        <StatCard label="Avg Resolution" value={`${analytics?.avg_resolution_time_hours ?? 0}h`} icon={Clock} tone="amber" />
      </div>
      <div className="grid gap-5 xl:grid-cols-3">
        <ChartPanel title="Incidents by Type">
          <ResponsiveContainer width="100%" height={280}>
            <PieChart>
              <Pie data={typeData} dataKey="value" nameKey="name" outerRadius={96} label>
                {typeData.map((entry, index) => <Cell key={entry.name} fill={palette[index % palette.length]} />)}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </ChartPanel>
        <ChartPanel title="Severity">
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={severityData}>
              <XAxis dataKey="name" tick={{ fontSize: 11 }} />
              <YAxis allowDecimals={false} />
              <Tooltip />
              <Bar dataKey="value" fill="#dc2626" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartPanel>
        <ChartPanel title="Status">
          <ResponsiveContainer width="100%" height={280}>
            <PieChart>
              <Pie data={statusData} dataKey="value" nameKey="name" innerRadius={58} outerRadius={96}>
                {statusData.map((entry, index) => <Cell key={entry.name} fill={palette[index % palette.length]} />)}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </ChartPanel>
      </div>
    </div>
  );
}

function toChartData(source = {}) {
  return Object.entries(source).map(([name, value]) => ({ name, value }));
}

function ChartPanel({ title, children }) {
  return (
    <section className="panel p-4">
      <h3 className="mb-3 font-extrabold text-slate-950">{title}</h3>
      {children}
    </section>
  );
}
