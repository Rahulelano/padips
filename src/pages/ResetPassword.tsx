import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { KeyRound } from 'lucide-react';
import { Page } from '../components/layout/Layout';
import { TextInput } from '../components/ui/FormField';
import { api } from '../lib/api';
import { useAuth, type User } from '../context/AuthContext';

export default function ResetPassword() {
  const [params] = useSearchParams();
  const token = params.get('token') || '';
  const { setUser } = useAuth();
  const nav = useNavigate();
  const [pw, setPw] = useState('');
  const [pw2, setPw2] = useState('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr('');
    if (pw.length < 8) return setErr('Password must be at least 8 characters.');
    if (pw !== pw2) return setErr('The two passwords do not match.');
    setBusy(true);
    try {
      const r = await api<{ user: User }>('/api/auth/reset', { body: { token, password: pw } });
      setUser(r.user);
      nav('/account', { replace: true });
    } catch (ex) {
      setErr((ex as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Page title="Reset password" noindex>
      <section className="bg-cream py-16 sm:py-24">
        <div className="container-x max-w-md">
          <div className="rounded-2xl border border-beige bg-white p-6 sm:p-8">
            <div className="flex items-center gap-3">
              <span className="grid h-11 w-11 place-items-center rounded-full bg-cream text-forest"><KeyRound className="h-5 w-5" /></span>
              <h1 className="text-xl">Choose a new password</h1>
            </div>
            {!token ? (
              <p className="mt-5 text-[14.5px] text-ink/70">This reset link is incomplete. <Link to="/account" className="font-medium text-forest underline">Request a new one</Link>.</p>
            ) : (
              <form onSubmit={submit} noValidate className="mt-6 grid gap-4">
                <TextInput label="New password" name="new-password" type="password" required value={pw} onChange={(e) => setPw(e.target.value)} autoComplete="new-password" placeholder="At least 8 characters" />
                <TextInput label="Confirm password" name="confirm-password" type="password" required value={pw2} onChange={(e) => setPw2(e.target.value)} autoComplete="new-password" />
                {err && <p className="error-text" role="alert">{err}</p>}
                <button type="submit" disabled={busy} className="btn-primary w-full justify-center disabled:opacity-60">{busy ? 'Saving…' : 'Save password & sign in'}</button>
              </form>
            )}
          </div>
        </div>
      </section>
    </Page>
  );
}
