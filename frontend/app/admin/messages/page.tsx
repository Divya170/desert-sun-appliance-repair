'use client';

import { Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { api } from '../../../lib/api';
import { formatDateTime } from '../../../lib/format';
import type { ContactMessage, MessageStatus, Paginated } from '../../../lib/types';

const STATUSES: (MessageStatus | 'all')[] = ['all', 'unread', 'read', 'replied', 'archived'];
const LABELS: Record<MessageStatus, string> = {
  unread: 'Unread', read: 'Read', replied: 'Replied', archived: 'Archived',
};
const COLORS: Record<MessageStatus, { fg: string; bg: string }> = {
  unread: { fg: '#A84314', bg: '#F6E7DC' },
  read: { fg: '#1F5B8B', bg: '#E1EDF7' },
  replied: { fg: '#1F6B45', bg: '#E4F1E8' },
  archived: { fg: '#6B6259', bg: '#EDE4D8' },
};

function MessagesList() {
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('all');
  const [page, setPage] = useState(1);
  const [data, setData] = useState<Paginated<ContactMessage> | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [busyId, setBusyId] = useState<number | null>(null);
  const [confirmId, setConfirmId] = useState<number | null>(null);
  const debounce = useRef<ReturnType<typeof setTimeout>>();

  const load = useCallback(async () => {
    setLoading(true); setError('');
    try {
      const qs = new URLSearchParams({
        page: String(page), limit: '10',
        ...(search.trim() ? { search: search.trim() } : {}),
        ...(status !== 'all' ? { status } : {}),
      });
      setData(await api.get<Paginated<ContactMessage>>(`/contact-messages?${qs}`, { auth: true }));
    } catch (e: any) {
      setError(e?.message || 'Messages could not be loaded.');
    } finally {
      setLoading(false);
    }
  }, [page, search, status]);

  useEffect(() => {
    clearTimeout(debounce.current);
    debounce.current = setTimeout(load, search ? 350 : 0);
    return () => clearTimeout(debounce.current);
  }, [load, search]);

  useEffect(() => { setPage(1); }, [search, status]);

  const setMessageStatus = async (id: number, next: MessageStatus) => {
    setBusyId(id);
    try {
      await api.patch(`/contact-messages/${id}`, { status: next }, { auth: true });
      await load();
    } catch (e: any) {
      setError(e?.message || 'That change could not be saved.');
    } finally {
      setBusyId(null);
    }
  };

  const remove = async (id: number) => {
    setBusyId(id);
    try {
      await api.delete(`/contact-messages/${id}`, { auth: true });
      setConfirmId(null);
      await load();
    } catch (e: any) {
      setError(e?.message || 'That message could not be deleted.');
    } finally {
      setBusyId(null);
    }
  };

  const filtered = !!search || status !== 'all';

  return (
    <>
      <div className="card" style={{ padding: 18, marginBottom: 20, display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit,minmax(min(220px,100%),1fr))', gap: 14 }}>
        <div>
          <label htmlFor="mq" className="field-label">Search</label>
          <input id="mq" type="search" value={search} onChange={(e) => setSearch(e.target.value)}
            placeholder="Name, contact, message…" className="input" />
        </div>
        <div>
          <label htmlFor="ms" className="field-label">Status</label>
          <select id="ms" value={status} onChange={(e) => setStatus(e.target.value)} className="input">
            {STATUSES.map((s) => (
              <option key={s} value={s}>{s === 'all' ? 'All statuses' : LABELS[s as MessageStatus]}</option>
            ))}
          </select>
        </div>
      </div>

      {error && (
        <div role="alert" style={{ border: '1px solid var(--danger)', background: 'var(--danger-bg)',
          borderRadius: 8, padding: 16, marginBottom: 16, color: 'var(--danger)' }}>{error}</div>
      )}

      {loading ? (
        <div style={{ display: 'grid', gap: 10 }}>
          {[0, 1, 2].map((i) => <div key={i} className="skeleton" style={{ height: 110 }} />)}
        </div>
      ) : !data || data.items.length === 0 ? (
        <div className="card" style={{ padding: 48, textAlign: 'center' }}>
          <p style={{ margin: 0, fontSize: 18, color: 'var(--ink-3)' }}>
            {filtered ? 'No messages match those filters.' : 'No messages have been received yet.'}
          </p>
        </div>
      ) : (
        <>
          <p style={{ fontSize: 14, color: 'var(--muted)', margin: '0 0 12px' }}>
            {data.total} message{data.total === 1 ? '' : 's'} · page {data.page} of {data.pages}
          </p>
          <div style={{ display: 'grid', gap: 12 }}>
            {data.items.map((m) => {
              const c = COLORS[m.status];
              const busy = busyId === m.id;
              return (
                <article key={m.id} className="card" style={{ padding: 20, opacity: busy ? .6 : 1 }}>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10,
                    justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                      <p style={{ margin: 0, fontWeight: 600 }}>{m.name}</p>
                      <p style={{ margin: '3px 0 0', fontSize: 14, color: 'var(--muted)' }}>
                        {m.contact} · {formatDateTime(m.createdAt)}
                      </p>
                    </div>
                    <span className="badge" style={{ color: c.fg, background: c.bg }}>
                      {LABELS[m.status]}
                    </span>
                  </div>

                  <p style={{ margin: '14px 0 0', color: 'var(--ink-2)', whiteSpace: 'pre-wrap' }}>
                    {m.message}
                  </p>

                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 16 }}>
                    {(['read', 'replied', 'archived'] as MessageStatus[])
                      .filter((s) => s !== m.status)
                      .map((s) => (
                        <button key={s} disabled={busy} onClick={() => setMessageStatus(m.id, s)}
                          className="btn btn-ghost"
                          style={{ minHeight: 40, padding: '9px 16px', fontSize: 14 }}>
                          Mark {LABELS[s].toLowerCase()}
                        </button>
                      ))}
                    {confirmId === m.id ? (
                      <>
                        <button disabled={busy} onClick={() => remove(m.id)} className="btn"
                          style={{ background: 'var(--danger)', color: '#fff', minHeight: 40,
                            padding: '9px 16px', fontSize: 14 }}>
                          Confirm delete
                        </button>
                        <button onClick={() => setConfirmId(null)} className="btn btn-ghost"
                          style={{ minHeight: 40, padding: '9px 16px', fontSize: 14 }}>Cancel</button>
                      </>
                    ) : (
                      <button onClick={() => setConfirmId(m.id)} className="btn btn-ghost"
                        style={{ minHeight: 40, padding: '9px 16px', fontSize: 14,
                          borderColor: 'var(--danger)', color: 'var(--danger)' }}>
                        Delete
                      </button>
                    )}
                  </div>
                </article>
              );
            })}
          </div>

          {data.pages > 1 && (
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center',
              gap: 10, marginTop: 22 }}>
              <button onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={data.page <= 1}
                className="btn btn-ghost" style={{ minHeight: 42 }}>Previous</button>
              <span style={{ fontSize: 15, color: 'var(--muted)' }}>{data.page} / {data.pages}</span>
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

export default function MessagesPage() {
  return (
    <Suspense fallback={<div className="skeleton" style={{ height: 200 }} />}>
      <MessagesList />
    </Suspense>
  );
}
