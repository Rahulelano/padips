import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FileText, FolderTree, Image, Inbox, Package, PenSquare, Plus, Users } from 'lucide-react';
import { api } from '../lib/api';
import { fmtDate, type Enquiry } from '../lib/types';
import { useAuth } from '../context/AuthContext';
import { Card, Loading, PageHead } from './ui';

type Stats = { posts: number; published: number; products: number; categories: number; users: number; enquiriesNew: number; media: number; recentEnquiries: Enquiry[] };

export default function Dashboard() {
  const { user } = useAuth();
  const [s, setS] = useState<Stats | null>(null);
  useEffect(() => {
    api<Stats>('/api/stats').then(setS).catch(() => {});
  }, []);
  if (!s) return <Loading />;

  const tiles = [
    { label: 'Blog posts', value: s.posts, sub: `${s.published} published`, to: '/admin/posts', Icon: FileText },
    { label: 'Products', value: s.products, to: '/admin/products', Icon: Package },
    { label: 'Categories', value: s.categories, to: '/admin/categories', Icon: FolderTree },
    { label: 'New enquiries', value: s.enquiriesNew, to: '/admin/enquiries', Icon: Inbox, hot: s.enquiriesNew > 0 },
    { label: 'Images', value: s.media, to: '/admin/media', Icon: Image },
    { label: 'Users', value: s.users, to: '/admin/users', Icon: Users },
  ];

  return (
    <>
      <PageHead title={`Welcome back, ${user?.name.split(' ')[0] ?? ''}`} sub="Here is what is happening on your website." />
      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-6">
        {tiles.map(({ label, value, sub, to, Icon, hot }) => (
          <Link key={label} to={to} className="rounded-2xl border border-beige bg-white p-5 transition hover:border-forest">
            <Icon className={`h-5 w-5 ${hot ? 'text-terracotta' : 'text-forest/70'}`} />
            <p className="mt-3 text-[1.9rem] font-semibold leading-none text-forest tabular-nums">{value}</p>
            <p className="mt-1.5 text-[13px] text-ink/60">{label}</p>
            {sub && <p className="text-[12px] text-ink/45">{sub}</p>}
          </Link>
        ))}
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_1.4fr]">
        <Card title="Quick actions">
          <div className="grid gap-2.5">
            <Link to="/admin/posts/new" className="flex items-center gap-3 rounded-xl border border-beige p-3.5 hover:border-forest"><PenSquare className="h-5 w-5 text-forest" /> Write a new blog post</Link>
            <Link to="/admin/products/new" className="flex items-center gap-3 rounded-xl border border-beige p-3.5 hover:border-forest"><Plus className="h-5 w-5 text-forest" /> Add a product</Link>
            <Link to="/admin/media" className="flex items-center gap-3 rounded-xl border border-beige p-3.5 hover:border-forest"><Image className="h-5 w-5 text-forest" /> Upload images</Link>
            <Link to="/admin/settings" className="flex items-center gap-3 rounded-xl border border-beige p-3.5 hover:border-forest"><FolderTree className="h-5 w-5 text-forest" /> Edit homepage text & contact details</Link>
          </div>
        </Card>
        <Card title="Latest enquiries" aside={<Link to="/admin/enquiries" className="text-[13px] text-terracotta hover:underline">View all</Link>}>
          {s.recentEnquiries.length === 0 ? (
            <p className="py-6 text-center text-sm text-ink/50">No enquiries yet.</p>
          ) : (
            <ul className="divide-y divide-beige">
              {s.recentEnquiries.map((e) => (
                <li key={e._id} className="flex items-start justify-between gap-3 py-3">
                  <div className="min-w-0">
                    <p className="truncate text-[14px] font-medium">{e.name}{e.organisation ? ` · ${e.organisation}` : ''}</p>
                    <p className="truncate text-[13px] text-ink/55">{e.topic || e.message}</p>
                  </div>
                  <div className="shrink-0 text-right text-[12px] text-ink/50">
                    <span className={`rounded-full px-2 py-0.5 ${e.kind === 'quote' ? 'bg-terracotta/15 text-terracotta' : 'bg-sage/40 text-forest'}`}>{e.kind}</span>
                    <p className="mt-1">{fmtDate(e.createdAt)}</p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </>
  );
}
