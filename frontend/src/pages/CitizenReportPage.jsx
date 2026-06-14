import { useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Activity, Crosshair, Send, ShieldAlert } from 'lucide-react';
import { incidentsApi } from '../api/incidents';
import Button from '../components/ui/Button';
import { INCIDENT_TYPES, SEVERITIES, ZONES } from '../utils/constants';

const initialForm = {
  type: 'FLOOD',
  location_lat: '',
  location_lng: '',
  location_name: '',
  severity: 'MEDIUM',
  description: '',
  zone: '',
};

export default function CitizenReportPage() {
  const [form, setForm] = useState(initialForm);
  const [locating, setLocating] = useState(false);
  const [saving, setSaving] = useState(false);
  const [submitted, setSubmitted] = useState(null);

  const useDeviceLocation = () => {
    if (!navigator.geolocation) {
      toast.error('Location is not supported on this device');
      return;
    }

    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setForm((current) => ({
          ...current,
          location_lat: Number(position.coords.latitude.toFixed(6)),
          location_lng: Number(position.coords.longitude.toFixed(6)),
        }));
        toast.success('Location captured');
        setLocating(false);
      },
      () => {
        toast.error('Could not access device location');
        setLocating(false);
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 30000 }
    );
  };

  const submit = async (event) => {
    event.preventDefault();
    if (!form.location_lat || !form.location_lng) {
      toast.error('Use device location or enter coordinates');
      return;
    }

    setSaving(true);
    try {
      const incident = await incidentsApi.createPublic({
        ...form,
        location_lat: Number(form.location_lat),
        location_lng: Number(form.location_lng),
        severity: form.severity || 'MEDIUM',
        zone: form.zone || undefined,
      });
      setSubmitted(incident);
      setForm(initialForm);
      toast.success('Incident reported');
    } catch (error) {
      toast.error(error.response?.data?.error || 'Report failed');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-command-content">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-md bg-red-500 text-white">
              <Activity className="h-5 w-5" />
            </div>
            <div>
              <p className="font-extrabold text-slate-950">DisasterLink</p>
              <p className="text-xs font-semibold text-slate-500">Citizen incident report</p>
            </div>
          </div>
          <Link className="text-sm font-bold text-sky-700 hover:text-sky-900" to="/login">Staff login</Link>
        </div>
      </header>

      <main className="mx-auto grid max-w-5xl gap-5 px-4 py-6 lg:grid-cols-[1fr_340px]">
        <form className="panel p-5" onSubmit={submit}>
          <div className="mb-5 flex items-start gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-md bg-red-50 text-red-600">
              <ShieldAlert className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-2xl font-extrabold text-slate-950">Report an Incident</h1>
              <p className="text-sm text-slate-500">No account is needed. Share the incident type and your current location.</p>
            </div>
          </div>

          <div className="space-y-5">
            <section>
              <span className="label">Incident Type</span>
              <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
                {INCIDENT_TYPES.map((type) => (
                  <button
                    key={type}
                    type="button"
                    className={`h-12 rounded-md border text-xs font-extrabold ${form.type === type ? 'border-red-500 bg-red-50 text-red-700' : 'border-slate-200 bg-white text-slate-700'}`}
                    onClick={() => setForm({ ...form, type })}
                  >
                    {type}
                  </button>
                ))}
              </div>
            </section>

            <div className="grid gap-3 sm:grid-cols-2">
              <Select label="Severity" value={form.severity} options={SEVERITIES} onChange={(value) => setForm({ ...form, severity: value })} />
              <Select label="Zone" value={form.zone} options={ZONES} placeholder="Unknown" onChange={(value) => setForm({ ...form, zone: value })} />
            </div>

            <div className="rounded-md border border-slate-200 bg-slate-50 p-3">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="font-bold text-slate-900">Incident Location</p>
                  <p className="text-sm text-slate-500">Use your device location while standing near the incident.</p>
                </div>
                <Button type="button" variant="dark" loading={locating} onClick={useDeviceLocation}>
                  <Crosshair className="h-4 w-4" />
                  Use location
                </Button>
              </div>
              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                <input className="input" placeholder="Latitude" value={form.location_lat} onChange={(event) => setForm({ ...form, location_lat: event.target.value })} />
                <input className="input" placeholder="Longitude" value={form.location_lng} onChange={(event) => setForm({ ...form, location_lng: event.target.value })} />
              </div>
            </div>

            <input className="input" placeholder="Location name or landmark" value={form.location_name} onChange={(event) => setForm({ ...form, location_name: event.target.value })} />
            <textarea className="input min-h-28 py-2" placeholder="What happened? Who needs help?" value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} />

            <Button className="w-full sm:w-auto" loading={saving}>
              <Send className="h-4 w-4" />
              Submit report
            </Button>
          </div>
        </form>

        <aside className="panel h-fit p-5">
          <h2 className="font-extrabold text-slate-950">Status</h2>
          {submitted ? (
            <div className="mt-4 rounded-md bg-green-50 p-4 text-green-800">
              <p className="font-extrabold">Report submitted</p>
              <p className="mt-1 text-sm">Reference: {submitted.id.slice(0, 8).toUpperCase()}</p>
            </div>
          ) : (
            <p className="mt-3 text-sm text-slate-600">Your report will be sent directly to the DisasterLink command dashboard.</p>
          )}
          <div className="mt-4 space-y-2 text-sm text-slate-600">
            <p>Stay in a safe place after submitting.</p>
            <p>Use accurate location access when the browser asks for permission.</p>
          </div>
        </aside>
      </main>
    </div>
  );
}

function Select({ label, value, options, onChange, placeholder = 'Select' }) {
  return (
    <label>
      <span className="label">{label}</span>
      <select className="input mt-1" value={value} onChange={(event) => onChange(event.target.value)}>
        <option value="">{placeholder}</option>
        {options.map((option) => <option key={option} value={option}>{option}</option>)}
      </select>
    </label>
  );
}
