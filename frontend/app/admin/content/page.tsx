'use client';

import { useCallback, useEffect, useState } from 'react';
import { api } from '../../../lib/api';
import type { Appliance, Faq, ServiceArea, Settings } from '../../../lib/types';

type Tab = 'settings' | 'appliances' | 'faqs' | 'areas';
const TABS: { key: Tab; label: string }[] = [
  { key: 'settings', label: 'Site details' },
  { key: 'appliances', label: 'Appliances' },
  { key: 'faqs', label: 'FAQs' },
  { key: 'areas', label: 'Service areas' },
];

const SETTING_FIELDS: { key: string; label: string; multiline?: boolean }[] = [
  { key: 'businessName', label: 'Business name' },
  { key: 'tagline', label: 'Hero headline' },
  { key: 'heroSubtitle', label: 'Hero subtitle', multiline: true },
  { key: 'owner', label: 'Owner' },
  { key: 'phone', label: 'Phone' },
  { key: 'email', label: 'Email' },
  { key: 'businessHours', label: 'Business hours' },
  { key: 'city', label: 'City' },
  { key: 'state', label: 'State' },
  { key: 'addressLine', label: 'Address line' },
  { key: 'aboutStoryOne', label: 'About — paragraph one', multiline: true },
  { key: 'aboutStoryTwo', label: 'About — paragraph two', multiline: true },
  { key: 'technicianNote', label: 'Technicians note', multiline: true },
  { key: 'maxPhotos', label: 'Max photos per request' },
];

export default function ContentPage() {
  const [tab, setTab] = useState<Tab>('settings');
  const [settings, setSettings] = useState<Settings>({});
  const [appliances, setAppliances] = useState<Appliance[]>([]);
  const [faqs, setFaqs] = useState<Faq[]>([]);
  const [areas, setAreas] = useState<ServiceArea[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const [s, a, f, ar] = await Promise.all([
        api.get<Settings>('/settings'),
        api.get<Appliance[]>('/appliances?all=true'),
        api.get<Faq[]>('/faqs?all=true'),
        api.get<ServiceArea[]>('/service-areas'),
      ]);
      setSettings(s); setAppliances(a); setFaqs(f); setAreas(ar);
    } catch (e: any) {
      setErr(e?.message || 'Content could not be loaded.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);
  useEffect(() => {
    if (!msg) return;
    const t = setTimeout(() => setMsg(''), 2500);
    return () => clearTimeout(t);
  }, [msg]);

  const run = async (fn: () => Promise<any>, ok: string) => {
    setBusy(true); setErr('');
    try { await fn(); setMsg(ok); await load(); }
    catch (e: any) { setErr(e?.message || 'That change could not be saved.'); }
    finally { setBusy(false); }
  };

  if (loading) return <div className="skeleton" style={{ height: 300 }} />;

  return (
    <>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 20 }}>
        {TABS.map((t) => (
          <button key={t.key} onClick={() => setTab(t.key)} aria-pressed={tab === t.key}
            style={{ padding: '9px 16px', borderRadius: 999, fontSize: 14, fontWeight: 500,
              minHeight: 40, cursor: 'pointer',
              background: tab === t.key ? 'var(--rust)' : 'var(--bg)',
              color: tab === t.key ? '#fff' : 'var(--ink-2)',
              border: `1px solid ${tab === t.key ? 'var(--rust)' : 'var(--line-3)'}` }}>
            {t.label}
          </button>
        ))}
      </div>

      {msg && (
        <div role="status" style={{ border: '1px solid var(--ok)', background: 'var(--ok-bg)',
          color: 'var(--ok)', borderRadius: 6, padding: '12px 16px', marginBottom: 16 }}>{msg}</div>
      )}
      {err && (
        <div role="alert" style={{ border: '1px solid var(--danger)', background: 'var(--danger-bg)',
          color: 'var(--danger)', borderRadius: 6, padding: '12px 16px', marginBottom: 16 }}>{err}</div>
      )}

      {tab === 'settings' && (
        <SettingsPanel settings={settings} busy={busy}
          onSave={(patch) => run(() => api.patch('/settings', patch, { auth: true }), 'Site details saved.')} />
      )}
      {tab === 'appliances' && (
        <AppliancePanel items={appliances} busy={busy}
          onSave={(id, body) => run(() => api.patch(`/appliances/${id}`, body, { auth: true }), 'Appliance updated.')}
          onCreate={(body) => run(() => api.post('/appliances', body, { auth: true }), 'Appliance added.')}
          onDelete={(id) => run(() => api.delete(`/appliances/${id}`, { auth: true }), 'Appliance deleted.')} />
      )}
      {tab === 'faqs' && (
        <FaqPanel items={faqs} busy={busy}
          onSave={(id, body) => run(() => api.patch(`/faqs/${id}`, body, { auth: true }), 'Question updated.')}
          onCreate={(body) => run(() => api.post('/faqs', body, { auth: true }), 'Question added.')}
          onDelete={(id) => run(() => api.delete(`/faqs/${id}`, { auth: true }), 'Question deleted.')} />
      )}
      {tab === 'areas' && (
        <AreaPanel items={areas} busy={busy}
          onSave={(id, body) => run(() => api.patch(`/service-areas/${id}`, body, { auth: true }), 'Area updated.')}
          onCreate={(body) => run(() => api.post('/service-areas', body, { auth: true }), 'Area added.')}
          onDelete={(id) => run(() => api.delete(`/service-areas/${id}`, { auth: true }), 'Area deleted.')} />
      )}
    </>
  );
}

