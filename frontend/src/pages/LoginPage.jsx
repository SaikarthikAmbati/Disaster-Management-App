import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Activity, Lock, Phone } from 'lucide-react';
import Button from '../components/ui/Button';
import { useAuthStore } from '../stores/authStore';

export default function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const login = useAuthStore((state) => state.login);
  const loading = useAuthStore((state) => state.loading);
  const [form, setForm] = useState({ phone: '+919876543210', pin: '1234' });

  const submit = async (event) => {
    event.preventDefault();
    try {
      await login(form);
      toast.success('Signed in');
      navigate(location.state?.from?.pathname || '/', { replace: true });
    } catch (error) {
      toast.error(error.response?.data?.error || 'Login failed');
    }
  };

  return (
    <div className="flex min-h-screen bg-slate-950">
      <div className="hidden flex-1 bg-[linear-gradient(rgba(15,23,42,.55),rgba(15,23,42,.75)),url('https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=1400&q=80')] bg-cover bg-center lg:block" />
      <div className="flex w-full items-center justify-center bg-command-content p-6 lg:w-[460px]">
        <form className="panel w-full p-6" onSubmit={submit}>
          <div className="mb-6 flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-md bg-red-500 text-white">
              <Activity className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-xl font-extrabold text-slate-950">DisasterLink</h1>
              <p className="text-sm text-slate-500">Relief coordination command</p>
            </div>
          </div>
          <label className="label" htmlFor="phone">Phone</label>
          <div className="relative mt-2">
            <Phone className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input
              id="phone"
              className="input pl-9"
              value={form.phone}
              onChange={(event) => setForm({ ...form, phone: event.target.value })}
              placeholder="+91XXXXXXXXXX"
            />
          </div>
          <label className="label mt-4 block" htmlFor="pin">PIN</label>
          <div className="relative mt-2">
            <Lock className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input
              id="pin"
              className="input pl-9"
              value={form.pin}
              onChange={(event) => setForm({ ...form, pin: event.target.value })}
              placeholder="1234"
              maxLength={4}
              type="password"
            />
          </div>
          <Button className="mt-6 w-full" loading={loading}>Sign in</Button>
          <p className="mt-4 text-xs text-slate-500">Seed login: +919876543210 / 1234</p>
        </form>
      </div>
    </div>
  );
}
