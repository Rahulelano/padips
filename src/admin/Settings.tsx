import { useEffect, useState } from 'react';
import { Save } from 'lucide-react';
import { api } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { SITE } from '../data/site';
import { Btn, Card, Input, Loading, PageHead, Textarea, Toggle, useToast } from './ui';

type S = {
  announcement: string; tagline: string; phone: string; email: string; whatsapp: string; address: string;
  social: { instagram: string; facebook: string; linkedin: string; youtube: string };
  heroTitle: string; heroAccent: string; heroCopy: string; showDemoNotice: boolean; freeShippingThreshold: number; flatShipping: number;
  defaultSeoTitle: string; defaultSeoDescription: string;
  agentEnabled: boolean; agentName: string; agentGreeting: string; agentKnowledge: string;
};

/** Defaults come from the bundled site data so the form is never empty. */
const fromSite = (): S => ({
  announcement: SITE.announcement, tagline: SITE.tagline, phone: SITE.phone, email: SITE.email, whatsapp: SITE.whatsapp,
  address: SITE.address.join('\n'),
  social: { instagram: SITE.social.instagram ?? '', facebook: SITE.social.facebook ?? '', linkedin: SITE.social.linkedin ?? '', youtube: SITE.social.youtube ?? '' },
  heroTitle: SITE.heroTitle, heroAccent: SITE.heroAccent, heroCopy: SITE.heroCopy, showDemoNotice: SITE.showDemoNotice,
  freeShippingThreshold: SITE.freeShippingThreshold, flatShipping: SITE.flatShipping, defaultSeoTitle: '', defaultSeoDescription: SITE.description,
  agentEnabled: true, agentName: 'Padi', agentGreeting: 'Vanakkam! I am Padi, the PADIPS assistant. Ask me about our eco-friendly stationery, prices or bulk orders — in Tamil or English.', agentKnowledge: '',
});

