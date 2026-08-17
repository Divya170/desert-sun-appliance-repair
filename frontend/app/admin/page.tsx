'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { api } from '../../lib/api';
import { STATUS_COLORS, STATUS_LABELS, formatDateTime } from '../../lib/format';
import type { Paginated, RequestStatus, ServiceRequest } from '../../lib/types';

interface Stats {
  total: number;
  byStatus: Record<RequestStatus, number>;
  byAppliance: { appliance: string; count: number }[];
}

export default function AdminDashboard() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [recent, setRecent] = useState<ServiceRequest[]>([]);
  const [unread, setUnread] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    (async () => {
      try {
        const [s, r, m] = await Promise.all([
          api.get<Stats>('/service-requests/stats', { auth: true }),
          api.get<Paginated<ServiceRequest>>('/service-requests?limit=5', { auth: true }),
          api.get<Paginated<any>>('/contact-messages?status=unread&limit=1', { auth: true }),
        ]);
        setStats(s); setRecent(r.items); setUnread(m.total);
      } catch (e: any) {
        setError(e?.message || 'The dashboard could not be loaded.');
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  if (loading) {
    return (
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(180px,1fr))', gap: 14 }}>
        {[0, 1, 2, 3, 4].map((i) => <div key={i} className="skeleton" style={{ height: 96 }} />)}
      </div>
    );
  }

  if (error) {
    return (
      <div role="alert" style={{ border: '1px solid var(--danger)', background: 'var(--danger-bg)',
        borderRadius: 8, padding: 20, color: 'var(--danger)' }}>{error}</div>
    );
  }

  const cards: { key: RequestStatus | 'total' | 'messages'; label: string; value: number; href: string }[] = [
    { key: 'total', label: 'All requests', value: stats?.total || 0, href: '/admin/requests' },
    { key: 'new', label: 'New', value: stats?.byStatus.new || 0, href: '/admin/requests?status=new' },
    { key: 'reviewing', label: 'Reviewing', value: stats?.byStatus.reviewing || 0, href: '/admin/requests?status=reviewing' },
    { key: 'scheduled', label: 'Scheduled', value: stats?.byStatus.scheduled || 0, href: '/admin/requests?status=scheduled' },
    { key: 'messages', label: 'Unread messages', value: unread, href: '/admin/messages?status=unread' },
  ];

  return (
    <>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(170px,1fr))', gap: 14 }}>
        {cards.map((c) => (
          <Link key={c.key} href={c.href} className="card"
            style={{ padding: 20, textDecoration: 'none', color: 'inherit' }}>
            <span style={{ fontSize: 12, fontWeight: 600, letterSpacing: '.12em',
              textTransform: 'uppercase', color: 'var(--muted)' }}>{c.label}</span>
            <p style={{ margin: '10px 0 0', fontFamily: 'var(--font-display)', fontWeight: 700,
              fontSize: 34, lineHeight: 1, color: 'var(--ink)' }}>{c.value}</p>
          </Link>
        ))}
      </div>

      {stats && stats.byAppliance.length > 0 && (
        <section style={{ marginTop: 36 }}>
          <h2 style={{ fontWeight: 700, fontSize: 20, margin: '0 0 14px' }}>Requests by appliance</h2>
          <div className="card" style={{ padding: 20 }}>
            {stats.byAppliance.map((a) => {
              const pct = stats.total ? Math.round((a.count / stats.total) * 100) : 0;
              return (
                <div key={a.appliance} style={{ marginBottom: 14 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 15,
                    marginBottom: 6 }}>
                    <span>{a.appliance}</span>
                    <span style={{ color: 'var(--muted)' }}>{a.count} ({pct}%)</span>
                  </div>
                  <div style={{ height: 8, background: 'var(--bg-alt)', borderRadius: 999 }}>
                    <div style={{ width: `${pct}%`, height: '100%', background: 'var(--rust)',
                      borderRadius: 999, transition: 'width .4s ease' }} />
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      <section style={{ marginTop: 36 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center',
          marginBottom: 14 }}>
          <h2 style={{ fontWeight: 700, fontSize: 20, margin: 0 }}>Latest requests</h2>
          <Link href="/admin/requests" style={{ fontSize: 15 }}>View all →</Link>
        </div>

        {recent.length === 0 ? (
          <div className="card" style={{ padding: 40, textAlign: 'center', color: 'var(--muted)' }}>
            No repair requests have come in yet.
          </div>
        ) : (
          <div className="card" style={{ overflow: 'hidden' }}>
            {recent.map((r, i) => {
              const c = STATUS_COLORS[r.status];
              return (
                <Link key={r.id} href={`/admin/requests/${r.id}`}
                  style={{ display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'center',
                    justifyContent: 'space-between', padding: '16px 20px', textDecoration: 'none',
                    color: 'inherit', borderTop: i ? '1px solid var(--line-2)' : 'none' }}>
                  <div style={{ minWidth: 0 }}>
                    <p style={{ margin: 0, fontWeight: 600 }}>
                      {r.name} <span style={{ color: 'var(--muted)', fontWeight: 400 }}>· {r.appliance}</span>
                    </p>
                    <p style={{ margin: '4px 0 0', fontSize: 14, color: 'var(--muted)' }}>
                      {r.reference} · {formatDateTime(r.createdAt)}
                    </p>
                  </div>
                  <span className="badge" style={{ color: c.fg, background: c.bg }}>
                    {STATUS_LABELS[r.status]}
                  </span>
                </Link>
              );
            })}
          </div>
        )}
      </section>
    </>
  );
}
