'use client';

import Link from 'next/link';
import { useState } from 'react';
import type { Appliance } from '../lib/types';

/** Interactive "Appliances serviced" list from the prototype's home page. */
export default function ApplianceTabs({ appliances }: { appliances: Appliance[] }) {
  const [index, setIndex] = useState(0);

  if (!appliances.length) {
    return (
      <p style={{ color: 'var(--muted)', border: '1px dashed var(--line-dash)',
        borderRadius: 8, padding: 24, margin: 0 }}>
        Appliance categories are not available right now.
      </p>
    );
  }

  const active = appliances[Math.min(index, appliances.length - 1)];

  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(min(300px,100%),1fr))',
      gap: 'clamp(24px,4vw,48px)', alignItems: 'start' }}>
      <div role="tablist" aria-label="Appliances serviced"
        style={{ borderTop: '1px solid var(--line)' }}>
        {appliances.map((a, i) => {
          const sel = i === index;
          return (
            <button key={a.id} role="tab" aria-selected={sel} onClick={() => setIndex(i)}
              style={{
                display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16,
                width: '100%', textAlign: 'left',
                background: sel ? 'var(--bg-alt)' : 'transparent', border: 'none',
                borderBottom: '1px solid var(--line)',
                borderLeft: `3px solid ${sel ? 'var(--rust)' : 'transparent'}`,
                padding: '18px 16px', cursor: 'pointer', minHeight: 60,
                color: sel ? 'var(--ink)' : 'var(--ink-3)',
                fontWeight: sel ? 600 : 500,
                transition: 'background .18s ease, color .18s ease, border-color .18s ease',
              }}>
              <span>{a.name}</span>
              <span aria-hidden="true" style={{ fontSize: 18, color: sel ? 'var(--rust)' : '#8A7F70',
                transform: `translateX(${sel ? '0' : '-6px'})`, opacity: sel ? 1 : .5,
                transition: 'all .2s ease' }}>→</span>
            </button>
          );
        })}
      </div>

      <div>
        <div className="ph" role="img" aria-label={`${active.name} being serviced`}
          style={{ aspectRatio: '5/4', borderRadius: 8, border: '1px solid var(--line)',
            display: 'flex', alignItems: 'flex-end', padding: 14, marginBottom: 20 }}>
          <span className="ph-caption">{active.photoCaption || `photo — ${active.name.toLowerCase()}`}</span>
        </div>
        <h3 style={{ fontFamily: 'var(--font-display)', fontWeight: 600, fontSize: 24, margin: 0 }}>
          {active.name}
        </h3>
        <p style={{ margin: '10px 0 0', color: 'var(--ink-3)', maxWidth: '46ch' }}>
          {active.description}
        </p>
        <Link href={`/schedule?appliance=${encodeURIComponent(active.name)}`}
          className="btn btn-primary" style={{ marginTop: 20, textDecoration: 'none' }}>
          Schedule a Repair
        </Link>
      </div>
    </div>
  );
}
