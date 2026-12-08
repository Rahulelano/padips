import { useEffect, useState } from 'react';
import { Search, Shield, Trash2 } from 'lucide-react';
import { api } from '../lib/api';
import { fmtDate } from '../lib/types';
import { useAuth, type User } from '../context/AuthContext';
import { confirmDelete, Loading, PageHead, Toggle, useToast } from './ui';

export default function Users() {
  const { user: me } = useAuth();
  const [items, setItems] = useState<User[] | null>(null);
  const [q, setQ] = useState('');
  const toast = useToast();

  useEffect(() => {
    api<{ items: User[] }>('/api/users').then((r) => setItems(r.items)).catch((e) => toast(e.message, 'err'));
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const patch = async (u: User, body: Partial<User>) => {
    try {
      const r = await api<{ user: User }>(`/api/users/${u.id}`, { method: 'PATCH', body });
      setItems((cur) => cur?.map((x) => (x.id === u.id ? r.user : x)) ?? null);
      toast('User updated');
    } catch (e) {
      toast((e as Error).message, 'err');
    }
  };
  const remove = async (u: User) => {
    if (!confirmDelete(`the account ${u.email}`)) return;
    try {
      await api(`/api/users/${u.id}`, { method: 'DELETE' });
      setItems((cur) => cur?.filter((x) => x.id !== u.id) ?? null);
      toast('User deleted');
    } catch (e) {
      toast((e as Error).message, 'err');
    }
  };

  const shown = (items ?? []).filter((u) => !q || `${u.name} ${u.email}`.toLowerCase().includes(q.toLowerCase()));
  return (
    <>
      <PageHead title="Users" sub="Customers who created an account, and admins who can manage the website." />
      <div className="relative mb-4 max-w-xs">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink/40" />
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search name or email" className="w-full rounded-lg border border-beige bg-white py-2.5 pl-9 pr-3 text-sm outline-none focus:border-forest" />
      </div>
      {!items ? <Loading /> : (
        <div className="overflow-x-auto rounded-2xl border border-beige bg-white">
          <table className="w-full min-w-[720px] text-left text-[14px]">
            <thead className="border-b border-beige bg-ivory text-[12px] uppercase tracking-wider text-ink/50">
              <tr><th className="p-3 pl-4">User</th><th className="p-3">Joined</th><th className="p-3">Last sign in</th><th className="p-3">Admin</th><th className="p-3">Active</th><th className="p-3 pr-4" /></tr>
            </thead>
            <tbody className="divide-y divide-beige">
              {shown.map((u) => {
                const self = u.id === me?.id;
                return (
                  <tr key={u.id}>
                    <td className="p-3 pl-4">
                      <p className="flex items-center gap-1.5 font-medium">{u.name}{u.role === 'admin' && <Shield className="h-3.5 w-3.5 text-terracotta" />}{self && <span className="text-[12px] font-normal text-ink/45">(you)</span>}</p>
                      <p className="text-[12.5px] text-ink/55">{u.email}{u.phone ? ` · ${u.phone}` : ''}</p>
                    </td>
                    <td className="p-3 text-ink/60">{fmtDate(u.createdAt)}</td>
                    <td className="p-3 text-ink/60">{fmtDate(u.lastLoginAt) || '—'}</td>
                    <td className="p-3">{self ? <span className="text-[12.5px] text-ink/45">—</span> : <Toggle label="" checked={u.role === 'admin'} onChange={(v) => patch(u, { role: v ? 'admin' : 'user' })} />}</td>
                    <td className="p-3">{self ? <span className="text-[12.5px] text-ink/45">—</span> : <Toggle label="" checked={u.active} onChange={(v) => patch(u, { active: v })} />}</td>
                    <td className="p-3 pr-4 text-right">{!self && <button onClick={() => remove(u)} title="Delete user" className="rounded-lg p-2 text-red-600 hover:bg-red-50"><Trash2 className="h-4 w-4" /></button>}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
