import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import MapView from '../components/MapView';
import Badge from '../components/ui/Badge';
import Button from '../components/ui/Button';
import { incidentsApi } from '../api/incidents';
import { INCIDENT_STATUSES, INCIDENT_TYPES, SEVERITIES, ZONES, incidentStatusStyles, severityStyles } from '../utils/constants';
import { useIncidentStore } from '../stores/incidentStore';

const emptyFilters = { type: '', status: '', severity: '', zone: '' };

export default function MapPage() {
  const incidents = useIncidentStore((state) => state.incidents);
  const fetchIncidents = useIncidentStore((state) => state.fetchIncidents);
  const [filters, setFilters] = useState(emptyFilters);
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    fetchIncidents().catch((error) => toast.error(error.response?.data?.error || 'Map load failed'));
  }, [fetchIncidents]);

  const apply = () => {
    const params = Object.fromEntries(Object.entries(filters).filter(([, value]) => value));
    fetchIncidents(params).catch((error) => toast.error(error.response?.data?.error || 'Filter failed'));
  };

  const refreshSelected = async (incident) => {
    const detail = await incidentsApi.getById(incident.id);
    setSelected(detail);
  };

  return (
    <div className="grid min-h-[calc(100vh-7rem)] gap-4 xl:grid-cols-[280px_1fr_340px]">
      <aside className="panel p-4">
        <h2 className="font-extrabold text-slate-950">Filters</h2>
        <div className="mt-4 space-y-3">
          <Select label="Type" value={filters.type} options={INCIDENT_TYPES} onChange={(value) => setFilters({ ...filters, type: value })} />
          <Select label="Status" value={filters.status} options={INCIDENT_STATUSES} onChange={(value) => setFilters({ ...filters, status: value })} />
          <Select label="Severity" value={filters.severity} options={SEVERITIES} onChange={(value) => setFilters({ ...filters, severity: value })} />
          <Select label="Zone" value={filters.zone} options={ZONES} onChange={(value) => setFilters({ ...filters, zone: value })} />
          <div className="flex gap-2">
            <Button className="flex-1" onClick={apply}>Apply</Button>
            <Button variant="ghost" onClick={() => { setFilters(emptyFilters); fetchIncidents({}); }}>Clear</Button>
          </div>
        </div>
      </aside>
      <MapView incidents={incidents} onSelect={refreshSelected} height="min-h-[calc(100vh-7rem)]" />
      <aside className="panel p-4">
        {selected ? (
          <div className="space-y-4">
            <div>
              <p className="label">Incident</p>
              <h2 className="mt-1 text-xl font-extrabold text-slate-950">{selected.type}</h2>
              <p className="text-sm text-slate-500">{selected.location_name || 'Unknown location'}</p>
            </div>
            <div className="flex gap-2">
              <Badge className={severityStyles[selected.severity]}>{selected.severity}</Badge>
              <Badge className={incidentStatusStyles[selected.status]}>{selected.status}</Badge>
            </div>
            <p className="text-sm text-slate-700">{selected.description || 'No description provided.'}</p>
            <dl className="grid grid-cols-2 gap-3 text-sm">
              <Info label="Zone" value={selected.zone || '-'} />
              <Info label="Source" value={selected.source || 'APP'} />
              <Info label="Reporter" value={selected.reporter?.name || selected.sms_phone || '-'} />
              <Info label="Assignee" value={selected.assignee?.name || '-'} />
            </dl>
          </div>
        ) : (
          <div className="flex h-full min-h-64 items-center justify-center text-center text-sm font-semibold text-slate-500">
            Select a pin to inspect incident detail
          </div>
        )}
      </aside>
    </div>
  );
}

function Select({ label, value, options, onChange }) {
  return (
    <label className="block">
      <span className="label">{label}</span>
      <select className="input mt-1" value={value} onChange={(event) => onChange(event.target.value)}>
        <option value="">All</option>
        {options.map((option) => <option key={option} value={option}>{option}</option>)}
      </select>
    </label>
  );
}

function Info({ label, value }) {
  return (
    <div>
      <dt className="label">{label}</dt>
      <dd className="mt-1 font-semibold text-slate-900">{value}</dd>
    </div>
  );
}
