'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { api, tokenStore } from '../../lib/api';

interface Admin { sub: number; email: string; name: string; }
interface Ctx { admin: Admin | null; signOut: () => void; }
const AdminCtx = createContext<Ctx>({ admin: null, signOut: () => {} });
export const useAdmin = () => useContext(AdminCtx);

const NAV = [
  { href: '/admin', label: 'Dashboard' },
  { href: '/admin/requests', label: 'Repair requests' },
  { href: '/admin/messages', label: 'Messages' },
  { href: '/admin/content', label: 'Content' },
];

export default function AdminShell({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [admin, setAdmin] = useState<Admin | null>(null);
  const [checking, setChecking] = useState(true);

  const signOut = useCallback(() => {
    tokenStore.clear();
    setAdmin(null);
    router.replace('/admin/login');
  }, [router]);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      if (!tokenStore.get()) {
        if (!cancelled) { setChecking(false); router.replace('/admin/login'); }
        return;
      }
      try {
        const me = await api.get<Admin>('/auth/me', { auth: true });
        if (!cancelled) setAdmin(me);
      } catch {
        if (!cancelled) { tokenStore.clear(); router.replace('/admin/login'); }
      } finally {
        if (!cancelled) setChecking(false);
      }
    })();
    return () => { cancelled = true; };
  }, [router, pathname]);

  if (checking) {
    return (
      <div style={{ padding: 60, textAlign: 'center', color: 'var(--muted)' }}>
        <span className="spinner spinner-dark" style={{ margin: '0 auto 14px' }} />
        <p>Checking your session…</p>
      </div>
    );
  }

  if (!admin) return null;

  return (
    <AdminCtx.Provider value={{ admin, signOut }}>
      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr)', minHeight: '70vh' }}>
        <div className="wrap" style={{ padding: '32px var(--pad) 64px' }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center',
            justifyContent: 'space-between', gap: 16, paddingBottom: 20,
            borderBottom: '1px solid var(--line)' }}>
            <div>
              <span className="eyebrow">Staff area</span>
              <h1 style={{ fontWeight: 700, fontSize: 'clamp(24px,3vw,34px)',
                letterSpacing: '-.02em', margin: '8px 0 0' }}>Desert Sun admin</h1>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
              <span style={{ fontSize: 14, color: 'var(--muted)' }}>{admin.email}</span>
              <button onClick={signOut} className="btn btn-ghost"
                style={{ minHeight: 42, padding: '10px 18px', fontSize: 14 }}>Sign out</button>
            </div>
          </div>

          <nav aria-label="Admin" style={{ display: 'flex', flexWrap: 'wrap', gap: 6,
            margin: '20px 0 30px' }}>
            {NAV.map((n) => {
              const active = n.href === '/admin' ? pathname === '/admin' : pathname.startsWith(n.href);
              return (
                <Link key={n.href} href={n.href}
                  style={{ padding: '10px 16px', borderRadius: 999, fontSize: 15, fontWeight: 500,
                    textDecoration: 'none', minHeight: 42, display: 'inline-flex', alignItems: 'center',
                    background: active ? 'var(--ink)' : 'var(--bg)',
                    color: active ? 'var(--bg)' : 'var(--ink-2)',
                    border: `1px solid ${active ? 'var(--ink)' : 'var(--line-3)'}` }}>
                  {n.label}
                </Link>
              );
            })}
          </nav>

          {children}
        </div>
      </div>
    </AdminCtx.Provider>
  );
}
