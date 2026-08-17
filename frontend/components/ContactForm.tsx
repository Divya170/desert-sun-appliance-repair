'use client';

import Link from 'next/link';
import { useState } from 'react';
import { api } from '../lib/api';
import { ApiError } from '../lib/types';

type Values = { name: string; contact: string; message: string };
const EMPTY: Values = { name: '', contact: '', message: '' };

function validate(v: Values): Record<string, string> {
  const e: Record<string, string> = {};
  if (!v.name.trim()) e.name = 'Enter your name.';
  if (!v.contact.trim()) e.contact = 'Enter an email address or phone number.';
  if (!v.message.trim()) e.message = 'Tell us how we can help.';
  else if (v.message.trim().length < 5) e.message = 'Tell us a little more about how we can help.';
  return e;
}

export default function ContactForm() {
  const [values, setValues] = useState<Values>(EMPTY);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [attempted, setAttempted] = useState(false);
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [failed, setFailed] = useState('');

  const setField = (k: keyof Values, val: string) => {
    setValues((prev) => {
      const next = { ...prev, [k]: val };
      if (touched[k] || attempted) setErrors(validate(next));
      return next;
    });
  };

  const onBlur = (k: keyof Values) => {
    setTouched((t) => ({ ...t, [k]: true }));
    setErrors(validate(values));
  };

  const onSubmit = async (ev: React.FormEvent) => {
    ev.preventDefault();
    setFailed('');
    const found = validate(values);
    setErrors(found);
    setAttempted(true);
    if (Object.keys(found).length) return;

    setSending(true);
    try {
      await api.post('/contact-messages', values);
      setSent(true);
      setValues(EMPTY);
      setErrors({});
      setTouched({});
      setAttempted(false);
    } catch (err) {
      if (err instanceof ApiError && err.errors) setErrors(err.errors);
      else setFailed(err instanceof ApiError ? err.message : 'Your message could not be sent. Please try again.');
    } finally {
      setSending(false);
    }
  };

  const Err = ({ name }: { name: string }) =>
    errors[name] ? (
      <p data-err="1" role="alert" className="error-msg">
        <span aria-hidden="true" className="error-icon">!</span>{errors[name]}
      </p>
    ) : null;

  if (sent) {
    return (
      <div className="card" style={{ padding: 28 }}>
        <span style={{ display: 'grid', placeItems: 'center', width: 48, height: 48,
          borderRadius: '50%', background: 'var(--ok-bg)', color: 'var(--ok)', fontSize: 22,
          fontWeight: 700, animation: 'dsPop .35s ease' }} aria-hidden="true">✓</span>
        <h2 style={{ fontWeight: 700, fontSize: 24, margin: '18px 0 0' }}>Message sent</h2>
        <p style={{ margin: '10px 0 0', color: 'var(--ink-3)' }}>
          Thanks for getting in touch — we&apos;ll reply during business hours.
        </p>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, marginTop: 24 }}>
          <button onClick={() => setSent(false)} className="btn btn-ghost">Send another message</button>
          <Link href="/schedule" className="btn btn-primary" style={{ textDecoration: 'none' }}>
            Schedule a Repair
          </Link>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} noValidate>
      <h2 style={{ fontWeight: 700, fontSize: 'clamp(22px,2.4vw,28px)',
        letterSpacing: '-.02em', margin: 0 }}>Send a message</h2>

      <div style={{ marginTop: 22 }}>
        <label htmlFor="cname" className="field-label">Name <span className="req">*</span></label>
        <input id="cname" type="text" autoComplete="name" value={values.name}
          onChange={(e) => setField('name', e.target.value)} onBlur={() => onBlur('name')}
          aria-invalid={!!errors.name} className={`input${errors.name ? ' has-error' : ''}`} />
        <Err name="name" />
      </div>

      <div style={{ marginTop: 18 }}>
        <label htmlFor="cemail" className="field-label">
          Email or phone <span className="req">*</span>
        </label>
        <input id="cemail" type="text" value={values.contact}
          onChange={(e) => setField('contact', e.target.value)} onBlur={() => onBlur('contact')}
          aria-invalid={!!errors.contact} className={`input${errors.contact ? ' has-error' : ''}`} />
        <Err name="contact" />
      </div>

      <div style={{ marginTop: 18 }}>
        <label htmlFor="cmsg" className="field-label">Message <span className="req">*</span></label>
        <textarea id="cmsg" rows={5} placeholder="How can we help?" value={values.message}
          onChange={(e) => setField('message', e.target.value)} onBlur={() => onBlur('message')}
          aria-invalid={!!errors.message} className={`input${errors.message ? ' has-error' : ''}`} />
        <Err name="message" />
      </div>

      {failed && (
        <div role="alert" style={{ border: '1px solid var(--danger)', background: 'var(--danger-bg)',
          borderRadius: 6, padding: '14px 16px', marginTop: 18, color: 'var(--danger)', fontSize: 15 }}>
          {failed}
        </div>
      )}

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, marginTop: 24 }}>
        <button type="submit" disabled={sending} className="btn btn-dark">
          {sending && <span className="spinner" />}
          {sending ? 'Sending…' : 'Send message'}
        </button>
        <Link href="/schedule" className="btn btn-primary"
          style={{ padding: '15px 26px', fontSize: 16, minHeight: 50, textDecoration: 'none' }}>
          Schedule a Repair
        </Link>
      </div>
    </form>
  );
}