function SettingsPanel({ settings, busy, onSave }: any) {
  const [draft, setDraft] = useState<Settings>(settings);
  useEffect(() => setDraft(settings), [settings]);

  return (
    <div className="card" style={{ padding: 24 }}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(min(260px,100%),1fr))',
        gap: 16 }}>
        {SETTING_FIELDS.map((f) => (
          <div key={f.key} style={{ gridColumn: f.multiline ? '1 / -1' : undefined }}>
            <label htmlFor={f.key} className="field-label">{f.label}</label>
            {f.multiline ? (
              <textarea id={f.key} rows={3} value={draft[f.key] || ''} className="input"
                onChange={(e) => setDraft({ ...draft, [f.key]: e.target.value })} />
            ) : (
              <input id={f.key} type="text" value={draft[f.key] || ''} className="input"
                onChange={(e) => setDraft({ ...draft, [f.key]: e.target.value })} />
            )}
          </div>
        ))}
      </div>
      <button disabled={busy} onClick={() => onSave(draft)} className="btn btn-primary"
        style={{ marginTop: 20 }}>
        {busy && <span className="spinner" />} Save site details
      </button>
    </div>
  );
}

/** Shared row shell with edit / delete affordances. */
function EditableRow({ children, onDelete, busy }: any) {
  const [confirm, setConfirm] = useState(false);
  return (
    <div className="card" style={{ padding: 20, marginBottom: 12 }}>
      {children}
      <div style={{ marginTop: 14 }}>
        {confirm ? (
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <button disabled={busy} onClick={onDelete} className="btn"
              style={{ background: 'var(--danger)', color: '#fff', minHeight: 40,
                padding: '9px 16px', fontSize: 14 }}>Confirm delete</button>
            <button onClick={() => setConfirm(false)} className="btn btn-ghost"
              style={{ minHeight: 40, padding: '9px 16px', fontSize: 14 }}>Cancel</button>
          </div>
        ) : (
          <button onClick={() => setConfirm(true)} className="btn btn-ghost"
            style={{ minHeight: 40, padding: '9px 16px', fontSize: 14,
              borderColor: 'var(--danger)', color: 'var(--danger)' }}>Delete</button>
        )}
      </div>
    </div>
  );
}

function AppliancePanel({ items, busy, onSave, onCreate, onDelete }: any) {
  const [add, setAdd] = useState({ name: '', description: '', shortDescription: '' });
  return (
    <>
      {items.map((a: Appliance) => (
        <EditableRow key={a.id} busy={busy} onDelete={() => onDelete(a.id)}>
          <ApplianceFields item={a} busy={busy} onSave={onSave} />
        </EditableRow>
      ))}
      <div className="card" style={{ padding: 20, borderStyle: 'dashed' }}>
        <h3 style={{ fontWeight: 600, fontSize: 16, margin: '0 0 14px' }}>Add an appliance</h3>
        <input placeholder="Name" value={add.name} className="input"
          onChange={(e) => setAdd({ ...add, name: e.target.value })} />
        <textarea placeholder="Full description" rows={2} value={add.description} className="input"
          style={{ marginTop: 10 }} onChange={(e) => setAdd({ ...add, description: e.target.value })} />
        <textarea placeholder="Short description (used on cards)" rows={2}
          value={add.shortDescription} className="input" style={{ marginTop: 10 }}
          onChange={(e) => setAdd({ ...add, shortDescription: e.target.value })} />
        <button disabled={busy || !add.name.trim()} className="btn btn-primary" style={{ marginTop: 12 }}
          onClick={() => { onCreate({ ...add, sortOrder: items.length + 1 }); setAdd({ name: '', description: '', shortDescription: '' }); }}>
          Add appliance
        </button>
      </div>
    </>
  );
}

