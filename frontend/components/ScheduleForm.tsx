'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { api, photoUrl } from '../lib/api';
import { todayISO } from '../lib/format';
import { ApiError, type Appliance, type ServiceRequest, type TimeSlot } from '../lib/types';

interface Props { appliances: Appliance[]; slots: TimeSlot[]; maxPhotos: number; }
type Values = {
  name: string; phone: string; email: string; address: string;
  appliance: string; brand: string; problem: string;
  preferredDate: string; preferredSlot: string;
};
type Uploaded = { id: number; url: string; name: string; sizeKb: number };

const EMPTY: Values = {
  name: '', phone: '', email: '', address: '',
  appliance: '', brand: '', problem: '', preferredDate: '', preferredSlot: '',
};

/** Client-side mirror of the server rules, so errors appear instantly. */
function validate(v: Values): Record<string, string> {
  const e: Record<string, string> = {};
  if (!v.name.trim()) e.name = 'Enter the name we should ask for.';
  if (!v.phone.trim()) e.phone = 'Enter a phone number so we can confirm.';
  else if (v.phone.replace(/\D/g, '').length < 10) e.phone = 'That phone number looks too short.';
  if (v.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.email.trim()))
    e.email = 'Check the email address format.';
  if (!v.address.trim()) e.address = 'We need the service address.';
  if (!v.appliance) e.appliance = 'Choose the appliance that needs repair.';
  if (!v.problem.trim()) e.problem = 'Describe what the appliance is doing.';
  else if (v.problem.trim().length < 12) e.problem = 'A little more detail helps — what happens and when?';
  if (v.preferredDate && v.preferredDate < todayISO())
    e.preferredDate = 'Choose a date that is not in the past.';
  return e;
}

