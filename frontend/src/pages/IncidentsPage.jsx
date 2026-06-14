import { useEffect, useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import { Plus, ShieldAlert } from 'lucide-react';
import { incidentsApi } from '../api/incidents';
import { assignmentsApi } from '../api/assignments';
import Badge from '../components/ui/Badge';
import Button from '../components/ui/Button';
import Modal from '../components/ui/Modal';
import MapView from '../components/MapView';
import { canManage } from '../utils/auth';
import { INCIDENT_STATUSES, INCIDENT_TYPES, SEVERITIES, ZONES, incidentStatusStyles, severityStyles } from '../utils/constants';
import { useAuthStore } from '../stores/authStore';

const initialIncident = {
  type: 'FLOOD',
  location_lat: 17.36,
  location_lng: 78.47,
  location_name: '',
  severity: 'MEDIUM',
  description: '',
  zone: 'Central',
};

export default function IncidentsPage() {
  const role = useAuthStore((state) => state.user?.role);
  const [incidents, setIncidents] = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ type: '', status: '', severity: '', zone: '' });
  const [sort, setSort] = useState('newest');
  const [detail, setDetail] = useState(null);
  const [newOpen, setNewOpen] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const params = Object.fromEntries(Object.entries(filters).filter(([, value]) => value));
      const [incidentData, assignmentData] = await Promise.all([
        incidentsApi.getAll(params),
        assignmentsApi.getAll().catch(() => []),
      ]);
      setIncidents(incidentData);
      setAssignments(assignmentData);
    } catch (error) {
      toast.error(error.response?.data?.error || 'Incident load failed');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const sorted = useMemo(() => {
    return [...incidents].sort((a, b) => {
      if (sort === 'severity') return SEVERITIES.indexOf(b.severity) - SEVERITIES.indexOf(a.severity);
      if (sort === 'status') return a.status.localeCompare(b.status);
      return new Date(b.created_at) - new Date(a.created_at);
    });
  }, [incidents, sort]);

  const volunteers = useMemo(() => {
    const map = new Map();
    assignments.forEach((assignment) => {
      if (assignment.volunteer) map.set(assignment.volunteer.id, assignment.volunteer);
    });
    return [...map.values()];
  }, [assignments]);

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-extrabold text-slate-950">Incidents</h2>
          <p className="text-sm text-slate-500">Track reports, assignments, severity, and response status.</p>
        </div>
        <Button onClick={() => setNewOpen(true)}>
          <Plus className="h-4 w-4" />
          New Incident
        </Button>
      </div>
      <div className="panel grid gap-3 p-4 md:grid-cols-5">
        <Select value={filters.type} options={INCIDENT_TYPES} label="Type" onChange={(value) => setFilters({ ...filters, type: value })} />
        <Select value={filters.status} options={INCIDENT_STATUSES} label="Status" onChange={(value) => setFilters({ ...filters, status: value })} />
        <Select value={filters.severity} options={SEVERITIES} label="Severity" onChange={(value) => setFilters({ ...filters, severity: value })} />
        <Select value={filters.zone} options={ZONES} label="Zone" onChange={(value) => setFilters({ ...filters, zone: value })} />
        <label>
          <span className="label">Sort</span>
          <select className="input mt-1" value={sort} onChange={(event) => setSort(event.target.value)}>
            <option value="newest">Newest</option>
            <option value="severity">Severity</option>
            <option value="status">Status</option>
          </select>
        </label>
        <div className="md:col-span-5">
          <Button onClick={load} loading={loading}>Refresh</Button>
        </div>
      </div>
      <div className="panel overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[860px] text-left text-sm">
            <thead className="bg-slate-100 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Type</th>
                <th className="px-4 py-3">Location</th>
                <th className="px-4 py-3">Severity</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Assignee</th>
                <th className="px-4 py-3">Time</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {sorted.map((incident) => (
                <tr key={incident.id} className="cursor-pointer hover:bg-slate-50" onClick={() => setDetail(incident)}>
                  <td className="px-4 py-3 font-bold text-slate-900">{incident.type}</td>
                  <td className="px-4 py-3">{incident.location_name || `${incident.location_lat}, ${incident.location_lng}`}</td>
                  <td className="px-4 py-3"><Badge className={severityStyles[incident.severity]}>{incident.severity}</Badge></td>
                  <td className="px-4 py-3"><Badge className={incidentStatusStyles[incident.status]}>{incident.status}</Badge></td>
                  <td className="px-4 py-3">{incident.assignee?.name || '-'}</td>
                  <td className="px-4 py-3 text-slate-500">{new Date(incident.created_at).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      <IncidentDetail incident={detail} volunteers={volunteers} canEdit={canManage(role)} onClose={() => setDetail(null)} onSaved={load} />
      <NewIncidentModal open={newOpen} onClose={() => setNewOpen(false)} onSaved={() => { setNewOpen(false); load(); }} />
    </div>
  );
}

function IncidentDetail({ incident, volunteers, canEdit, onClose, onSaved }) {
  const [form, setForm] = useState({ status: '', severity: '', assigned_to: '' });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setForm({ status: incident?.status || '', severity: incident?.severity || '', assigned_to: incident?.assigned_to || '' });
  }, [incident]);

  const save = async () => {
    setSaving(true);
    try {
      await incidentsApi.update(incident.id, Object.fromEntries(Object.entries(form).filter(([, value]) => value)));
      toast.success('Incident updated');
      onSaved();
      onClose();
    } catch (error) {
      toast.error(error.response?.data?.error || 'Update failed');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal open={!!incident} onClose={onClose} title="Incident Detail">
      {incident ? (
        <div className="space-y-4">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-md bg-red-50 text-red-600"><ShieldAlert className="h-5 w-5" /></div>
            <div>
              <h3 className="text-lg font-extrabold">{incident.type} · {incident.location_name || 'Unknown'}</h3>
              <p className="text-sm text-slate-500">{incident.description || 'No description'}</p>
            </div>
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            <Select disabled={!canEdit} label="Status" value={form.status} options={INCIDENT_STATUSES} onChange={(value) => setForm({ ...form, status: value })} />
            <Select disabled={!canEdit} label="Severity" value={form.severity} options={SEVERITIES} onChange={(value) => setForm({ ...form, severity: value })} />
            <label>
              <span className="label">Assignee</span>
              <select disabled={!canEdit} className="input mt-1" value={form.assigned_to} onChange={(event) => setForm({ ...form, assigned_to: event.target.value })}>
                <option value="">Unassigned</option>
                {volunteers.map((volunteer) => <option key={volunteer.id} value={volunteer.id}>{volunteer.name}</option>)}
              </select>
            </label>
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            <Info label="Reporter" value={incident.reporter?.name || incident.sms_phone || '-'} />
            <Info label="Zone" value={incident.zone || '-'} />
            <Info label="Source" value={incident.source || 'APP'} />
          </div>
          <div>
            <h4 className="mb-2 font-bold">Timeline</h4>
            <div className="space-y-2 text-sm">
              <p className="rounded bg-slate-50 p-2">Reported {new Date(incident.created_at).toLocaleString()}</p>
              <p className="rounded bg-slate-50 p-2">Last updated {new Date(incident.updated_at).toLocaleString()}</p>
            </div>
          </div>
          {canEdit ? <Button loading={saving} onClick={save}>Save changes</Button> : null}
        </div>
      ) : null}
    </Modal>
  );
}

function NewIncidentModal({ open, onClose, onSaved }) {
  const [form, setForm] = useState(initialIncident);
  const [saving, setSaving] = useState(false);

  const create = async (event) => {
    event.preventDefault();
    setSaving(true);
    try {
      await incidentsApi.create({ ...form, location_lat: Number(form.location_lat), location_lng: Number(form.location_lng) });
      toast.success('Incident created');
      setForm(initialIncident);
      onSaved();
    } catch (error) {
      toast.error(error.response?.data?.error || 'Create failed');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal open={open} onClose={onClose} title="New Incident" size="max-w-4xl">
      <form className="grid gap-4 lg:grid-cols-[1fr_1fr]" onSubmit={create}>
        <div className="space-y-4">
          <div>
            <span className="label">Type</span>
            <div className="mt-2 grid grid-cols-4 gap-2">
              {INCIDENT_TYPES.map((type) => (
                <button
                  key={type}
                  type="button"
                  className={`h-12 rounded-md border text-xs font-extrabold ${form.type === type ? 'border-sky-500 bg-sky-50 text-sky-700' : 'border-slate-200 bg-white text-slate-600'}`}
                  onClick={() => setForm({ ...form, type })}
                >
                  {type}
                </button>
              ))}
            </div>
          </div>
          <Select label="Severity" value={form.severity} options={SEVERITIES} onChange={(value) => setForm({ ...form, severity: value })} />
          <Select label="Zone" value={form.zone} options={ZONES} onChange={(value) => setForm({ ...form, zone: value })} />
          <label>
            <span className="label">Location Name</span>
            <input className="input mt-1" value={form.location_name} onChange={(event) => setForm({ ...form, location_name: event.target.value })} />
          </label>
          <textarea className="input min-h-24 py-2" value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} placeholder="Description" />
        </div>
        <div className="space-y-3">
          <MapView incidents={[]} height="h-[320px]" onPickLocation={({ lat, lng }) => setForm({ ...form, location_lat: lat, location_lng: lng })} />
          <div className="grid grid-cols-2 gap-3">
            <input className="input" value={form.location_lat} onChange={(event) => setForm({ ...form, location_lat: event.target.value })} />
            <input className="input" value={form.location_lng} onChange={(event) => setForm({ ...form, location_lng: event.target.value })} />
          </div>
          <Button loading={saving}>Create incident</Button>
        </div>
      </form>
    </Modal>
  );
}

function Select({ label, value, options, onChange, disabled }) {
  return (
    <label>
      <span className="label">{label}</span>
      <select disabled={disabled} className="input mt-1" value={value} onChange={(event) => onChange(event.target.value)}>
        <option value="">All</option>
        {options.map((option) => <option key={option} value={option}>{option}</option>)}
      </select>
    </label>
  );
}

function Info({ label, value }) {
  return (
    <div>
      <p className="label">{label}</p>
      <p className="mt-1 font-semibold text-slate-900">{value}</p>
    </div>
  );
}
