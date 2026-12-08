import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowLeftRight, Eye, ImagePlus, Plus, Save, Star, Trash2, X } from 'lucide-react';
import { api, mediaUrl } from '../lib/api';
import { Btn, Card, confirmDelete, Input, Loading, MediaPicker, PageHead, SeoPanel, Select, slugify, Textarea, Toggle, useToast } from './ui';
import type { AdminProduct } from './Products';

type Draft = Omit<AdminProduct, 'id' | 'description' | 'materials' | 'features' | 'salePrice' | 'specs'> & {
  description: string; materials: string; features: string; salePrice: string; specs: { k: string; v: string }[]; optionsText: { name: string; values: string }[];
};
const EMPTY: Draft = {
  slug: '', name: '', category: '', type: '', tagline: '', price: 0, salePrice: '', quote: false, badge: '', images: [], short: '',
  description: '', materials: '', features: '', specs: [{ k: '', v: '' }], options: [], optionsText: [], inStock: true, published: true, popularity: 50,
  addedOn: new Date().toISOString().slice(0, 10), seo: {},
};

export default function ProductEditor() {
  const { id } = useParams();
  const isNew = !id;
  const nav = useNavigate();
  const toast = useToast();
  const [d, setD] = useState<Draft | null>(isNew ? EMPTY : null);
  const [cats, setCats] = useState<{ slug: string; name: string }[]>([]);
  const [saving, setSaving] = useState(false);
  const [picker, setPicker] = useState(false);
  const [slugTouched, setSlugTouched] = useState(!isNew);

  useEffect(() => {
    api<{ items: { slug: string; name: string }[] }>('/api/categories').then((r) => {
      setCats(r.items);
      if (isNew) setD((cur) => (cur && !cur.category ? { ...cur, category: r.items[0]?.slug ?? '' } : cur));
    });
    if (isNew) return;
    api<{ product: AdminProduct }>(`/api/products/${id}`)
      .then(({ product: p }) =>
        setD({
          ...EMPTY, ...p, badge: p.badge ?? '', quote: !!p.quote, salePrice: p.salePrice ? String(p.salePrice) : '',
          description: p.description.join('\n\n'), materials: p.materials.join('\n'), features: p.features.join('\n'),
          specs: [...Object.entries(p.specs).map(([k, v]) => ({ k, v })), { k: '', v: '' }],
          optionsText: p.options.map((o) => ({ name: o.name, values: o.values.join(', ') })), seo: p.seo ?? {},
        }),
      )
      .catch((e) => { toast(e.message, 'err'); nav('/admin/products'); });
  }, [id]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!d) return <Loading />;
  const set = <K extends keyof Draft>(k: K, v: Draft[K]) =>
    setD((cur) => {
      const next = { ...cur!, [k]: v };
      if (k === 'name' && !slugTouched) next.slug = slugify(String(v));
      return next;
    });

  const save = async () => {
    if (!d.name.trim()) return toast('Product name is required', 'err');
    if (!d.category) return toast('Choose a category', 'err');
    setSaving(true);
    const body = {
      ...d,
      salePrice: d.salePrice === '' ? '' : Number(d.salePrice),
      description: d.description.split(/\n\s*\n/).map((s) => s.trim()).filter(Boolean),
      materials: d.materials, features: d.features,
      specs: Object.fromEntries(d.specs.filter((s) => s.k.trim()).map((s) => [s.k, s.v])),
      options: d.optionsText.filter((o) => o.name.trim()).map((o) => ({ name: o.name, values: o.values })),
    };
    try {
      const r = isNew ? await api<{ product: AdminProduct }>('/api/products', { body }) : await api<{ product: AdminProduct }>(`/api/products/${id}`, { method: 'PUT', body });
      toast('Product saved');
      if (isNew) nav(`/admin/products/${r.product.id}`, { replace: true });
      else setD((cur) => ({ ...cur!, slug: r.product.slug }));
    } catch (e) {
      toast((e as Error).message, 'err');
    } finally {
      setSaving(false);
    }
  };
  const remove = async () => {
    if (!confirmDelete('this product')) return;
    await api(`/api/products/${id}`, { method: 'DELETE' });
    toast('Product deleted');
    nav('/admin/products');
  };
  const moveImg = (i: number, dir: -1 | 1) => {
    const imgs = [...d.images];
    const j = i + dir;
    if (j < 0 || j >= imgs.length) return;
    [imgs[i], imgs[j]] = [imgs[j], imgs[i]];
    set('images', imgs);
  };

  return (
    <>
      <PageHead
        title={isNew ? 'Add product' : d.name || 'Edit product'}
        sub={isNew ? 'New products appear in the shop once saved (if visible).' : `/product/${d.slug}`}
        actions={
          <>
            <Link to="/admin/products"><Btn tone="ghost"><ArrowLeft className="h-4 w-4" /> All products</Btn></Link>
            {!isNew && <a href={`/product/${d.slug}`} target="_blank" rel="noreferrer"><Btn tone="outline"><Eye className="h-4 w-4" /> View</Btn></a>}
            <Btn onClick={save} disabled={saving}><Save className="h-4 w-4" /> {saving ? 'Saving…' : 'Save product'}</Btn>
          </>
        }
      />
      <div className="grid gap-6 xl:grid-cols-[1fr_360px]">
        <div className="grid min-w-0 content-start gap-6">
          <Card title="Basic details">
            <div className="grid gap-4 sm:grid-cols-2">
              <Input className="sm:col-span-2" label="Product name" value={d.name} onChange={(e) => set('name', e.target.value)} />
              <Input label="URL slug" value={d.slug} onChange={(e) => { setSlugTouched(true); set('slug', slugify(e.target.value)); }} />
              <Input label="Type" hint="e.g. Notebook, Planner" value={d.type} onChange={(e) => set('type', e.target.value)} />
              <Input className="sm:col-span-2" label="Tagline" value={d.tagline} onChange={(e) => set('tagline', e.target.value)} />
              <Textarea className="sm:col-span-2" label="Short description" hint="shown near the price" rows={2} value={d.short} onChange={(e) => set('short', e.target.value)} />
              <Textarea className="sm:col-span-2" label="Full description" hint="blank line = new paragraph" rows={6} value={d.description} onChange={(e) => set('description', e.target.value)} />
            </div>
          </Card>

          <Card title="Images" aside={<Btn tone="outline" className="!py-1.5" onClick={() => setPicker(true)}><ImagePlus className="h-4 w-4" /> Add images</Btn>}>
            {d.images.length === 0 ? (
              <button onClick={() => setPicker(true)} className="grid w-full place-items-center rounded-xl border-2 border-dashed border-beige py-12 text-sm text-ink/50 hover:border-forest hover:text-forest">Choose or upload product images</button>
            ) : (
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {d.images.map((u, i) => (
                  <div key={u + i} className="group relative aspect-[3/4] overflow-hidden rounded-xl border border-beige bg-cream">
                    <img src={mediaUrl(u)} alt="" className="h-full w-full object-cover" />
                    {i === 0 && <span className="absolute left-2 top-2 inline-flex items-center gap-1 rounded-full bg-forest px-2 py-0.5 text-[11px] text-white"><Star className="h-3 w-3" /> Main</span>}
                    <div className="absolute inset-x-0 bottom-0 flex justify-between bg-gradient-to-t from-ink/70 to-transparent p-2">
                      <button onClick={() => moveImg(i, -1)} disabled={i === 0} title="Move left" className="rounded bg-white/90 p-1 disabled:opacity-30"><ArrowLeftRight className="h-3.5 w-3.5" /></button>
                      <button onClick={() => set('images', d.images.filter((_, j) => j !== i))} title="Remove" className="rounded bg-white/90 p-1 text-red-700"><X className="h-3.5 w-3.5" /></button>
                    </div>
                  </div>
                ))}
              </div>
            )}
            <p className="mt-3 text-[12.5px] text-ink/50">The first image is the main photo. Use the arrows to reorder.</p>
          </Card>

          <Card title="Specifications">
            <div className="grid gap-2">
              {d.specs.map((s, i) => (
                <div key={i} className="grid grid-cols-[1fr_1.5fr_auto] gap-2">
                  <Input placeholder="e.g. Size" value={s.k} onChange={(e) => { const sp = [...d.specs]; sp[i] = { ...s, k: e.target.value }; if (i === sp.length - 1 && e.target.value) sp.push({ k: '', v: '' }); set('specs', sp); }} />
                  <Input placeholder="e.g. A5 (148 × 210 mm)" value={s.v} onChange={(e) => { const sp = [...d.specs]; sp[i] = { ...s, v: e.target.value }; set('specs', sp); }} />
                  <button onClick={() => set('specs', d.specs.length > 1 ? d.specs.filter((_, j) => j !== i) : [{ k: '', v: '' }])} className="rounded-lg p-2 text-ink/40 hover:bg-cream hover:text-red-600" aria-label="Remove row"><Trash2 className="h-4 w-4" /></button>
                </div>
              ))}
            </div>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <Textarea label="Materials" hint="one per line" rows={4} value={d.materials} onChange={(e) => set('materials', e.target.value)} />
              <Textarea label="Key features" hint="one per line" rows={4} value={d.features} onChange={(e) => set('features', e.target.value)} />
            </div>
          </Card>

          <Card title="Options" aside={<Btn tone="ghost" className="!py-1.5" onClick={() => set('optionsText', [...d.optionsText, { name: '', values: '' }])}><Plus className="h-4 w-4" /> Add option</Btn>}>
            {d.optionsText.length === 0 && <p className="text-sm text-ink/50">No options (e.g. Cover colour, Ruling). Add one if customers can choose.</p>}
            <div className="grid gap-2">
              {d.optionsText.map((o, i) => (
                <div key={i} className="grid grid-cols-[1fr_2fr_auto] gap-2">
                  <Input placeholder="Option name, e.g. Cover" value={o.name} onChange={(e) => { const op = [...d.optionsText]; op[i] = { ...o, name: e.target.value }; set('optionsText', op); }} />
                  <Input placeholder="Values, comma separated" value={o.values} onChange={(e) => { const op = [...d.optionsText]; op[i] = { ...o, values: e.target.value }; set('optionsText', op); }} />
                  <button onClick={() => set('optionsText', d.optionsText.filter((_, j) => j !== i))} className="rounded-lg p-2 text-ink/40 hover:bg-cream hover:text-red-600" aria-label="Remove option"><Trash2 className="h-4 w-4" /></button>
                </div>
              ))}
            </div>
          </Card>

          <Card title="Search engine optimisation (SEO)">
            <SeoPanel seo={d.seo ?? {}} onChange={(s) => set('seo', s)} fallbackTitle={d.name || 'Product name'} fallbackDesc={d.short} path={`/product/${d.slug || 'product-url'}`} />
          </Card>
        </div>

        <div className="grid content-start gap-6">
          <Card title="Visibility">
            <div className="grid gap-4">
              <Toggle label="Visible on website" checked={d.published} onChange={(v) => set('published', v)} />
              <Toggle label="In stock" checked={d.inStock} onChange={(v) => set('inStock', v)} />
              {!isNew && <Btn tone="danger" onClick={remove}><Trash2 className="h-4 w-4" /> Delete product</Btn>}
            </div>
          </Card>
          <Card title="Pricing">
            <div className="grid gap-4">
              <Toggle label="Price on request (quote only)" hint="hides price and Add to cart" checked={!!d.quote} onChange={(v) => set('quote', v)} />
              {!d.quote && (
                <div className="grid grid-cols-2 gap-3">
                  <Input label="Price (₹)" type="number" min={0} value={d.price} onChange={(e) => set('price', Number(e.target.value))} />
                  <Input label="Sale price (₹)" hint="optional" type="number" min={0} value={d.salePrice} onChange={(e) => set('salePrice', e.target.value)} />
                </div>
              )}
            </div>
          </Card>
          <Card title="Organise">
            <div className="grid gap-4">
              <Select label="Category" value={d.category} onChange={(e) => set('category', e.target.value)} options={[{ value: '', label: 'Choose…' }, ...cats.map((c) => ({ value: c.slug, label: c.name }))]} />
              <Select label="Badge" value={d.badge ?? ''} onChange={(e) => set('badge', e.target.value)} options={[{ value: '', label: 'None' }, { value: 'Bestseller', label: 'Bestseller' }, { value: 'New Arrival', label: 'New Arrival' }, { value: 'Gift Set', label: 'Gift Set' }]} />
              <Input label="Popularity" hint="higher = shown first (0–100)" type="number" value={d.popularity} onChange={(e) => set('popularity', Number(e.target.value))} />
              <Input label="Added on" type="date" value={d.addedOn} onChange={(e) => set('addedOn', e.target.value)} />
            </div>
          </Card>
        </div>
      </div>
      <MediaPicker open={picker} multiple onClose={() => setPicker(false)} onPick={(m) => set('images', [...d.images, ...m.map((x) => x.url)])} />
    </>
  );
}