export default function Settings() {
  const [s, setS] = useState<S | null>(null);
  const [saving, setSaving] = useState(false);
  const toast = useToast();

  useEffect(() => {
    api<{ settings: Partial<S> & { address?: string[] } }>('/api/settings')
      .then(({ settings: r }) => {
        const base = fromSite();
        setS({ ...base, ...Object.fromEntries(Object.entries(r).filter(([, v]) => v !== null && v !== undefined)), address: (r.address ?? SITE.address).join('\n'), social: { ...base.social, ...(r.social ?? {}) } } as S);
      })
      .catch(() => setS(fromSite()));
  }, []);

  if (!s) return <Loading />;
  const set = <K extends keyof S>(k: K, v: S[K]) => setS({ ...s, [k]: v });
  const save = async () => {
    setSaving(true);
    try {
      await api('/api/settings', { method: 'PUT', body: s });
      // Apply immediately in this tab too
      Object.assign(SITE, { ...s, address: s.address.split('\n').map((l) => l.trim()).filter(Boolean), phoneHref: `tel:${s.phone.replace(/[^\d+]/g, '')}` });
      toast('Settings saved — live on the website within a minute');
    } catch (e) {
      toast((e as Error).message, 'err');
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <PageHead title="Site settings" sub="Homepage text, contact details and site-wide options." actions={<Btn onClick={save} disabled={saving}><Save className="h-4 w-4" /> {saving ? 'Saving…' : 'Save settings'}</Btn>} />
      <div className="grid gap-6 xl:grid-cols-2">
        <Card title="Homepage banner">
          <div className="grid gap-4">
            <Input label="Headline" value={s.heroTitle} onChange={(e) => set('heroTitle', e.target.value)} />
            <Input label="Headline accent" hint="second line, lighter colour" value={s.heroAccent} onChange={(e) => set('heroAccent', e.target.value)} />
            <Textarea label="Intro text" rows={3} value={s.heroCopy} onChange={(e) => set('heroCopy', e.target.value)} />
            <Input label="Announcement bar" value={s.announcement} onChange={(e) => set('announcement', e.target.value)} />
            <Input label="Brand tagline" value={s.tagline} onChange={(e) => set('tagline', e.target.value)} />
          </div>
        </Card>
        <Card title="Contact details">
          <div className="grid gap-4 sm:grid-cols-2">
            <Input label="Phone" value={s.phone} onChange={(e) => set('phone', e.target.value)} />
            <Input label="WhatsApp number" hint="digits with country code, e.g. 919876543210" value={s.whatsapp} onChange={(e) => set('whatsapp', e.target.value)} />
            <Input className="sm:col-span-2" label="Email" type="email" value={s.email} onChange={(e) => set('email', e.target.value)} />
            <Textarea className="sm:col-span-2" label="Address" hint="one line per row" rows={4} value={s.address} onChange={(e) => set('address', e.target.value)} />
          </div>
        </Card>
        <Card title="Social media links">
          <div className="grid gap-4 sm:grid-cols-2">
            {(['instagram', 'facebook', 'linkedin', 'youtube'] as const).map((k) => (
              <Input key={k} label={k[0].toUpperCase() + k.slice(1)} placeholder="https://…" value={s.social[k]} onChange={(e) => set('social', { ...s.social, [k]: e.target.value })} />
            ))}
          </div>
        </Card>
        <Card title="Shop options">
          <div className="grid gap-4">
            <div className="grid grid-cols-2 gap-3">
              <Input label="Free shipping above (₹)" type="number" min={0} value={s.freeShippingThreshold} onChange={(e) => set('freeShippingThreshold', Number(e.target.value))} />
              <Input label="Flat shipping fee (₹)" type="number" min={0} value={s.flatShipping} onChange={(e) => set('flatShipping', Number(e.target.value))} />
            </div>
            <Toggle label="Show ‘demo pricing’ notice" hint="turn off once final prices are confirmed" checked={s.showDemoNotice} onChange={(v) => set('showDemoNotice', v)} />
          </div>
        </Card>
        <Card title="Default SEO" className="xl:col-span-2">
          <div className="grid gap-4 md:grid-cols-2">
            <Input label="Default meta title" max={60} value={s.defaultSeoTitle} onChange={(e) => set('defaultSeoTitle', e.target.value)} placeholder={`${SITE.brand} — ${SITE.tagline}`} />
            <Textarea label="Default meta description" max={160} rows={2} value={s.defaultSeoDescription} onChange={(e) => set('defaultSeoDescription', e.target.value)} />
          </div>
        </Card>
        <Card title="Voice assistant" className="xl:col-span-2">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="grid content-start gap-4">
              <Toggle label="Show the voice assistant on the website" hint="needs ANTHROPIC_API_KEY in server/.env" checked={s.agentEnabled} onChange={(v) => set('agentEnabled', v)} />
              <Input label="Assistant name" value={s.agentName} onChange={(e) => set('agentName', e.target.value)} />
              <Textarea label="Greeting" rows={3} value={s.agentGreeting} onChange={(e) => set('agentGreeting', e.target.value)} />
            </div>
            <Textarea
              label="Extra knowledge"
              hint="facts the assistant may use: delivery times, GST, custom printing minimums, offers…"
              rows={10}
              value={s.agentKnowledge}
              onChange={(e) => set('agentKnowledge', e.target.value)}
              placeholder={`e.g.
Delivery: 3–5 working days across Tamil Nadu, 5–8 days elsewhere in India.
Custom logo printing: minimum 100 units.
All prices include GST.`}
            />
          </div>
          <p className="mt-3 text-[12.5px] text-ink/50">The assistant already knows every visible product, price, category, contact detail and shipping rule. Changes apply to new conversations.</p>
        </Card>
        <EmailCard />
        <PasswordCard />
      </div>
    </>
  );
}

function EmailCard() {
  const { user } = useAuth();
  const toast = useToast();
  const [status, setStatus] = useState<{ enabled: boolean; ok: boolean; error?: string } | null>(null);
  const [to, setTo] = useState(user?.email ?? '');
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    api<{ enabled: boolean; ok: boolean; error?: string }>('/api/settings/email').then(setStatus).catch(() => {});
  }, []);
  const test = async () => {
    setBusy(true);
    try {
      await api('/api/settings/test-email', { body: { to } });
      toast(`Test email sent to ${to}`);
    } catch (e) {
      toast((e as Error).message, 'err');
    } finally {
      setBusy(false);
    }
  };
  return (
    <Card title="Email (Nodemailer)" className="xl:col-span-2">
      <p className="text-[14px] text-ink/70">
        {!status ? 'Checking…' : status.ok ? <span className="text-forest">✓ Connected to your mail server.</span> : <span className="text-terracotta-600">{status.error}</span>}
      </p>
      <p className="mt-1 text-[12.5px] text-ink/50">Sends: new enquiry alerts to the admin, auto-replies to customers, welcome emails, password-reset links and voice-assistant leads. Configure SMTP_* in server/.env.</p>
      <div className="mt-4 grid items-end gap-3 sm:grid-cols-[1fr_auto]">
        <Input label="Send a test email to" type="email" value={to} onChange={(e) => setTo(e.target.value)} />
        <Btn tone="outline" onClick={test} disabled={busy || !to || !status?.ok}>{busy ? 'Sending…' : 'Send test email'}</Btn>
      </div>
    </Card>
  );
}

function PasswordCard() {
  const { user } = useAuth();
  const toast = useToast();
  const [cur, setCur] = useState('');
  const [next, setNext] = useState('');
  const [busy, setBusy] = useState(false);
  const change = async () => {
    if (next.length < 8) return toast('New password must be at least 8 characters', 'err');
    setBusy(true);
    try {
      await api('/api/auth/change-password', { body: { currentPassword: cur, newPassword: next } });
      setCur('');
      setNext('');
      toast('Password changed');
    } catch (e) {
      toast((e as Error).message, 'err');
    } finally {
      setBusy(false);
    }
  };
  return (
    <Card title={`Your admin password (${user?.email})`} className="xl:col-span-2">
      <div className="grid items-end gap-3 sm:grid-cols-[1fr_1fr_auto]">
        <Input label="Current password" type="password" autoComplete="current-password" value={cur} onChange={(e) => setCur(e.target.value)} />
        <Input label="New password" type="password" autoComplete="new-password" value={next} onChange={(e) => setNext(e.target.value)} />
        <Btn onClick={change} disabled={busy || !cur || !next}>Change password</Btn>
      </div>
    </Card>
  );
}
