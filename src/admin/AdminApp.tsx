import { useEffect, useState } from 'react';
import { Link, NavLink, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { Bot, ExternalLink, FileText, FolderTree, Image, Inbox, LayoutDashboard, LogOut, Menu, Package, Settings as SettingsIcon, Users as UsersIcon, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { Loading, ToastProvider } from './ui';
import Login from './Login';
import Dashboard from './Dashboard';
import Posts from './Posts';
import PostEditor from './PostEditor';
import Products from './Products';
import ProductEditor from './ProductEditor';
import Categories from './Categories';
import MediaLibrary from './MediaLibrary';
import Enquiries from './Enquiries';
import Users from './Users';
import Conversations from './Conversations';
import Settings from './Settings';

const NAV = [
  { to: '/admin', label: 'Dashboard', Icon: LayoutDashboard, end: true },
  { to: '/admin/posts', label: 'Blog posts', Icon: FileText },
  { to: '/admin/products', label: 'Products', Icon: Package },
  { to: '/admin/categories', label: 'Categories', Icon: FolderTree },
  { to: '/admin/media', label: 'Media library', Icon: Image },
  { to: '/admin/enquiries', label: 'Enquiries', Icon: Inbox },
  { to: '/admin/conversations', label: 'Assistant chats', Icon: Bot },
  { to: '/admin/users', label: 'Users', Icon: UsersIcon },
  { to: '/admin/settings', label: 'Site settings', Icon: SettingsIcon },
];

export default function AdminApp() {
  const { user, ready, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();

  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    document.title = 'Admin · PADIPS';
    let m = document.head.querySelector<HTMLMetaElement>('meta[name="robots"]');
    if (!m) {
      m = document.createElement('meta');
      m.name = 'robots';
      document.head.appendChild(m);
    }
    m.content = 'noindex, nofollow';
  }, [pathname]);

  if (!ready) return <Loading />;
  if (!user) return <ToastProvider><Login /></ToastProvider>;
  if (user.role !== 'admin')
    return (
      <div className="grid min-h-screen place-items-center bg-ivory p-6 text-center">
        <div>
          <h1 className="text-2xl font-semibold text-forest">Admins only</h1>
          <p className="mt-2 text-ink/65">You are signed in as {user.email}, which does not have admin access.</p>
          <div className="mt-6 flex justify-center gap-3">
            <Link to="/" className="btn-outline !py-2.5">Back to site</Link>
            <button onClick={logout} className="btn-primary !py-2.5">Sign out</button>
          </div>
        </div>
      </div>
    );

  const sidebar = (
    <nav className="flex h-full flex-col">
      <Link to="/admin" className="flex items-center gap-2 px-5 py-5">
        <img src="/logo-padips-light.png" alt="PADIPS" className="h-9 w-auto" />
        <span className="rounded bg-white/15 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-cream">Admin</span>
      </Link>
      <ul className="flex-1 space-y-0.5 px-3">
        {NAV.map(({ to, label, Icon, end }) => (
          <li key={to}>
            <NavLink to={to} end={end} className={({ isActive }) => `flex items-center gap-3 rounded-lg px-3 py-2.5 text-[14px] transition ${isActive ? 'bg-white/15 font-medium text-white' : 'text-cream/75 hover:bg-white/10 hover:text-white'}`}>
              <Icon className="h-[18px] w-[18px]" /> {label}
            </NavLink>
          </li>
        ))}
      </ul>
      <div className="space-y-0.5 border-t border-white/10 p-3">
        <a href="/" target="_blank" rel="noreferrer" className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-[14px] text-cream/75 hover:bg-white/10 hover:text-white"><ExternalLink className="h-[18px] w-[18px]" /> View website</a>
        <button onClick={logout} className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-[14px] text-cream/75 hover:bg-white/10 hover:text-white"><LogOut className="h-[18px] w-[18px]" /> Sign out</button>
        <p className="truncate px-3 pt-2 text-[12px] text-cream/50">{user.email}</p>
      </div>
    </nav>
  );

  return (
    <ToastProvider>
      <div className="min-h-screen bg-[#F6F4EE] text-ink">
        <aside className="fixed inset-y-0 left-0 z-40 hidden w-60 bg-forest lg:block">{sidebar}</aside>
        {open && (
          <div className="fixed inset-0 z-50 lg:hidden">
            <div className="absolute inset-0 bg-ink/50" onClick={() => setOpen(false)} />
            <aside className="absolute inset-y-0 left-0 w-64 bg-forest">
              <button onClick={() => setOpen(false)} aria-label="Close menu" className="absolute right-3 top-5 p-1 text-cream"><X className="h-5 w-5" /></button>
              {sidebar}
            </aside>
          </div>
        )}
        <header className="sticky top-0 z-30 flex items-center gap-3 border-b border-beige bg-white/90 px-4 py-3 backdrop-blur lg:hidden">
          <button onClick={() => setOpen(true)} aria-label="Open menu" className="rounded-lg p-1.5 hover:bg-cream"><Menu className="h-5 w-5" /></button>
          <span className="font-semibold text-forest">PADIPS Admin</span>
        </header>
        <main className="px-4 py-6 sm:px-6 lg:ml-60 lg:px-10 lg:py-8">
          <Routes>
            <Route index element={<Dashboard />} />
            <Route path="posts" element={<Posts />} />
            <Route path="posts/new" element={<PostEditor />} />
            <Route path="posts/:id" element={<PostEditor />} />
            <Route path="products" element={<Products />} />
            <Route path="products/new" element={<ProductEditor />} />
            <Route path="products/:id" element={<ProductEditor />} />
            <Route path="categories" element={<Categories />} />
            <Route path="media" element={<MediaLibrary />} />
            <Route path="enquiries" element={<Enquiries />} />
            <Route path="conversations" element={<Conversations />} />
            <Route path="users" element={<Users />} />
            <Route path="settings" element={<Settings />} />
            <Route path="*" element={<Navigate to="/admin" replace />} />
          </Routes>
        </main>
      </div>
    </ToastProvider>
  );
}
