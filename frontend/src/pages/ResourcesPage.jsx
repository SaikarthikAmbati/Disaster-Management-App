import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Plus, Save } from 'lucide-react';
import { resourcesApi } from '../api/resources';
import { incidentsApi } from '../api/incidents';
import Badge from '../components/ui/Badge';
import Button from '../components/ui/Button';
import Modal from '../components/ui/Modal';
import { RESOURCE_STATUSES, ZONES, resourceStatusStyles } from '../utils/constants';
import { canManage } from '../utils/auth';
import { useAuthStore } from '../stores/authStore';

const initialResource = { type: '', name: '', quantity: 1, location: '', zone: 'Central', status: 'AVAILABLE', incident_id: '' };

export default function ResourcesPage() {
  const role = useAuthStore((state) => state.user?.role);
  const editable = canManage(role);
  const [resources, setResources] = useState([]);
  const [incidents, setIncidents] = useState([]);
  const [filters, setFilters] = useState({ type: '', status: '', zone: '' });
  const [modal, setModal] = useState(null);

  const load = async () => {
    try {
      const params = Object.fromEntries(Object.entries(filters).filter(([, value]) => value));
      const [resourceData, incidentData] = await Promise.all([resourcesApi.getAll(params), incidentsApi.getAll().catch(() => [])]);
      setResources(resourceData);
      setIncidents(incidentData);
    } catch (error) {
      toast.error(error.response?.data?.error || 'Resources load failed');
    }
  };

  useEffect(() => {
    load();
  }, []);

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-extrabold text-slate-950">Resources</h2>
          <p className="text-sm text-slate-500">Emergency stock, deployment status, and incident allocation.</p>
        </div>
        {editable ? <Button onClick={() => setModal(initialResource)}><Plus className="h-4 w-4" /> Add Resource</Button> : null}
      </div>
      <div className="panel grid gap-3 p-4 md:grid-cols-4">
        <input className="input" placeholder="Type" value={filters.type} onChange={(event) => setFilters({ ...filters, type: event.target.value })} />
        <Select value={filters.status} options={RESOURCE_STATUSES} label="Status" onChange={(value) => setFilters({ ...filters, status: value })} />
        <Select value={filters.zone} options={ZONES} label="Zone" onChange={(value) => setFilters({ ...filters, zone: value })} />
        <Button onClick={load}>Apply</Button>
      </div>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {resources.map((resource) => (
          <article key={resource.id} className="panel p-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="label">{resource.type}</p>
                <h3 className="mt-1 text-lg font-extrabold text-slate-950">{resource.name}</h3>
              </div>
              <Badge className={resourceStatusStyles[resource.status]}>{resource.status}</Badge>
            </div>
            <div className="mt-4 grid grid-cols-3 gap-3 text-sm">
              <Info label="Qty" value={resource.quantity} />
              <Info label="Zone" value={resource.zone || '-'} />
              <Info label="Location" value={resource.location} />
            </div>
            {editable ? <Button variant="ghost" className="mt-4 w-full" onClick={() => setModal(resource)}><Save className="h-4 w-4" /> Edit</Button> : null}
          </article>
        ))}
      </div>
      <ResourceModal
        open={!!modal}
        resource={modal}
        incidents={incidents}
        onClose={() => setModal(null)}
        onSaved={() => { setModal(null); load(); }}
      />
    </div>
  );
}

function ResourceModal({ open, resource, incidents, onClose, onSaved }) {
  const [form, setForm] = useState(initialResource);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (resource) setForm({ ...initialResource, ...resource, incident_id: resource.incident_id || '' });
  }, [resource]);

  const save = async (event) => {
    event.preventDefault();
    setSaving(true);
    const payload = {
      type: form.type,
      name: form.name,
      quantity: Number(form.quantity),
      location: form.location,
      zone: form.zone,
      status: form.status,
      incident_id: form.incident_id || undefined,
    };
    try {
      if (form.id) await resourcesApi.update(form.id, payload);
      else await resourcesApi.create(payload);
      toast.success('Resource saved');
      onSaved();
    } catch (error) {
      toast.error(error.response?.data?.error || 'Save failed');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal open={open} onClose={onClose} title={form.id ? 'Edit Resource' : 'Add Resource'}>
      <form className="grid gap-3" onSubmit={save}>
        <input className="input" placeholder="Type" value={form.type} onChange={(event) => setForm({ ...form, type: event.target.value })} required />
        <input className="input" placeholder="Name" value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} required />
        <div className="grid gap-3 sm:grid-cols-2">
          <input className="input" type="number" min="1" value={form.quantity} onChange={(event) => setForm({ ...form, quantity: event.target.value })} required />
          <input className="input" placeholder="Location" value={form.location} onChange={(event) => setForm({ ...form, location: event.target.value })} required />
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <Select value={form.status} options={RESOURCE_STATUSES} label="Status" onChange={(value) => setForm({ ...form, status: value })} />
          <Select value={form.zone} options={ZONES} label="Zone" onChange={(value) => setForm({ ...form, zone: value })} />
        </div>
        <label>
          <span className="label">Assign to Incident</span>
          <select className="input mt-1" value={form.incident_id} onChange={(event) => setForm({ ...form, incident_id: event.target.value })}>
            <option value="">None</option>
            {incidents.map((incident) => <option key={incident.id} value={incident.id}>{incident.type} · {incident.location_name || incident.id.slice(0, 8)}</option>)}
          </select>
        </label>
        <Button loading={saving}>Save resource</Button>
      </form>
    </Modal>
  );
}

function Select({ label, value, options, onChange }) {
  return (
    <label>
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
      <p className="label">{label}</p>
      <p className="mt-1 font-bold text-slate-900">{value}</p>
    </div>
  );
}
