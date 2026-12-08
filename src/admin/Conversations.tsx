import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bot, Trash2, User, X } from 'lucide-react';
import { api } from '../lib/api';
import { Card, confirmDelete, Loading, PageHead, useToast } from './ui';

type Row = { _id: string; preview: string; lang: string; page?: string; turns: number; leadId?: string; inputTokens: number; outputTokens: number; createdAt: string; updatedAt: string };
type Detail = Row & { transcript: { role: 'user' | 'assistant'; text: string; at: string }[]; userAgent?: string };

const LANG: Record<string, string> = { 'en-IN': 'English', 'ta-IN': 'Tamil', 'hi-IN': 'Hindi', 'ml-IN': 'Malayalam', 'te-IN': 'Telugu', 'kn-IN': 'Kannada' };
const when = (d: string) => new Date(d).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' });

export default function Conversations() {
  const [items, setItems] = useState<Row[] | null>(null);
  const [open, setOpen] = useState<Detail | null>(null);
  const toast = useToast();

  useEffect(() => {
    api<{ items: Row[] }>('/api/agent/sessions').then((r) => setItems(r.items)).catch((e) => toast(e.message, 'err'));
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const view = (id: string) => api<{ session: Detail }>(`/api/agent/sessions/${id}`).then((r) => setOpen(r.session)).catch((e) => toast(e.message, 'err'));
  const remove = async (id: string) => {
    if (!confirmDelete('this conversation')) return;
    await api(`/api/agent/sessions/${id}`, { method: 'DELETE' });
    setItems((cur) => cur?.filter((x) => x._id !== id) ?? null);
    setOpen(null);
    toast('Conversation deleted');
  };

  const totals = (items ?? []).reduce((a, r) => ({ chats: a.chats + 1, leads: a.leads + (r.leadId ? 1 : 0), msgs: a.msgs + r.turns }), { chats: 0, leads: 0, msgs: 0 });

  return (
    <>
      <PageHead title="Voice assistant chats" sub="What customers ask the assistant — useful for spotting missing product info and FAQs." />
      <div className="mb-5 grid grid-cols-3 gap-3 sm:max-w-lg">
        {[['Conversations', totals.chats], ['Questions', totals.msgs], ['Leads saved', totals.leads]].map(([l, v]) => (
          <div key={l} className="rounded-2xl border border-beige bg-white p-4"><p className="text-2xl font-semibold text-forest tabular-nums">{v}</p><p className="text-[12.5px] text-ink/55">{l}</p></div>
        ))}
      </div>
      {!items ? <Loading /> : items.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-beige bg-white py-16 text-center text-ink/50">No conversations yet.</p>
      ) : (
        <div className="grid gap-6 lg:grid-cols-[1fr_1.1fr]">
          <ul className="divide-y divide-beige overflow-hidden rounded-2xl border border-beige bg-white">
            {items.map((r) => (
              <li key={r._id}>
                <button onClick={() => view(r._id)} className={`w-full p-4 text-left hover:bg-ivory ${open?._id === r._id ? 'bg-cream/60' : ''}`}>
                  <p className="line-clamp-1 font-medium">{r.preview || '(empty)'}</p>
                  <p className="mt-1 flex flex-wrap gap-x-3 text-[12.5px] text-ink/55">
                    <span>{when(r.updatedAt)}</span><span>{LANG[r.lang] || r.lang}</span><span>{r.turns} question{r.turns === 1 ? '' : 's'}</span>
                    {r.leadId && <span className="rounded-full bg-terracotta/15 px-2 text-terracotta">lead</span>}
                  </p>
                </button>
              </li>
            ))}
          </ul>
          {open ? (
            <Card title={`Conversation · ${when(open.createdAt)}`} aside={<div className="flex gap-1"><button onClick={() => remove(open._id)} title="Delete" className="rounded-lg p-1.5 text-red-600 hover:bg-red-50"><Trash2 className="h-4 w-4" /></button><button onClick={() => setOpen(null)} className="rounded-lg p-1.5 hover:bg-cream" aria-label="Close"><X className="h-4 w-4" /></button></div>} className="h-fit lg:sticky lg:top-6">
              <p className="mb-4 text-[12.5px] text-ink/50">
                Started on {open.page || '/'} · {LANG[open.lang] || open.lang} · ~{Math.round((open.inputTokens + open.outputTokens) / 1000)}k tokens
                {open.leadId && <> · <Link to="/admin/enquiries" className="text-terracotta underline">lead saved</Link></>}
              </p>
              <div className="max-h-[60vh] space-y-3 overflow-y-auto pr-1">
                {open.transcript.map((t, i) => (
                  <div key={i} className="flex gap-2.5">
                    <span className={`mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-full ${t.role === 'user' ? 'bg-cream text-forest' : 'bg-forest text-cream'}`}>{t.role === 'user' ? <User className="h-3.5 w-3.5" /> : <Bot className="h-3.5 w-3.5" />}</span>
                    <div className="min-w-0"><p className="whitespace-pre-wrap text-[14px] leading-relaxed">{t.text}</p><p className="text-[11px] text-ink/40">{when(t.at)}</p></div>
                  </div>
                ))}
              </div>
            </Card>
          ) : (
            <div className="hidden place-items-center rounded-2xl border border-dashed border-beige text-sm text-ink/45 lg:grid">Select a conversation</div>
          )}
        </div>
      )}
    </>
  );
}
