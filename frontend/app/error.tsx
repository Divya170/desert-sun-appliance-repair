'use client';

import Link from 'next/link';
import { useEffect } from 'react';

export default function Error({ error, reset }: { error: Error; reset: () => void }) {
  useEffect(() => { console.error(error); }, [error]);

  return (
    <section style={{ padding: 'clamp(60px,10vw,120px) 0' }}>
      <div className="wrap" style={{ maxWidth: 620, textAlign: 'center' }}>
        <span className="eyebrow">Something went wrong</span>
        <h1 style={{ fontWeight: 700, fontSize: 'clamp(28px,4.4vw,44px)', letterSpacing: '-.03em',
          margin: '14px 0 0' }}>This page didn&apos;t load.</h1>
        <p style={{ margin: '16px 0 0', fontSize: 18, color: 'var(--ink-3)' }}>
          Please try again. If it keeps happening, call us and we&apos;ll take the details over the phone.
        </p>
        <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap', marginTop: 28 }}>
          <button onClick={reset} className="btn btn-primary btn-lg">Try again</button>
          <Link href="/contact" className="btn btn-ghost btn-lg" style={{ textDecoration: 'none' }}>
            Contact us
          </Link>
        </div>
      </div>
    </section>
  );
}
