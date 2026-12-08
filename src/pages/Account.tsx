import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Building2, Heart, LayoutDashboard, LogOut, PackageSearch, UserRound } from 'lucide-react';
import { Page } from '../components/layout/Layout';
import { Breadcrumb } from '../components/ui/Primitives';
import { TextInput } from '../components/ui/FormField';
import { required, useForm } from '../hooks/useForm';
import { SITE, whatsappLink } from '../data/site';
import { quoteLink } from '../data/products';
import { useWishlist } from '../context/WishlistContext';
import { useAuth } from '../context/AuthContext';
import { api } from '../lib/api';

/**
 * Account page: sign in / create account (API-backed), order-tracking help and shortcuts.
 * Admins get a link to the admin panel.
 */
export default function Account() {
  const wish = useWishlist();
  const [submitted, setSubmitted] = useState<{ order: string } | null>(null);
  const f = useForm({ order: '', contact: '' }, { order: required('Order number'), contact: required('Email or phone') });

  return (
    <Page title="Account & Order Tracking" noindex>
      <section className="bg-white py-10 sm:py-14">
        <div className="container-x">
          <Breadcrumb items={[{ label: 'Account' }]} />
          <h1 className="mt-5 text-[2rem] sm:text-[2.5rem]">Your account</h1>
          <p className="mt-2 max-w-xl text-[15.5px] text-ink/65">Track an order, view saved items or set up business purchasing.</p>

          <div className="mt-10 grid gap-6 lg:grid-cols-[1.3fr_1fr]">
            {/* Order tracking */}
            <div className="rounded-2xl border border-beige p-6 sm:p-8">
              <div className="flex items-center gap-3">
                <span className="grid h-11 w-11 place-items-center rounded-full bg-cream text-forest"><PackageSearch className="h-5 w-5" /></span>
                <h2 className="text-xl">Track your order</h2>
              </div>
              {submitted ? (
                <div className="mt-6 rounded-xl bg-cream p-5 text-[14.5px] text-ink/75" role="status">
                  <p>
                    Live order tracking will be available once the online store is connected. For an update on order <b className="text-ink">{submitted.order}</b>, please contact us — we will reply quickly.
                  </p>
                  <div className="mt-4 flex flex-wrap gap-3">
                    <a href={whatsappLink(`Hi PADIPS, I would like an update on my order ${submitted.order}.`)} target="_blank" rel="noreferrer" className="btn-primary !py-2.5">WhatsApp us</a>
                    <a href={`mailto:${SITE.email}?subject=${encodeURIComponent(`Order status — ${submitted.order}`)}`} className="btn-outline !py-2.5">Email us</a>
                  </div>
                </div>
              ) : (
                <form onSubmit={f.submit((v) => setSubmitted({ order: v.order }))} noValidate className="mt-6 grid gap-4 sm:grid-cols-2">
                  <TextInput label="Order number" name="order" required value={f.values.order} onChange={f.set('order')} error={f.errors.order} placeholder="e.g. PD-10234" />
                  <TextInput label="Email or phone" name="contact" required value={f.values.contact} onChange={f.set('contact')} error={f.errors.contact} />
                  <div className="sm:col-span-2"><button type="submit" className="btn-primary">Track order</button></div>
                </form>
              )}
            </div>

            <div className="grid gap-6">
              <AuthCard />
              <Link to="/wishlist" className="group flex items-center gap-3 rounded-2xl border border-beige p-6 transition hover:border-forest">
                <span className="grid h-11 w-11 place-items-center rounded-full bg-cream text-forest"><Heart className="h-5 w-5" /></span>
                <span><span className="block font-display text-lg font-bold">Wishlist</span><span className="text-[14px] text-ink/60">{wish.slugs.length} saved {wish.slugs.length === 1 ? 'item' : 'items'}</span></span>
              </Link>
              <Link to={quoteLink()} className="group flex items-center gap-3 rounded-2xl bg-forest p-6 text-white transition hover:bg-forest-800">
                <span className="grid h-11 w-11 place-items-center rounded-full bg-white/15"><Building2 className="h-5 w-5" /></span>
                <span><span className="block font-display text-lg font-bold">Buying for a business?</span><span className="text-[14px] text-white/75">Bulk pricing, repeat orders and quotations</span></span>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </Page>
  );
}

