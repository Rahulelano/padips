import { useEffect, useState } from 'react';
import { Mail, Phone, Trash2 } from 'lucide-react';
import { api } from '../lib/api';
import { type Enquiry } from '../lib/types';
import { Btn, confirmDelete, Loading, PageHead, Textarea, useToast } from './ui';
import { WhatsAppIcon } from '../components/ui/Primitives';

const STATUS: Enquiry['status'][] = ['new', 'in-progress', 'closed'];
const tone = { new: 'bg-terracotta/15 text-terracotta', 'in-progress': 'bg-amber-100 text-amber-800', closed: 'bg-sage/40 text-forest' };
/** wa.me link to the customer's number (10-digit Indian numbers get the 91 prefix). */
const waTo = (phone: string, text: string) => {
  const d = phone.replace(/\D/g, '');
  return `https://wa.me/${d.length === 10 ? `91${d}` : d}?text=${encodeURIComponent(text)}`;
};
const when = (d: string) => new Date(d).toLocaleString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit' });

export default function Enquiries() {
  const [items, setItems] = useState<Enquiry[] | null>(null);
  const [filter, setFilter] = useState('');
  const [openId, setOpenId] = useState<string | null>(null);
  const toast = useToast();

  useEffect(() => {
    api<{ items: Enquiry[] }>('/api/enquiries').then((r) => setItems(r.items)).catch((e) => toast(e.message, 'err'));
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const patch = async (e: Enquiry, body: Partial<Enquiry>) => {
    const r = await api<{ item: Enquiry }>(`/api/enquiries/${e._id}`, { method: 'PATCH', body });
    setItems((cur) => cur?.map((x) => (x._id === e._id ? { ...x, ...r.item } : x)) ?? null);
    toast('Enquiry updated');
  };
  const remove = async (e: Enquiry) => {
    if (!confirmDelete(`the enquiry from ${e.name}`)) return;
    await api(`/api/enquiries/${e._id}`, { method: 'DELETE' });
    setItems((cur) => cur?.filter((x) => x._id !== e._id) ?? null);
    toast('Enquiry deleted');
  };

  const shown = (items ?? []).filter((e) => !filter || e.status === filter || e.kind === filter);
  return (
    <>
      <PageHead title="Enquiries" sub="Contact messages, Corporate Solutions quote requests and leads captured by the voice assistant." />
      <div className="mb-4 flex flex-wrap gap-2">
        {[['', 'All'], ['new', 'New'], ['in-progress', 'In progress'], ['closed', 'Closed'], ['quote', 'Quotes'], ['contact', 'Contact'], ['agent', 'Assistant leads']].map(([k, l]) => (
          <button key={k} onClick={() => setFilter(k)} className={`rounded-lg px-3.5 py-2 text-sm ${filter === k ? 'bg-forest text-white' : 'border border-beige bg-white text-ink/70'}`}>
            {l}{k === 'new' && items ? ` (${items.filter((e) => e.status === 'new').length})` : ''}
          </button>
        ))}
      </div>
      {!items ? <Loading /> : shown.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-beige bg-white py-16 text-center text-ink/50">No enquiries here.</p>
      ) : (
        <div className="grid gap-3">
          {shown.map((e) => {
            const open = openId === e._id;
            const fields = Object.entries(e.fields || {}).filter(([, v]) => v);
            return (
              <div key={e._id} className={`rounded-2xl border bg-white ${e.status === 'new' ? 'border-terracotta/40' : 'border-beige'}`}>
                <button onClick={() => setOpenId(open ? null : e._id)} className="flex w-full flex-wrap items-center gap-x-4 gap-y-1 p-4 text-left">
                  <span className={`rounded-full px-2.5 py-0.5 text-[12px] ${tone[e.status]}`}>{e.status}</span>
                  <span className="font-medium">{e.name}</span>
                  {e.organisation && <span className="text-ink/60">{e.organisation}</span>}
                  <span className="text-[13px] text-ink/55">{e.kind === 'quote' ? 'Quote' : e.kind === 'agent' ? 'Voice assistant' : 'Contact'}{e.topic ? ` · ${e.topic}` : ''}</span>
                  <span className="ml-auto text-[12.5px] text-ink/45">{when(e.createdAt)}</span>
                </button>
                {open && (
                  <div className="grid gap-5 border-t border-beige p-4 lg:grid-cols-[1.4fr_1fr]">
                    <div className="grid content-start gap-3 text-[14px]">
                      <div className="flex flex-wrap gap-2">
                        {e.email && <a href={`mailto:${e.email}?subject=${encodeURIComponent('Re: your enquiry to PADIPS')}`} className="inline-flex items-center gap-1.5 rounded-lg border border-beige px-3 py-1.5 text-forest hover:border-forest"><Mail className="h-4 w-4" />{e.email}</a>}
                        {e.phone && <a href={`tel:${e.phone}`} className="inline-flex items-center gap-1.5 rounded-lg border border-beige px-3 py-1.5 text-forest hover:border-forest"><Phone className="h-4 w-4" />{e.phone}</a>}
                        {e.phone && <a href={waTo(e.phone, `Hi ${e.name.split(' ')[0]}, thank you for contacting PADIPS.`)} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 rounded-lg border border-beige px-3 py-1.5 text-forest hover:border-forest"><WhatsAppIcon className="h-4 w-4" />WhatsApp</a>}
                      </div>
                      {fields.length > 0 && (
                        <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 rounded-xl bg-ivory p-3 text-[13.5px]">
                          {fields.map(([k, v]) => <div key={k} className="contents"><dt className="text-ink/55">{k}</dt><dd>{v}</dd></div>)}
                        </dl>
                      )}
                      {e.message && <p className="whitespace-pre-wrap leading-relaxed text-ink/80">{e.message}</p>}
                    </div>
                    <NotePanel e={e} onSave={(body) => patch(e, body)} onDelete={() => remove(e)} />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </>
  );
}

function NotePanel({ e, onSave, onDelete }: { e: Enquiry; onSave: (b: Partial<Enquiry>) => void; onDelete: () => void }) {
  const [note, setNote] = useState(e.note);
  return (
    <div className="grid content-start gap-3">
      <div className="flex flex-wrap gap-1.5">
        {STATUS.map((s) => (
          <button key={s} onClick={() => onSave({ status: s })} className={`rounded-lg px-3 py-1.5 text-[13px] ${e.status === s ? 'bg-forest text-white' : 'border border-beige text-ink/70 hover:border-forest'}`}>{s}</button>
        ))}
      </div>
      <Textarea label="Internal note" rows={3} value={note} onChange={(ev) => setNote(ev.target.value)} placeholder="e.g. Sent quotation on 12 Dec" />
      <div className="flex gap-2">
        <Btn onClick={() => onSave({ note })} disabled={note === e.note}>Save note</Btn>
        <Btn tone="danger" onClick={onDelete}><Trash2 className="h-4 w-4" /></Btn>
      </div>
    </div>
  );
}
