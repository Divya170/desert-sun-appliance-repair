'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { api, tokenStore } from '../../../lib/api';
import { ApiError } from '../../../lib/types';

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (ev: React.FormEvent) => {
    ev.preventDefault();
    setError('');
    if (!email.trim() || !password) {
      setError('Enter your email address and password.');
      return;
    }
    setBusy(true);
    try {
      const res = await api.post<{ token: string }>('/auth/login', { email: email.trim(), password });
      tokenStore.set(res.token);
      router.replace('/admin');
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Sign in failed. Please try again.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <section style={{ padding: 'clamp(48px,8vw,96px) 0' }}>
      <div style={{ maxWidth: 420, margin: '0 auto', padding: '0 var(--pad)' }}>
        <span className="eyebrow">Staff area</span>
        <h1 style={{ fontWeight: 700, fontSize: 'clamp(28px,4vw,40px)', letterSpacing: '-.02em',
          margin: '12px 0 0' }}>Sign in</h1>
        <p style={{ margin: '12px 0 0', color: 'var(--ink-3)' }}>
          Manage repair requests, messages, and site content.
        </p>

        <form onSubmit={submit} noValidate className="card" style={{ padding: 26, marginTop: 28 }}>
          <label htmlFor="email" className="field-label">Email</label>
          <input id="email" type="email" autoComplete="username" value={email}
            onChange={(e) => setEmail(e.target.value)} className="input" />

          <div style={{ marginTop: 18 }}>
            <label htmlFor="password" className="field-label">Password</label>
            <input id="password" type="password" autoComplete="current-password" value={password}
              onChange={(e) => setPassword(e.target.value)} className="input" />
          </div>

          {error && (
            <p role="alert" className="error-msg" style={{ marginTop: 16 }}>
              <span aria-hidden="true" className="error-icon">!</span>{error}
            </p>
          )}

          <button type="submit" disabled={busy} className="btn btn-primary"
            style={{ marginTop: 24, width: '100%', minHeight: 52 }}>
            {busy && <span className="spinner" />}
            {busy ? 'Signing in…' : 'Sign in'}
          </button>
        </form>
      </div>
    </section>
  );
}