function AuthCard() {
  const { user, ready, login, register, logout } = useAuth();
  const [mode, setMode] = useState<'login' | 'register' | 'forgot'>('login');
  const [sentReset, setSentReset] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [v, setV] = useState({ name: '', email: '', phone: '', password: '' });
  const set = (k: keyof typeof v) => (e: { target: { value: string } }) => setV({ ...v, [k]: e.target.value });

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr('');
    if (mode === 'forgot') {
      if (!v.email.trim()) return setErr('Please enter your email.');
      setBusy(true);
      try {
        await api('/api/auth/forgot', { body: { email: v.email.trim() } });
        setSentReset(true);
      } catch (ex) {
        setErr((ex as Error).message);
      } finally {
        setBusy(false);
      }
      return;
    }
    if (!v.email.trim() || !v.password) return setErr('Please enter your email and password.');
    if (mode === 'register') {
      if (!v.name.trim()) return setErr('Please enter your name.');
      if (v.password.length < 8) return setErr('Password must be at least 8 characters.');
    }
    setBusy(true);
    try {
      if (mode === 'login') await login(v.email.trim(), v.password);
      else await register({ name: v.name.trim(), email: v.email.trim(), phone: v.phone.trim(), password: v.password });
      setV({ name: '', email: '', phone: '', password: '' });
    } catch (ex) {
      setErr((ex as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="rounded-2xl border border-beige p-6">
      <div className="flex items-center gap-3">
        <span className="grid h-11 w-11 place-items-center rounded-full bg-cream text-forest"><UserRound className="h-5 w-5" /></span>
        <h2 className="text-xl">{user ? `Hello, ${user.name.split(' ')[0]}` : mode === 'login' ? 'Sign in' : mode === 'forgot' ? 'Reset password' : 'Create account'}</h2>
      </div>
      {!ready ? (
        <div className="mt-5 h-24 animate-pulse rounded-xl bg-beige/40" />
      ) : user ? (
        <div className="mt-4 text-[14.5px] text-ink/70">
          <p>{user.email}{user.phone ? ` · ${user.phone}` : ''}</p>
          {user.role === 'admin' && <p className="mt-1 text-[13px] font-medium text-terracotta">Administrator</p>}
          <div className="mt-5 flex flex-wrap gap-3">
            {user.role === 'admin' && (
              <Link to="/admin" className="btn-primary !py-2.5"><LayoutDashboard className="h-4 w-4" /> Admin panel</Link>
            )}
            <button type="button" onClick={logout} className="btn-outline !py-2.5"><LogOut className="h-4 w-4" /> Sign out</button>
          </div>
        </div>
      ) : mode === 'forgot' ? (
        sentReset ? (
          <div className="mt-4 text-[14.5px] text-ink/70" role="status">
            <p>If an account exists for <b className="text-ink">{v.email}</b>, we have emailed a link to reset your password. It is valid for one hour.</p>
            <button type="button" onClick={() => { setMode('login'); setSentReset(false); }} className="mt-4 font-medium text-forest underline underline-offset-4">Back to sign in</button>
          </div>
        ) : (
          <form onSubmit={submit} noValidate className="mt-5 grid gap-3.5">
            <p className="text-[14px] text-ink/65">Enter your account email and we will send you a reset link.</p>
            <TextInput label="Email" name="forgot-email" type="email" required value={v.email} onChange={set('email')} autoComplete="email" />
            {err && <p className="error-text" role="alert">{err}</p>}
            <button type="submit" disabled={busy} className="btn-primary w-full justify-center disabled:opacity-60">{busy ? 'Sending…' : 'Send reset link'}</button>
            <button type="button" onClick={() => { setMode('login'); setErr(''); }} className="text-[13.5px] font-medium text-forest underline underline-offset-4">Back to sign in</button>
          </form>
        )
      ) : (
        <form onSubmit={submit} noValidate className="mt-5 grid gap-3.5">
          {mode === 'register' && <TextInput label="Full name" name="reg-name" required value={v.name} onChange={set('name')} autoComplete="name" />}
          <TextInput label="Email" name="auth-email" type="email" required value={v.email} onChange={set('email')} autoComplete="email" />
          {mode === 'register' && <TextInput label="Phone (optional)" name="reg-phone" type="tel" value={v.phone} onChange={set('phone')} autoComplete="tel" />}
          <TextInput label="Password" name="auth-password" type="password" required value={v.password} onChange={set('password')} autoComplete={mode === 'login' ? 'current-password' : 'new-password'} placeholder={mode === 'register' ? 'At least 8 characters' : undefined} />
          {mode === 'login' && (
            <button type="button" onClick={() => { setMode('forgot'); setErr(''); }} className="-mt-1 justify-self-end text-[13px] text-ink/60 hover:text-forest">Forgot password?</button>
          )}
          {err && <p className="error-text" role="alert">{err}</p>}
          <button type="submit" disabled={busy} className="btn-primary mt-1 w-full justify-center disabled:opacity-60">{busy ? 'Please wait…' : mode === 'login' ? 'Sign in' : 'Create account'}</button>
          <p className="text-center text-[13.5px] text-ink/65">
            {mode === 'login' ? 'New to PADIPS?' : 'Already have an account?'}{' '}
            <button type="button" onClick={() => { setMode(mode === 'login' ? 'register' : 'login'); setErr(''); }} className="font-medium text-forest underline underline-offset-4">
              {mode === 'login' ? 'Create an account' : 'Sign in'}
            </button>
          </p>
        </form>
      )}
    </div>
  );
}