export default function ScheduleForm({ appliances, slots, maxPhotos }: Props) {
  const params = useSearchParams();
  const [values, setValues] = useState<Values>(EMPTY);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [attempted, setAttempted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [result, setResult] = useState<ServiceRequest | null>(null);
  const [files, setFiles] = useState<Uploaded[]>([]);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState('');
  const fileInput = useRef<HTMLInputElement>(null);

  // Preselect the appliance when arriving from a service card.
  useEffect(() => {
    const pre = params.get('appliance');
    if (pre) setValues((v) => (v.appliance ? v : { ...v, appliance: pre }));
  }, [params]);

  const types = [...appliances.map((a) => a.name), 'Other'];

  const setField = (key: keyof Values, val: string) => {
    setValues((prev) => {
      const next = { ...prev, [key]: val };
      if (touched[key] || attempted) setErrors(validate(next));
      return next;
    });
  };

  const onBlur = (key: keyof Values) => {
    setTouched((t) => ({ ...t, [key]: true }));
    setErrors(validate(values));
  };

  const onPick = async (list: FileList | null) => {
    setUploadError('');
    if (!list?.length) return;
    const images = Array.from(list).filter((f) => f.type.startsWith('image/'));
    if (!images.length) { setUploadError('Only image files can be attached.'); return; }

    const room = maxPhotos - files.length;
    if (room <= 0) { setUploadError(`You can attach up to ${maxPhotos} photos.`); return; }

    const batch = images.slice(0, room);
    const fd = new FormData();
    batch.forEach((f) => fd.append('files', f));

    setUploading(true);
    try {
      const uploaded = await api.post<Uploaded[]>('/uploads', fd);
      setFiles((prev) => [...prev, ...uploaded]);
      if (images.length > room) setUploadError(`Only ${room} more photo${room === 1 ? '' : 's'} could be added.`);
    } catch (err) {
      setUploadError(err instanceof ApiError ? err.message : 'Those photos could not be uploaded.');
    } finally {
      setUploading(false);
      if (fileInput.current) fileInput.current.value = '';
    }
  };

  const removeFile = async (id: number) => {
    setFiles((prev) => prev.filter((f) => f.id !== id));
    try { await api.delete(`/uploads/${id}`); } catch { /* already detached; ignore */ }
  };

  const onSubmit = async (ev: React.FormEvent) => {
    ev.preventDefault();
    setSubmitError('');
    const found = validate(values);
    setErrors(found);
    setAttempted(true);

    if (Object.keys(found).length) {
      const el = document.querySelector('[data-err="1"]');
      if (el) window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 120, behavior: 'smooth' });
      return;
    }

    setSubmitting(true);
    try {
      const created = await api.post<ServiceRequest>('/service-requests', {
        ...values,
        email: values.email.trim() || undefined,
        brand: values.brand.trim() || undefined,
        preferredDate: values.preferredDate || undefined,
        preferredSlot: values.preferredSlot || undefined,
        photoIds: files.map((f) => f.id),
      });
      setResult(created);
      window.scrollTo({ top: 0, behavior: 'auto' });
    } catch (err) {
      if (err instanceof ApiError && err.errors) {
        setErrors(err.errors);
        const el = document.querySelector('[data-err="1"]');
        if (el) window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 120, behavior: 'smooth' });
      } else {
        setSubmitError(err instanceof ApiError ? err.message : 'Your request could not be sent. Please try again.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const reset = () => {
    setValues(EMPTY); setErrors({}); setTouched({}); setAttempted(false);
    setFiles([]); setResult(null); setSubmitError(''); setUploadError('');
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const Err = ({ name }: { name: string }) =>
    errors[name] ? (
      <p id={`e-${name}`} data-err="1" role="alert" className="error-msg">
        <span aria-hidden="true" className="error-icon">!</span>{errors[name]}
      </p>
    ) : null;

  // ---------- Success state ----------
  if (result) {
    return (
      <section style={{ padding: 'clamp(44px,6vw,84px) 0 clamp(56px,7vw,96px)' }}>
        <div className="wrap" style={{ maxWidth: 720 }}>
          <span style={{ display: 'grid', placeItems: 'center', width: 56, height: 56, borderRadius: '50%',
            background: 'var(--ok-bg)', color: 'var(--ok)', fontSize: 26, fontWeight: 700,
            animation: 'dsPop .35s ease' }} aria-hidden="true">✓</span>
          <h1 style={{ fontWeight: 700, fontSize: 'clamp(30px,4.4vw,48px)', lineHeight: 1.05,
            letterSpacing: '-.028em', margin: '24px 0 0' }}>Request received</h1>
          <p style={{ fontSize: 18, color: 'var(--ink-3)', margin: '14px 0 0' }}>
            Thanks {result.name.split(' ')[0]} — your reference is{' '}
            <strong style={{ fontFamily: 'ui-monospace, Menlo, monospace', color: 'var(--ink)' }}>
              {result.reference}
            </strong>. Keep it handy if you need to check on the request.
          </p>

          <div className="card" style={{ padding: 24, marginTop: 28 }}>
            <h2 style={{ fontWeight: 600, fontSize: 17, margin: '0 0 10px' }}>What happens next</h2>
            <ol style={{ margin: 0, paddingLeft: 20, color: 'var(--ink-3)' }}>
              <li style={{ marginBottom: 6 }}>We review the details you sent, usually the same business day.</li>
              <li style={{ marginBottom: 6 }}>We contact you on {result.phone} to confirm the appointment.</li>
              <li>We assess the appliance in your home and explain what we find before any work goes ahead.</li>
            </ol>
          </div>

          <div className="card" style={{ padding: 24, marginTop: 16, background: 'var(--bg-alt)' }}>
            <h2 style={{ fontWeight: 600, fontSize: 15, margin: '0 0 12px' }}>Your request</h2>
            <dl style={{ margin: 0, display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(180px,1fr))', gap: 14 }}>
              {[
                ['Appliance', result.appliance + (result.brand ? ` · ${result.brand}` : '')],
                ['Address', result.address],
                ['Preferred date', result.preferredDate || 'No preference'],
                ['Preferred window', result.preferredSlot || 'No preference'],
                ['Photos attached', String(result.photos?.length || 0)],
              ].map(([k, v]) => (
                <div key={k}>
                  <dt style={{ fontSize: 12, fontWeight: 600, letterSpacing: '.1em',
                    textTransform: 'uppercase', color: 'var(--muted)' }}>{k}</dt>
                  <dd style={{ margin: '4px 0 0', fontSize: 16, color: 'var(--ink-2)' }}>{v}</dd>
                </div>
              ))}
            </dl>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, marginTop: 32 }}>
            <Link href="/" className="btn btn-primary"
              style={{ padding: '15px 26px', fontSize: 16, minHeight: 50, textDecoration: 'none' }}>
              Back to home
            </Link>
            <button onClick={reset} className="btn btn-ghost" style={{ padding: '15px 24px', fontSize: 16, minHeight: 50 }}>
              Send another request
            </button>
          </div>
        </div>
      </section>
    );
  }

  // ---------- Form state ----------
  return (
    <section style={{ padding: 'clamp(36px,5vw,64px) 0 clamp(56px,7vw,96px)' }}>
      <div className="wrap" style={{ maxWidth: 860 }}>
        <span className="eyebrow">Schedule</span>
        <h1 style={{ fontWeight: 700, fontSize: 'clamp(36px,5.2vw,62px)', lineHeight: 1,
          letterSpacing: '-.03em', margin: '14px 0 0' }}>Schedule a repair</h1>
        <p style={{ margin: '18px 0 0', fontSize: 19, color: '#4A423A', maxWidth: '52ch' }}>
          Tell us what the appliance is doing and where it is. We review every request and confirm
          the appointment with you directly.
        </p>

        <form onSubmit={onSubmit} noValidate style={{ marginTop: 40 }}>
          {/* Contact details */}
          <fieldset style={{ border: 'none', padding: 0, margin: '0 0 36px' }}>
            <legend style={{ fontFamily: 'var(--font-display)', fontWeight: 600, fontSize: 20,
              padding: 0, marginBottom: 18 }}>Your details</legend>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(min(260px,100%),1fr))', gap: 18 }}>
              <div>
                <label htmlFor="fname" className="field-label">Full name <span className="req">*</span></label>
                <input id="fname" name="name" type="text" autoComplete="name" value={values.name}
                  onChange={(e) => setField('name', e.target.value)} onBlur={() => onBlur('name')}
                  aria-invalid={!!errors.name} aria-describedby={errors.name ? 'e-name' : undefined}
                  className={`input${errors.name ? ' has-error' : ''}`} />
                <Err name="name" />
              </div>
              <div>
                <label htmlFor="fphone" className="field-label">Phone <span className="req">*</span></label>
                <input id="fphone" name="phone" type="tel" autoComplete="tel" value={values.phone}
                  onChange={(e) => setField('phone', e.target.value)} onBlur={() => onBlur('phone')}
                  aria-invalid={!!errors.phone} aria-describedby="h-phone"
                  className={`input${errors.phone ? ' has-error' : ''}`} />
                <p id="h-phone" className="hint">We use this to confirm the appointment.</p>
                <Err name="phone" />
              </div>
              <div>
                <label htmlFor="femail" className="field-label">
                  Email <span className="field-optional">(optional)</span>
                </label>
                <input id="femail" name="email" type="email" autoComplete="email" value={values.email}
                  onChange={(e) => setField('email', e.target.value)} onBlur={() => onBlur('email')}
                  aria-invalid={!!errors.email}
                  className={`input${errors.email ? ' has-error' : ''}`} />
                <Err name="email" />
              </div>
              <div>
                <label htmlFor="faddr" className="field-label">Service address <span className="req">*</span></label>
                <input id="faddr" name="address" type="text" autoComplete="street-address" value={values.address}
                  onChange={(e) => setField('address', e.target.value)} onBlur={() => onBlur('address')}
                  aria-invalid={!!errors.address} aria-describedby="h-addr"
                  className={`input${errors.address ? ' has-error' : ''}`} />
                <p id="h-addr" className="hint">Where the appliance is located.</p>
                <Err name="address" />
              </div>
            </div>
          </fieldset>

          {/* Appliance */}
          <fieldset style={{ border: 'none', padding: 0, margin: '0 0 36px' }}>
            <legend id="lbl-type" style={{ fontFamily: 'var(--font-display)', fontWeight: 600,
              fontSize: 20, padding: 0, marginBottom: 18 }}>
              Which appliance? <span className="req">*</span>
            </legend>
            <div role="group" aria-labelledby="lbl-type"
              style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(min(150px,100%),1fr))', gap: 10 }}>
              {types.map((t) => {
                const sel = values.appliance === t;
                return (
                  <button key={t} type="button" aria-pressed={sel}
                    onClick={() => { setField('appliance', t); setTouched((x) => ({ ...x, appliance: true })); }}
                    style={{ background: sel ? 'var(--rust-tint)' : 'var(--bg)',
                      border: `1.5px solid ${sel ? 'var(--rust)' : 'var(--line-3)'}`,
                      color: 'var(--ink)', padding: '14px 16px', borderRadius: 5, fontSize: 15,
                      fontWeight: sel ? 600 : 500, cursor: 'pointer', minHeight: 52,
                      textAlign: 'left', transition: 'all .16s ease' }}>
                    {t}
                  </button>
                );
              })}
            </div>
            <Err name="appliance" />

            <div style={{ marginTop: 18, maxWidth: 380 }}>
              <label htmlFor="fbrand" className="field-label">
                Brand <span className="field-optional">(optional)</span>
              </label>
              <input id="fbrand" name="brand" type="text" value={values.brand}
                onChange={(e) => setField('brand', e.target.value)}
                aria-describedby="h-brand" className="input" />
              <p id="h-brand" className="hint">For example Whirlpool, LG, Samsung.</p>
            </div>
          </fieldset>

          {/* Problem */}
          <fieldset style={{ border: 'none', padding: 0, margin: '0 0 36px' }}>
            <legend style={{ fontFamily: 'var(--font-display)', fontWeight: 600, fontSize: 20,
              padding: 0, marginBottom: 18 }}>The problem</legend>
            <label htmlFor="fproblem" className="field-label">
              What&apos;s it doing? <span className="req">*</span>
            </label>
            <textarea id="fproblem" name="problem" rows={5} value={values.problem}
              onChange={(e) => setField('problem', e.target.value)} onBlur={() => onBlur('problem')}
              placeholder="e.g. The freezer is fine but the fridge side isn't cold. Started three days ago and there's a clicking sound every few minutes."
              aria-invalid={!!errors.problem} aria-describedby="h-problem"
              className={`input${errors.problem ? ' has-error' : ''}`} />
            <p id="h-problem" className="hint">
              What happens, when it started, and any error codes or sounds.
            </p>
            <Err name="problem" />

            {/* Photos */}
            <div style={{ marginTop: 26 }}>
              <span className="field-label">
                Photos <span className="field-optional">(optional, up to {maxPhotos})</span>
              </span>
              <div style={{ display: 'flex', alignItems: 'center', gap: 14, flexWrap: 'wrap' }}>
                <label htmlFor="fupload"
                  style={{ display: 'inline-flex', alignItems: 'center', gap: 8, background: 'var(--ink)',
                    color: 'var(--bg)', padding: '13px 22px', borderRadius: 4, fontWeight: 600,
                    fontSize: 15, cursor: uploading ? 'wait' : 'pointer', minHeight: 46,
                    opacity: files.length >= maxPhotos ? .6 : 1 }}>
                  {uploading && <span className="spinner" />}
                  {uploading ? 'Uploading…' : 'Choose photos'}
                </label>
                <input ref={fileInput} id="fupload" type="file" accept="image/*" multiple
                  disabled={uploading || files.length >= maxPhotos}
                  onChange={(e) => onPick(e.target.files)}
                  aria-describedby="h-upload" className="sr-only" />
                <span id="h-upload" style={{ fontSize: 14, color: 'var(--muted)' }}>
                  {files.length}/{maxPhotos} attached — the model plate is especially useful.
                </span>
              </div>

              {uploadError && (
                <p data-err="1" role="alert" className="error-msg">
                  <span aria-hidden="true" className="error-icon">!</span>{uploadError}
                </p>
              )}

              {files.length > 0 && (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(140px,1fr))',
                  gap: 12, marginTop: 16 }}>
                  {files.map((f) => (
                    <div key={f.id} className="card" style={{ overflow: 'hidden' }}>
                      <div role="img" aria-label={f.name}
                        style={{ width: '100%', aspectRatio: '4/3', backgroundImage: `url("${photoUrl(f.url)}")`,
                          backgroundSize: 'cover', backgroundPosition: 'center', display: 'block' }} />
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                        gap: 8, padding: '8px 10px' }}>
                        <span style={{ fontSize: 12, color: 'var(--muted)', overflow: 'hidden',
                          textOverflow: 'ellipsis', whiteSpace: 'nowrap' }} title={f.name}>
                          {f.sizeKb} KB
                        </span>
                        <button type="button" onClick={() => removeFile(f.id)} aria-label={`Remove ${f.name}`}
                          style={{ background: 'none', border: '1px solid var(--line-3)', borderRadius: 4,
                            width: 32, height: 32, cursor: 'pointer', color: 'var(--danger)',
                            fontSize: 16, lineHeight: 1, flex: 'none' }}>×</button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </fieldset>

          {/* Appointment */}
          <fieldset style={{ border: 'none', padding: 0, margin: '0 0 36px' }}>
            <legend style={{ fontFamily: 'var(--font-display)', fontWeight: 600, fontSize: 20,
              padding: 0, marginBottom: 18 }}>Preferred appointment</legend>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(min(240px,100%),1fr))', gap: 18 }}>
              <div>
                <label htmlFor="fdate" className="field-label">Preferred date</label>
                <input id="fdate" name="date" type="date" min={todayISO()} value={values.preferredDate}
                  onChange={(e) => setField('preferredDate', e.target.value)}
                  aria-invalid={!!errors.preferredDate}
                  className={`input${errors.preferredDate ? ' has-error' : ''}`} />
                <Err name="preferredDate" />
              </div>
              <div>
                <label htmlFor="fslot" className="field-label">Preferred window</label>
                <select id="fslot" name="slot" value={values.preferredSlot}
                  onChange={(e) => setField('preferredSlot', e.target.value)} className="input">
                  <option value="">Select a preference</option>
                  {slots.map((s) => <option key={s.id} value={s.label}>{s.label}</option>)}
                </select>
              </div>
            </div>
          </fieldset>

          {submitError && (
            <div role="alert" style={{ border: '1px solid var(--danger)', background: 'var(--danger-bg)',
              borderRadius: 6, padding: '14px 16px', marginBottom: 20, color: 'var(--danger)', fontSize: 15 }}>
              {submitError}
            </div>
          )}
          {attempted && Object.keys(errors).length > 0 && (
            <div role="alert" style={{ border: '1px solid var(--danger)', background: 'var(--danger-bg)',
              borderRadius: 6, padding: '14px 16px', marginBottom: 20, color: 'var(--danger)', fontSize: 15 }}>
              Please correct the {Object.keys(errors).length} highlighted field
              {Object.keys(errors).length === 1 ? '' : 's'} and send again.
            </div>
          )}

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 18, alignItems: 'center' }}>
            <button type="submit" disabled={submitting || uploading} className="btn btn-primary btn-xl">
              {submitting && <span className="spinner" />}
              {submitting ? 'Sending…' : 'Send repair request'}
            </button>
            <span style={{ fontSize: 14, color: 'var(--muted)', maxWidth: '34ch' }}>
              Fields marked * are required. We use your details only to arrange the repair.
            </span>
          </div>
        </form>
      </div>
    </section>
  );
}
