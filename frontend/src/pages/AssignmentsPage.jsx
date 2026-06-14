import { useEffect, useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import { Plus } from 'lucide-react';
import { assignmentsApi } from '../api/assignments';
import { incidentsApi } from '../api/incidents';
import Button from '../components/ui/Button';
import Modal from '../components/ui/Modal';
import Badge from '../components/ui/Badge';
import { ASSIGNMENT_STATUSES, statusTransitions } from '../utils/constants';
import { canManage } from '../utils/auth';
import { useAuthStore } from '../stores/authStore';

export default function AssignmentsPage() {
  const role = useAuthStore((state) => state.user?.role);
  const editable = canManage(role);
  const [assignments, setAssignments] = useState([]);
  const [incidents, setIncidents] = useState([]);
  const [open, setOpen] = useState(false);

  const load = async () => {
    try {
      const [assignmentData, incidentData] = await Promise.all([assignmentsApi.getAll(), incidentsApi.getAll().catch(() => [])]);
      setAssignments(assignmentData);
      setIncidents(incidentData);
    } catch (error) {
      toast.error(error.response?.data?.error || 'Assignments load failed');
    }
  };

  useEffect(() => {
    load();
  }, []);

  const volunteers = useMemo(() => {
    const map = new Map();
    assignments.forEach((assignment) => {
      if (assignment.volunteer) map.set(assignment.volunteer.id, assignment.volunteer);
    });
    return [...map.values()];
  }, [assignments]);

  const move = async (assignment, status) => {
    const notes = status === 'RESOLVED' ? window.prompt('Resolution notes') : undefined;
    if (status === 'RESOLVED' && !notes) return;
    try {
      await assignmentsApi.updateStatus(assignment.id, { status, notes });
      toast.success('Assignment updated');
      load();
    } catch (error) {
      toast.error(error.response?.data?.error || 'Status update failed');
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-extrabold text-slate-950">Assignments</h2>
          <p className="text-sm text-slate-500">Volunteer task flow from dispatch to resolution.</p>
        </div>
        {editable ? <Button onClick={() => setOpen(true)}><Plus className="h-4 w-4" /> New Assignment</Button> : null}
      </div>
      <div className="grid gap-4 xl:grid-cols-5">
        {ASSIGNMENT_STATUSES.filter((status) => status !== 'DECLINED').map((status) => (
          <section key={status} className="panel min-h-96 p-3">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-sm font-extrabold text-slate-800">{status}</h3>
              <Badge className="bg-slate-100 text-slate-700">{assignments.filter((item) => item.status === status).length}</Badge>
            </div>
            <div className="space-y-3">
              {assignments.filter((item) => item.status === status).map((assignment) => (
                <article key={assignment.id} className="rounded-md border border-slate-200 bg-white p-3">
                  <p className="font-bold text-slate-950">{assignment.incident?.type || 'Incident'}</p>
                  <p className="text-sm text-slate-500">{assignment.incident?.location_name || assignment.incident_id}</p>
                  <p className="mt-2 text-sm font-semibold text-slate-700">{assignment.volunteer?.name || assignment.volunteer_id}</p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {statusTransitions[assignment.status].map((next) => (
                      <Button key={next} variant="ghost" className="h-8 px-2 text-xs" onClick={() => move(assignment, next)}>{next}</Button>
                    ))}
                  </div>
                </article>
              ))}
            </div>
          </section>
        ))}
      </div>
      <NewAssignmentModal open={open} incidents={incidents} volunteers={volunteers} onClose={() => setOpen(false)} onSaved={() => { setOpen(false); load(); }} />
    </div>
  );
}

function NewAssignmentModal({ open, incidents, volunteers, onClose, onSaved }) {
  const [form, setForm] = useState({ incident_id: '', volunteer_id: '' });
  const [saving, setSaving] = useState(false);

  const save = async (event) => {
    event.preventDefault();
    setSaving(true);
    try {
      await assignmentsApi.create(form);
      toast.success('Assignment created');
      onSaved();
    } catch (error) {
      toast.error(error.response?.data?.error || 'Create failed');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal open={open} onClose={onClose} title="New Assignment">
      <form className="grid gap-3" onSubmit={save}>
        <label>
          <span className="label">Incident</span>
          <select required className="input mt-1" value={form.incident_id} onChange={(event) => setForm({ ...form, incident_id: event.target.value })}>
            <option value="">Select incident</option>
            {incidents.map((incident) => <option key={incident.id} value={incident.id}>{incident.type} · {incident.location_name || incident.id.slice(0, 8)}</option>)}
          </select>
        </label>
        <label>
          <span className="label">Volunteer</span>
          <select required className="input mt-1" value={form.volunteer_id} onChange={(event) => setForm({ ...form, volunteer_id: event.target.value })}>
            <option value="">Select volunteer</option>
            {volunteers.map((volunteer) => <option key={volunteer.id} value={volunteer.id}>{volunteer.name}</option>)}
          </select>
        </label>
        <p className="text-xs text-slate-500">Volunteer choices come from existing assignment data because the backend does not expose a users list endpoint.</p>
        <Button loading={saving}>Create assignment</Button>
      </form>
    </Modal>
  );
}