function ApplianceFields({ item, busy, onSave }: any) {
  const [d, setD] = useState(item);
  useEffect(() => setD(item), [item]);
  return (
    <>
      <input value={d.name} className="input"
        onChange={(e) => setD({ ...d, name: e.target.value })} />
      <textarea rows={2} value={d.description || ''} className="input" style={{ marginTop: 10 }}
        onChange={(e) => setD({ ...d, description: e.target.value })} />
      <textarea rows={2} value={d.shortDescription || ''} className="input" style={{ marginTop: 10 }}
        onChange={(e) => setD({ ...d, shortDescription: e.target.value })} />
      <div style={{ display: 'flex', gap: 16, alignItems: 'center', marginTop: 12, flexWrap: 'wrap' }}>
        <label style={{ fontSize: 14, display: 'flex', gap: 8, alignItems: 'center' }}>
          <input type="checkbox" checked={d.isActive}
            onChange={(e) => setD({ ...d, isActive: e.target.checked })} /> Active
        </label>
        <label style={{ fontSize: 14, display: 'flex', gap: 8, alignItems: 'center' }}>
          <input type="checkbox" checked={d.isFeatured}
            onChange={(e) => setD({ ...d, isFeatured: e.target.checked })} /> Featured
        </label>
        <label style={{ fontSize: 14, display: 'flex', gap: 8, alignItems: 'center' }}>
          Order
          <input type="number" value={d.sortOrder} className="input"
            style={{ width: 80, minHeight: 40, padding: '8px 10px' }}
            onChange={(e) => setD({ ...d, sortOrder: Number(e.target.value) })} />
        </label>
        <button disabled={busy} onClick={() => onSave(item.id, d)} className="btn btn-dark"
          style={{ minHeight: 40, padding: '9px 18px', fontSize: 14 }}>Save</button>
      </div>
    </>
  );
}

function FaqPanel({ items, busy, onSave, onCreate, onDelete }: any) {
  const [add, setAdd] = useState({ question: '', answer: '' });
  return (
    <>
      {items.map((f: Faq) => (
        <EditableRow key={f.id} busy={busy} onDelete={() => onDelete(f.id)}>
          <FaqFields item={f} busy={busy} onSave={onSave} />
        </EditableRow>
      ))}
      <div className="card" style={{ padding: 20, borderStyle: 'dashed' }}>
        <h3 style={{ fontWeight: 600, fontSize: 16, margin: '0 0 14px' }}>Add a question</h3>
        <input placeholder="Question" value={add.question} className="input"
          onChange={(e) => setAdd({ ...add, question: e.target.value })} />
        <textarea placeholder="Answer" rows={3} value={add.answer} className="input"
          style={{ marginTop: 10 }} onChange={(e) => setAdd({ ...add, answer: e.target.value })} />
        <button disabled={busy || !add.question.trim() || !add.answer.trim()}
          className="btn btn-primary" style={{ marginTop: 12 }}
          onClick={() => { onCreate({ ...add, sortOrder: items.length + 1 }); setAdd({ question: '', answer: '' }); }}>
          Add question
        </button>
      </div>
    </>
  );
}

