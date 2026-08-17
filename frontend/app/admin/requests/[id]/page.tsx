'use client';

import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { useCallback, useEffect, useState } from 'react';
import { api, photoUrl } from '../../../../lib/api';
import { ALLOWED_TRANSITIONS, STATUS_COLORS, STATUS_LABELS, formatDate, formatDateTime, todayISO } from '../../../../lib/format';
import type { RequestStatus, ServiceRequest, TimeSlot } from '../../../../lib/types';

export default function RequestDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();

  const [req, setReq] = useState<ServiceRequest | null>(null);
  const [slots, setSlots] = useState<TimeSlot[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState('');
  const [toast, setToast] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(false);

  const [notes, setNotes] = useState('');
  const [schedDate, setSchedDate] = useState('');
  const [schedSlot, setSchedSlot] = useState('');

  const load = useCallback(async () => {
    setLoading(true); setError('');
    try {
      const r = await api.get<ServiceRequest>(`/service-requests/${id}`, { auth: true });
      setReq(r);
      setNotes(r.internalNotes || '');
      setSchedDate(r.scheduledDate || r.preferredDate || '');
      setSchedSlot(r.scheduledSlot || r.preferredSlot || '');
    } catch (e: any) {
      setError(e?.message || 'That request could not be loaded.');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => { load(); }, [load]);
  useEffect(() => { api.get<TimeSlot[]>('/time-slots').then(setSlots).catch(() => setSlots([])); }, []);
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(''), 3000);
    return () => clearTimeout(t);
  }, [toast]);

  const patch = async (body: any, message: string) => {
    setSaving(true); setSaveError('');
    try {
      const updated = await api.patch<ServiceRequest>(`/service-requests/${id}`, body, { auth: true });
      setReq(updated);
      setToast(message);
    } catch (e: any) {
      setSaveError(e?.message || 'That change could not be saved.');
    } finally {
      setSaving(false);
    }
  };

  const remove = async () => {
    setSaving(true);
    try {
      await api.delete(`/service-requests/${id}`, { auth: true });
      router.replace('/admin/requests');
    } catch (e: any) {
      setSaveError(e?.message || 'That request could not be deleted.');
      setSaving(false);
    }
  };

  if (loading) return <div className="skeleton" style={{ height: 320 }} />;

  if (error || !req) {
    return (
      <div className="card" style={{ padding: 40, textAlign: 'center' }}>
        <p style={{ margin: 0, color: 'var(--danger)' }}>{error || 'Request not found.'}</p>
        <Link href="/admin/requests" className="btn btn-ghost"
          style={{ marginTop: 18, textDecoration: 'none' }}>Back to requests</Link>
      </div>
    );
  }

  const c = STATUS_COLORS[req.status];
  const next = ALLOWED_TRANSITIONS[req.status];
  const needsDate = !schedDate;

  const rows: [string, string][] = [
    ['Reference', req.reference],
    ['Received', formatDateTime(req.createdAt)],
    ['Phone', req.phone],
    ['Email', req.email || '—'],
    ['Address', req.address],
    ['Appliance', req.appliance + (req.brand ? ` · ${req.brand}` : '')],
    ['Preferred date', formatDate(req.preferredDate)],
    ['Preferred window', req.preferredSlot || 'No preference'],
  ];

  return (
    <>
      <Link href="/admin/requests" style={{ fontSize: 15 }}>← Back to requests</Link>

      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 14,
        margin: '16px 0 24px' }}>
        <h2 style={{ fontWeight: 700, fontSize: 'clamp(22px,3vw,30px)', margin: 0 }}>{req.name}</h2>
        <span className="badge" style={{ color: c.fg, background: c.bg }}>{STATUS_LABELS[req.status]}</span>
      </div>

      {toast && (
        <div role="status" style={{ border: '1px solid var(--ok)', background: 'var(--ok-bg)',
          color: 'var(--ok)', borderRadius: 6, padding: '12px 16px', marginBottom: 18, fontSize: 15 }}>
          {toast}
        </div>
      )}
      {saveError && (
        <div role="alert" style={{ border: '1px solid var(--danger)', background: 'var(--danger-bg)',
          color: 'var(--danger)', borderRadius: 6, padding: '12px 16px', marginBottom: 18, fontSize: 15 }}>
          {saveError}
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(min(320px,100%),1fr))',
        gap: 20, alignItems: 'start' }}>
        {/* Details */}
        <div className="card" style={{ padding: 22 }}>
          <h3 style={{ fontWeight: 600, fontSize: 17, margin: '0 0 16px' }}>Request details</h3>
          <dl style={{ margin: 0, display: 'grid', gap: 14 }}>
            {rows.map(([k, v]) => (
              <div key={k}>
                <dt style={{ fontSize: 12, fontWeight: 600, letterSpacing: '.1em',
                  textTransform: 'uppercase', color: 'var(--muted)' }}>{k}</dt>
                <dd style={{ margin: '4px 0 0', fontSize: 16, color: 'var(--ink-2)' }}>{v}</dd>
              </div>
            ))}
            <div>
              <dt style={{ fontSize: 12, fontWeight: 600, letterSpacing: '.1em',
                textTransform: 'uppercase', color: 'var(--muted)' }}>Problem</dt>
              <dd style={{ margin: '4px 0 0', fontSize: 16, color: 'var(--ink-2)',
                whiteSpace: 'pre-wrap' }}>{req.problem}</dd>
            </div>
          </dl>

          {req.photos?.length > 0 && (
            <div style={{ marginTop: 20 }}>
              <span style={{ fontSize: 12, fontWeight: 600, letterSpacing: '.1em',
                textTransform: 'uppercase', color: 'var(--muted)' }}>
                Photos ({req.photos.length})
              </span>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(110px,1fr))',
                gap: 10, marginTop: 10 }}>
                {req.photos.map((p) => (
                  <a key={p.id} href={photoUrl(p.url)} target="_blank" rel="noreferrer"
                    style={{ display: 'block', aspectRatio: '4/3', borderRadius: 6,
                      border: '1px solid var(--line)', backgroundImage: `url("${photoUrl(p.url)}")`,
                      backgroundSize: 'cover', backgroundPosition: 'center' }}
                    aria-label={`Open ${p.originalName}`} />
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Actions */}
        <div style={{ display: 'grid', gap: 20 }}>
          <div className="card" style={{ padding: 22 }}>
            <h3 style={{ fontWeight: 600, fontSize: 17, margin: '0 0 6px' }}>Appointment</h3>
            <p style={{ margin: '0 0 16px', fontSize: 14, color: 'var(--muted)' }}>
              {req.scheduledDate
                ? `Scheduled for ${formatDate(req.scheduledDate)}${req.scheduledSlot ? ` · ${req.scheduledSlot}` : ''}`
                : 'Not scheduled yet.'}
            </p>
            <label htmlFor="sd" className="field-label">Date</label>
            <input id="sd" type="date" min={todayISO()} value={schedDate}
              onChange={(e) => setSchedDate(e.target.value)} className="input" />
            <div style={{ marginTop: 14 }}>
              <label htmlFor="ss" className="field-label">Window</label>
              <select id="ss" value={schedSlot} onChange={(e) => setSchedSlot(e.target.value)} className="input">
                <option value="">No preference</option>
                {slots.map((s) => <option key={s.id} value={s.label}>{s.label}</option>)}
              </select>
            </div>
            <button disabled={saving || !schedDate} className="btn btn-primary"
              style={{ marginTop: 16, width: '100%', minHeight: 48 }}
              onClick={() => patch({ scheduledDate: schedDate, scheduledSlot: schedSlot }, 'Appointment saved.')}>
              {saving && <span className="spinner" />} Save appointment
            </button>
          </div>

          <div className="card" style={{ padding: 22 }}>
            <h3 style={{ fontWeight: 600, fontSize: 17, margin: '0 0 6px' }}>Status</h3>
            {next.length === 0 ? (
              <p style={{ margin: 0, fontSize: 15, color: 'var(--muted)' }}>
                This request is {STATUS_LABELS[req.status].toLowerCase()} and can no longer be changed.
              </p>
            ) : (
              <>
                <p style={{ margin: '0 0 14px', fontSize: 14, color: 'var(--muted)' }}>
                  Move this request to:
                </p>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
                  {next.map((s: RequestStatus) => {
                    const blocked = s === 'scheduled' && needsDate;
                    return (
                      <button key={s} disabled={saving || blocked} className="btn btn-ghost"
                        title={blocked ? 'Set an appointment date first.' : undefined}
                        style={{ minHeight: 44 }}
                        onClick={() => patch(
                          s === 'scheduled'
                            ? { status: s, scheduledDate: schedDate, scheduledSlot: schedSlot }
                            : { status: s },
                          `Marked as ${STATUS_LABELS[s].toLowerCase()}.`,
                        )}>
                        {STATUS_LABELS[s]}
                      </button>
                    );
                  })}
                </div>
                {needsDate && next.includes('scheduled') && (
                  <p style={{ margin: '12px 0 0', fontSize: 13, color: 'var(--muted)' }}>
                    Set an appointment date before marking this scheduled.
                  </p>
                )}
              </>
            )}
          </div>

          <div className="card" style={{ padding: 22 }}>
            <h3 style={{ fontWeight: 600, fontSize: 17, margin: '0 0 12px' }}>Internal notes</h3>
            <textarea rows={4} value={notes} onChange={(e) => setNotes(e.target.value)}
              placeholder="Parts needed, access instructions, follow-up…" className="input" />
            <button disabled={saving} className="btn btn-dark"
              style={{ marginTop: 12, width: '100%' }}
              onClick={() => patch({ internalNotes: notes }, 'Notes saved.')}>
              Save notes
            </button>
          </div>

          <div className="card" style={{ padding: 22, borderColor: '#E8C9C4' }}>
            <h3 style={{ fontWeight: 600, fontSize: 17, margin: '0 0 8px' }}>Delete request</h3>
            <p style={{ margin: '0 0 14px', fontSize: 14, color: 'var(--muted)' }}>
              This removes the request and its photos permanently.
            </p>
            {confirmDelete ? (
              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                <button onClick={remove} disabled={saving} className="btn"
                  style={{ background: 'var(--danger)', color: '#fff', padding: '13px 20px' }}>
                  Yes, delete permanently
                </button>
                <button onClick={() => setConfirmDelete(false)} className="btn btn-ghost">Cancel</button>
              </div>
            ) : (
              <button onClick={() => setConfirmDelete(true)} className="btn btn-ghost"
                style={{ borderColor: 'var(--danger)', color: 'var(--danger)' }}>
                Delete request
              </button>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
