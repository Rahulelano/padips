import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { EyeOff, Pencil, Plus, Search, Trash2 } from 'lucide-react';
import { api, mediaUrl } from '../lib/api';
import { formatINR } from '../data/site';
import { Btn, confirmDelete, Loading, PageHead, useToast } from './ui';

export type AdminProduct = {
  id: string; slug: string; name: string; category: string; type: string; tagline: string; price: number; salePrice?: number; quote?: boolean;
  badge?: string; images: string[]; short: string; description: string[]; materials: string[]; specs: Record<string, string>; features: string[];
  options: { name: string; values: string[] }[]; inStock: boolean; published: boolean; popularity: number; addedOn: string;
  seo?: { title?: string; description?: string; keywords?: string[]; ogImage?: string; canonical?: string; noindex?: boolean };
};
type Cat = { id: string; slug: string; name: string };

export default function Products() {
  const [items, setItems] = useState<AdminProduct[] | null>(null);
  const [cats, setCats] = useState<Cat[]>([]);
  const [q, setQ] = useState('');
  const [cat, setCat] = useState('');
  const toast = useToast();

  useEffect(() => {
    api<{ items: AdminProduct[] }>('/api/products').then((r) => setItems(r.items)).catch((e) => toast(e.message, 'err'));
    api<{ items: Cat[] }>('/api/categories').then((r) => setCats(r.items)).catch(() => {});
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const shown = useMemo(() => (items ?? []).filter((p) => (!cat || p.category === cat) && (!q || p.name.toLowerCase().includes(q.toLowerCase()))), [items, q, cat]);
  const catName = (slug: string) => cats.find((c) => c.slug === slug)?.name ?? slug;

  const remove = async (p: AdminProduct) => {
    if (!confirmDelete(`"${p.name}"`)) return;
    try {
      await api(`/api/products/${p.id}`, { method: 'DELETE' });
      setItems((s) => s?.filter((x) => x.id !== p.id) ?? null);
      toast('Product deleted');
    } catch (e) {
      toast((e as Error).message, 'err');
    }
  };

  return (
    <>
      <PageHead title="Products" sub={`${items?.length ?? 0} products in the catalogue`} actions={<Link to="/admin/products/new"><Btn><Plus className="h-4 w-4" /> Add product</Btn></Link>} />
      <div className="mb-4 flex flex-wrap gap-3">
        <div className="relative min-w-[220px] flex-1 sm:max-w-xs">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink/40" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search products" className="w-full rounded-lg border border-beige bg-white py-2.5 pl-9 pr-3 text-sm outline-none focus:border-forest" />
        </div>
        <select value={cat} onChange={(e) => setCat(e.target.value)} className="rounded-lg border border-beige bg-white px-3 py-2.5 text-sm outline-none focus:border-forest">
          <option value="">All categories</option>
          {cats.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}
        </select>
      </div>
      {!items ? <Loading /> : (
        <div className="overflow-x-auto rounded-2xl border border-beige bg-white">
          <table className="w-full min-w-[720px] text-left text-[14px]">
            <thead className="border-b border-beige bg-ivory text-[12px] uppercase tracking-wider text-ink/50">
              <tr><th className="p-3 pl-4">Product</th><th className="p-3">Category</th><th className="p-3">Price</th><th className="p-3">Stock</th><th className="p-3 pr-4 text-right">Actions</th></tr>
            </thead>
            <tbody className="divide-y divide-beige">
              {shown.map((p) => (
                <tr key={p.id} className="hover:bg-ivory/60">
                  <td className="p-3 pl-4">
                    <Link to={`/admin/products/${p.id}`} className="flex items-center gap-3">
                      <span className="h-12 w-12 shrink-0 overflow-hidden rounded-lg bg-cream">{p.images[0] && <img src={mediaUrl(p.images[0])} alt="" className="h-full w-full object-cover" />}</span>
                      <span className="min-w-0">
                        <span className="line-clamp-1 font-medium hover:text-terracotta">{p.name}</span>
                        <span className="flex items-center gap-1.5 text-[12px] text-ink/50">{!p.published && <><EyeOff className="h-3 w-3" /> Hidden ·</>}{p.badge}</span>
                      </span>
                    </Link>
                  </td>
                  <td className="p-3 text-ink/70">{catName(p.category)}</td>
                  <td className="p-3">{p.quote ? <span className="text-terracotta">On request</span> : <>{formatINR(p.salePrice ?? p.price)}{p.salePrice ? <span className="ml-1.5 text-[12px] text-ink/40 line-through">{formatINR(p.price)}</span> : null}</>}</td>
                  <td className="p-3"><span className={`rounded-full px-2 py-0.5 text-[12px] ${p.inStock ? 'bg-sage/40 text-forest' : 'bg-red-50 text-red-700'}`}>{p.inStock ? 'In stock' : 'Sold out'}</span></td>
                  <td className="p-3 pr-4">
                    <div className="flex justify-end gap-1">
                      <Link to={`/admin/products/${p.id}`} title="Edit" className="rounded-lg p-2 text-ink/60 hover:bg-cream"><Pencil className="h-4 w-4" /></Link>
                      <button onClick={() => remove(p)} title="Delete" className="rounded-lg p-2 text-red-600 hover:bg-red-50"><Trash2 className="h-4 w-4" /></button>
                    </div>
                  </td>
                </tr>
              ))}
              {shown.length === 0 && <tr><td colSpan={5} className="p-10 text-center text-ink/50">No products found.</td></tr>}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
