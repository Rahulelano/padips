import { useEffect, useState } from 'react';
import { ExternalLink, Pencil, Plus, Save, Trash2, X } from 'lucide-react';
import { api, mediaUrl } from '../lib/api';
import type { Seo } from '../lib/types';
import { Btn, Card, confirmDelete, ImageField, Input, Loading, PageHead, SeoPanel, Textarea, useToast } from './ui';

type Cat = { id: string; slug: string; name: string; short: string; title: string; intro: string; image: string; heroImage: string; order: number; seo?: Seo; productCount?: number };
const EMPTY: Omit<Cat, 'id' | 'slug'> = { name: '', short: '', title: '', intro: '', image: '', heroImage: '', order: 0, seo: {} };

export default function Categories() {
  const [items, setItems] = useState<Cat[] | null>(null);
  const [edit, setEdit] = useState<(Partial<Cat> & typeof EMPTY) | null>(null);
  const [saving, setSaving] = useState(false);
  const toast = useToast();
  const load = () => api<{ items: Cat[] }>('/api/categories').then((r) => setItems(r.items)).catch((e) => toast(e.message, 'err'));
  useEffect(() => { load(); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const save = async () => {
    if (!edit?.name.trim()) return toast('Name is required', 'err');
    setSaving(true);
    try {
      if (edit.id) await api(`/api/categories/${edit.id}`, { method: 'PUT', body: edit });
      else await api('/api/categories', { body: { ...edit, order: edit.order || (items?.length ?? 0) + 1 } });
      toast('Category saved');
      setEdit(null);
      load();
    } catch (e) {
      toast((e as Error).message, 'err');
    } finally {
      setSaving(false);
    }
  };
  const remove = async (c: Cat) => {
    if (!confirmDelete(`category "${c.name}"`)) return;
    try {
      await api(`/api/categories/${c.id}`, { method: 'DELETE' });
      toast('Category deleted');
      load();
    } catch (e) {
      toast((e as Error).message, 'err');
    }
  };

  if (!items) return <Loading />;
  return (
    <>
      <PageHead title="Categories" sub="Shop categories shown in the menu, homepage and collection pages." actions={<Btn onClick={() => setEdit({ ...EMPTY })}><Plus className="h-4 w-4" /> Add category</Btn>} />

      {edit && (
        <Card className="mb-6" title={edit.id ? `Edit “${edit.name}”` : 'New category'} aside={<button onClick={() => setEdit(null)} className="rounded-lg p-1.5 hover:bg-cream" aria-label="Close"><X className="h-4 w-4" /></button>}>
          <div className="grid gap-6 lg:grid-cols-2">
            <div className="grid content-start gap-4">
              <Input label="Name" value={edit.name} onChange={(e) => setEdit({ ...edit, name: e.target.value })} />
              {edit.slug && <p className="-mt-2 text-[12.5px] text-ink/50">URL: /collections/{edit.slug} (fixed so links never break)</p>}
              <Input label="Short line" hint="shown on category cards" value={edit.short} onChange={(e) => setEdit({ ...edit, short: e.target.value })} />
              <Input label="Page heading" value={edit.title} onChange={(e) => setEdit({ ...edit, title: e.target.value })} placeholder={edit.name} />
              <Textarea label="Intro text" rows={3} value={edit.intro} onChange={(e) => setEdit({ ...edit, intro: e.target.value })} />
              <Input label="Display order" type="number" value={edit.order} onChange={(e) => setEdit({ ...edit, order: Number(e.target.value) })} />
            </div>
            <div className="grid content-start gap-4">
              <ImageField label="Card image" value={edit.image} onChange={(u) => setEdit({ ...edit, image: u })} aspect="aspect-[4/3]" />
              <ImageField label="Banner image" hint="(collection page)" value={edit.heroImage} onChange={(u) => setEdit({ ...edit, heroImage: u })} aspect="aspect-[21/9]" />
            </div>
          </div>
          <details className="mt-6 rounded-xl border border-beige p-4">
            <summary className="cursor-pointer text-[14px] font-medium text-forest">SEO settings</summary>
            <div className="mt-4"><SeoPanel seo={edit.seo ?? {}} onChange={(s) => setEdit({ ...edit, seo: s })} fallbackTitle={edit.title || edit.name || 'Category'} fallbackDesc={edit.intro} path={`/collections/${edit.slug || 'category'}`} /></div>
          </details>
          <div className="mt-5 flex justify-end gap-2">
            <Btn tone="ghost" onClick={() => setEdit(null)}>Cancel</Btn>
            <Btn onClick={save} disabled={saving}><Save className="h-4 w-4" /> {saving ? 'Saving…' : 'Save category'}</Btn>
          </div>
        </Card>
      )}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {items.map((c) => (
          <div key={c.id} className="overflow-hidden rounded-2xl border border-beige bg-white">
            <div className="aspect-[16/9] bg-cream">{c.image && <img src={mediaUrl(c.image)} alt="" className="h-full w-full object-cover" />}</div>
            <div className="p-4">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="font-medium">{c.name}</p>
                  <p className="text-[12.5px] text-ink/50">{c.productCount ?? 0} products · order {c.order}</p>
                </div>
                <div className="flex gap-1">
                  <a href={`/collections/${c.slug}`} target="_blank" rel="noreferrer" title="View" className="rounded-lg p-2 text-ink/60 hover:bg-cream"><ExternalLink className="h-4 w-4" /></a>
                  <button onClick={() => { setEdit({ ...EMPTY, ...c, seo: c.seo ?? {} }); window.scrollTo({ top: 0, behavior: 'smooth' }); }} title="Edit" className="rounded-lg p-2 text-ink/60 hover:bg-cream"><Pencil className="h-4 w-4" /></button>
                  <button onClick={() => remove(c)} title="Delete" className="rounded-lg p-2 text-red-600 hover:bg-red-50"><Trash2 className="h-4 w-4" /></button>
                </div>
              </div>
              {c.short && <p className="mt-2 line-clamp-2 text-[13.5px] text-ink/65">{c.short}</p>}
            </div>
          </div>
        ))}
      </div>
    </>
  );
}
