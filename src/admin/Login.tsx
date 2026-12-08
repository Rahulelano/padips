import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Lock } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { Btn, Input } from './ui';

export default function Login() {
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr('');
    setBusy(true);
    try {
      await login(email.trim(), password);
    } catch (ex) {
      setErr((ex as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="grid min-h-screen place-items-center bg-cream p-5">
      <form onSubmit={submit} className="w-full max-w-sm rounded-2xl border border-beige bg-white p-7 shadow-sm">
        <img src="/logo-padips.png" alt="PADIPS" className="mx-auto h-12 w-auto" />
        <div className="mt-6 flex items-center justify-center gap-2 text-forest"><Lock className="h-4 w-4" /><h1 className="text-lg font-semibold">Admin sign in</h1></div>
        <div className="mt-6 grid gap-4">
          <Input label="Email" type="email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} required />
          <Input label="Password" type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} required />
          {err && <p className="text-sm text-red-700" role="alert">{err}</p>}
          <Btn type="submit" disabled={busy} className="w-full">{busy ? 'Signing in…' : 'Sign in'}</Btn>
        </div>
        <Link to="/" className="mt-5 block text-center text-[13px] text-ink/55 hover:text-forest">← Back to website</Link>
      </form>
    </div>
  );
}
