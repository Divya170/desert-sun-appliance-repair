'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { api } from '../../../lib/api';
import { STATUS_COLORS, STATUS_LABELS, formatDate, formatDateTime } from '../../../lib/format';
import type { Appliance, Paginated, RequestStatus, ServiceRequest } from '../../../lib/types';

const STATUSES: (RequestStatus | 'all')[] = ['all', 'new', 'reviewing', 'scheduled', 'completed', 'cancelled'];

function RequestsList() {
  const params = useSearchParams();
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState<string>(params.get('status') || 'all');
  const [appliance, setAppliance] = useState('All');
  const [sortBy, setSortBy] = useState('createdAt');
  const [sortDir, setSortDir] = useState<'ASC' | 'DESC'>('DESC');
  const [page, setPage] = useState(1);

  const [data, setData] = useState<Paginated<ServiceRequest> | null>(null);
  const [appliances, setAppliances] = useState<Appliance[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const debounce = useRef<ReturnType<typeof setTimeout>>();

  useEffect(() => {
    api.get<Appliance[]>('/appliances').then(setAppliances).catch(() => setAppliances([]));
  }, []);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const qs = new URLSearchParams({
        page: String(page), limit: '10', sortBy, sortDir,
        ...(search.trim() ? { search: search.trim() } : {}),
        ...(status !== 'all' ? { status } : {}),
        ...(appliance !== 'All' ? { appliance } : {}),
      });
      setData(await api.get<Paginated<ServiceRequest>>(`/service-requests?${qs}`, { auth: true }));
    } catch (e: any) {
      setError(e?.message || 'Requests could not be loaded.');
      setData(null);
    } finally {
      setLoading(false);
    }
  }, [page, search, status, appliance, sortBy, sortDir]);

  // Debounce search; other filters apply immediately.
  useEffect(() => {
    clearTimeout(debounce.current);
    debounce.current = setTimeout(load, search ? 350 : 0);
    return () => clearTimeout(debounce.current);
  }, [load, search]);

  useEffect(() => { setPage(1); }, [search, status, appliance]);

  const reset = () => { setSearch(''); setStatus('all'); setAppliance('All'); setPage(1); };
  const filtered = search || status !== 'all' || appliance !== 'All';

  return (
    <>
      {/* Filters */}
      <div className="card" style={{ padding: 18, marginBottom: 20 }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(min(200px,100%),1fr))',
          gap: 14 }}>
          <div>
            <label htmlFor="q" className="field-label">Search</label>
            <input id="q" type="search" value={search} onChange={(e) => setSearch(e.target.value)}
              placeholder="Name, phone, reference, address…" className="input" />
          </div>
          <div>
            <label htmlFor="st" className="field-label">Status</label>
            <select id="st" value={status} onChange={(e) => setStatus(e.target.value)} className="input">
              {STATUSES.map((s) => (
                <option key={s} value={s}>{s === 'all' ? 'All statuses' : STATUS_LABELS[s as RequestStatus]}</option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="ap" className="field-label">Appliance</label>
            <select id="ap" value={appliance} onChange={(e) => setAppliance(e.target.value)} className="input">
              <option value="All">All appliances</option>
              {appliances.map((a) => <option key={a.id} value={a.name}>{a.name}</option>)}
              <option value="Other">Other</option>
            </select>
          </div>
          <div>
            <label htmlFor="sort" className="field-label">Sort by</label>
            <select id="sort" value={`${sortBy}:${sortDir}`}
              onChange={(e) => {
                const [b, d] = e.target.value.split(':');
                setSortBy(b); setSortDir(d as 'ASC' | 'DESC');
              }} className="input">
              <option value="createdAt:DESC">Newest first</option>
              <option value="createdAt:ASC">Oldest first</option>
              <option value="name:ASC">Name A–Z</option>
              <option value="preferredDate:ASC">Preferred date</option>
              <option value="status:ASC">Status</option>
            </select>
          </div>
        </div>
        {filtered && (
          <button onClick={reset} className="btn btn-ghost"
            style={{ marginTop: 14, minHeight: 40, padding: '9px 16px', fontSize: 14 }}>
            Clear filters
          </button>
        )}
      </div>

      {/* Results */}
      {loading ? (
        <div style={{ display: 'grid', gap: 10 }}>
          {[0, 1, 2, 3].map((i) => <div key={i} className="skeleton" style={{ height: 74 }} />)}
        </div>
      ) : error ? (
        <div role="alert" style={{ border: '1px solid var(--danger)', background: 'var(--danger-bg)',
          borderRadius: 8, padding: 20, color: 'var(--danger)' }}>
          {error}
          <button onClick={load} className="btn btn-ghost" style={{ marginLeft: 14, minHeight: 38 }}>
            Try again
          </button>
        </div>
      ) : !data || data.items.length === 0 ? (
        <div className="card" style={{ padding: 48, textAlign: 'center' }}>
          <p style={{ margin: 0, fontSize: 18, color: 'var(--ink-3)' }}>
            {filtered ? 'No requests match those filters.' : 'No repair requests have come in yet.'}
          </p>
          {filtered && (
            <button onClick={reset} className="btn btn-ghost" style={{ marginTop: 18 }}>
              Clear filters
            </button>
          )}
        </div>
      ) : (
        <>
          <p style={{ fontSize: 14, color: 'var(--muted)', margin: '0 0 12px' }}>
            {data.total} request{data.total === 1 ? '' : 's'} · page {data.page} of {data.pages}
          </p>
          <div className="card" style={{ overflow: 'hidden' }}>
            {data.items.map((r, i) => {
              const c = STATUS_COLORS[r.status];
              return (
                <Link key={r.id} href={`/admin/requests/${r.id}`}
                  style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr) auto', gap: 12,
                    alignItems: 'center', padding: '16px 20px', textDecoration: 'none',
                    color: 'inherit', borderTop: i ? '1px solid var(--line-2)' : 'none' }}>
                  <div style={{ minWidth: 0 }}>
                    <p style={{ margin: 0, fontWeight: 600 }}>
                      {r.name}
                      <span style={{ color: 'var(--muted)', fontWeight: 400 }}> · {r.appliance}</span>
                      {r.photos?.length > 0 && (
                        <span style={{ marginLeft: 8, fontSize: 12, color: 'var(--muted)' }}>
                          📎 {r.photos.length}
                        </span>
                      )}
                    </p>
                    <p style={{ margin: '4px 0 0', fontSize: 14, color: 'var(--muted)',
                      overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {r.reference} · {r.phone} · {formatDateTime(r.createdAt)}
                    </p>
                    {r.preferredDate && (
                      <p style={{ margin: '3px 0 0', fontSize: 13, color: 'var(--muted)' }}>
                        Prefers {formatDate(r.preferredDate)}
                        {r.preferredSlot ? ` · ${r.preferredSlot}` : ''}
                      </p>
                    )}
                  </div>
                  <span className="badge" style={{ color: c.fg, background: c.bg, whiteSpace: 'nowrap' }}>
                    {STATUS_LABELS[r.status]}
                  </span>
                </Link>
              );
            })}
          </div>

          {data.pages > 1 && (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center',
              gap: 10, marginTop: 22 }}>
              <button onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={data.page <= 1}
                className="btn btn-ghost" style={{ minHeight: 42 }}>Previous</button>
              <span style={{ fontSize: 15, color: 'var(--muted)' }}>
                {data.page} / {data.pages}
              </span>
              <button onClick={() => setPage((p) => Math.min(data.pages, p + 1))}
                disabled={data.page >= data.pages} className="btn btn-ghost"
                style={{ minHeight: 42 }}>Next</button>
            </div>
          )}
        </>
      )}
    </>
  );
}

export default function RequestsPage() {
  return (
    <Suspense fallback={<div className="skeleton" style={{ height: 200 }} />}>
      <RequestsList />
    </Suspense>
  );
}