function FaqFields({ item, busy, onSave }: any) {
  const [d, setD] = useState(item);
  useEffect(() => setD(item), [item]);
  return (
    <>
      <input value={d.question} className="input"
        onChange={(e) => setD({ ...d, question: e.target.value })} />
      <textarea rows={3} value={d.answer} className="input" style={{ marginTop: 10 }}
        onChange={(e) => setD({ ...d, answer: e.target.value })} />
      <div style={{ display: 'flex', gap: 16, alignItems: 'center', marginTop: 12, flexWrap: 'wrap' }}>
        <label style={{ fontSize: 14, display: 'flex', gap: 8, alignItems: 'center' }}>
          <input type="checkbox" checked={d.isActive}
            onChange={(e) => setD({ ...d, isActive: e.target.checked })} /> Published
        </label>
        <label style={{ fontSize: 14, display: 'flex', gap: 8, alignItems: 'center' }}>
          Order
          <input type="number" value={d.sortOrder} className="input"
            style={{ width: 80, minHeight: 40, padding: '8px 10px' }}
            onChange={(e) => setD({ ...d, sortOrder: Number(e.target.value) })} />
        </label>
        <button disabled={busy} onClick={() => onSave(item.id, d)} className="btn btn-dark"
          style={{ minHeight: 40, padding: '9px 18px', fontSize: 14 }}>Save</button>
      </div>
    </>
  );
}

function AreaPanel({ items, busy, onSave, onCreate, onDelete }: any) {
  const [add, setAdd] = useState({ name: '', description: '', zipPrefixes: '', status: 'pending' });
  return (
    <>
      {items.map((a: ServiceArea) => (
        <EditableRow key={a.id} busy={busy} onDelete={() => onDelete(a.id)}>
          <AreaFields item={a} busy={busy} onSave={onSave} />
        </EditableRow>
      ))}
      <div className="card" style={{ padding: 20, borderStyle: 'dashed' }}>
        <h3 style={{ fontWeight: 600, fontSize: 16, margin: '0 0 14px' }}>Add a service area</h3>
        <input placeholder="Name, e.g. Tempe, AZ" value={add.name} className="input"
          onChange={(e) => setAdd({ ...add, name: e.target.value })} />
        <input placeholder="ZIP prefixes, comma separated (e.g. 852,853)" value={add.zipPrefixes}
          className="input" style={{ marginTop: 10 }}
          onChange={(e) => setAdd({ ...add, zipPrefixes: e.target.value })} />
        <input placeholder="Description" value={add.description} className="input"
          style={{ marginTop: 10 }} onChange={(e) => setAdd({ ...add, description: e.target.value })} />
        <select value={add.status} className="input" style={{ marginTop: 10 }}
          onChange={(e) => setAdd({ ...add, status: e.target.value })}>
          <option value="pending">Pending</option>
          <option value="confirmed">Confirmed</option>
        </select>
        <button disabled={busy || !add.name.trim()} className="btn btn-primary" style={{ marginTop: 12 }}
          onClick={() => { onCreate({ ...add, sortOrder: items.length + 1 }); setAdd({ name: '', description: '', zipPrefixes: '', status: 'pending' }); }}>
          Add service area
        </button>
      </div>
    </>
  );
}

function AreaFields({ item, busy, onSave }: any) {
  const [d, setD] = useState(item);
  useEffect(() => setD(item), [item]);
  return (
    <>
      <input value={d.name} className="input" onChange={(e) => setD({ ...d, name: e.target.value })} />
      <input value={d.zipPrefixes || ''} placeholder="ZIP prefixes" className="input"
        style={{ marginTop: 10 }} onChange={(e) => setD({ ...d, zipPrefixes: e.target.value })} />
      <input value={d.description || ''} placeholder="Description" className="input"
        style={{ marginTop: 10 }} onChange={(e) => setD({ ...d, description: e.target.value })} />
      <div style={{ display: 'flex', gap: 12, alignItems: 'center', marginTop: 12, flexWrap: 'wrap' }}>
        <select value={d.status} className="input"
          style={{ width: 160, minHeight: 40, padding: '8px 10px' }}
          onChange={(e) => setD({ ...d, status: e.target.value })}>
          <option value="pending">Pending</option>
          <option value="confirmed">Confirmed</option>
        </select>
        <label style={{ fontSize: 14, display: 'flex', gap: 8, alignItems: 'center' }}>
          <input type="checkbox" checked={d.isPrimary}
            onChange={(e) => setD({ ...d, isPrimary: e.target.checked })} /> Primary
        </label>
        <button disabled={busy} onClick={() => onSave(item.id, d)} className="btn btn-dark"
          style={{ minHeight: 40, padding: '9px 18px', fontSize: 14 }}>Save</button>
      </div>
    </>
  );
}
