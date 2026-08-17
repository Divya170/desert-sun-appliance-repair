'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { api } from '../lib/api';
import type { AreaCheckResult } from '../lib/types';

/** Debounced "Do we cover your address?" lookup against the backend. */
export default function AreaChecker() {
  const [query, setQuery] = useState('');
  const [result, setResult] = useState<AreaCheckResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const timer = useRef<ReturnType<typeof setTimeout>>();

  useEffect(() => {
    clearTimeout(timer.current);
    const q = query.trim();

    if (q.length < 2) { setResult(null); setError(''); setLoading(false); return; }

    setLoading(true);
    timer.current = setTimeout(async () => {
      try {
        setResult(await api.get<AreaCheckResult>(`/service-areas/check?q=${encodeURIComponent(q)}`));
        setError('');
      } catch {
        setError('We could not check that just now. Please try again.');
        setResult(null);
      } finally {
        setLoading(false);
      }
    }, 350);

    return () => clearTimeout(timer.current);
  }, [query]);

  const tone = result?.covered ? 'var(--ok)' : 'var(--ink-3)';

  return (
    <div style={{ marginTop: 26, maxWidth: 420 }}>
      <label htmlFor="area-q" className="field-label">City or ZIP code</label>
      <input id="area-q" type="text" value={query} onChange={(e) => setQuery(e.target.value)}
        placeholder="e.g. Phoenix or 85004" aria-describedby="area-result" className="input" />

      <p id="area-result" role="status" aria-live="polite"
        style={{ margin: '10px 0 0', fontSize: 15, minHeight: 24,
          color: error ? 'var(--danger)' : tone,
          display: 'flex', alignItems: 'center', gap: 8 }}>
        {loading && <span className="spinner spinner-dark" style={{ width: 14, height: 14 }} />}
        {error ? error : loading ? 'Checking…' : result?.message || ''}
      </p>

      {result?.covered === true && (
        <Link href="/schedule" className="btn btn-primary" style={{ marginTop: 12, textDecoration: 'none' }}>
          Schedule a Repair
        </Link>
      )}
      {result && result.covered === false && (
        <Link href="/contact" className="btn btn-ghost" style={{ marginTop: 12, textDecoration: 'none' }}>
          Ask about your area
        </Link>
      )}
    </div>
  );
}
