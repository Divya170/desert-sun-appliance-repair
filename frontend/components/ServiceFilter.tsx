'use client';

import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useState } from 'react';
import type { Appliance } from '../lib/types';

/**
 * Owns the whole services page body: the hero copy with its filter chips,
 * then the filtered service rows. Mirrors the prototype's services view.
 */
export default function ServiceFilter({ appliances }: { appliances: Appliance[] }) {
  const router = useRouter();
  const params = useSearchParams();
  const [filter, setFilter] = useState(params.get('filter') || 'All');

  const chips = ['All', ...appliances.map((a) => a.name)];
  const rows = appliances.filter((a) => filter === 'All' || a.name === filter);

  const choose = (f: string) => {
    setFilter(f);
    router.replace(f === 'All' ? '/services' : `/services?filter=${encodeURIComponent(f)}`, { scroll: false });
  };

  return (
    <>
      <section style={{ background: 'var(--bg-alt)', borderBottom: '1px solid #E9DFD1' }}>
        <div className="wrap" style={{ padding: 'clamp(44px,6vw,84px) var(--pad) clamp(40px,5vw,68px)' }}>
          <span className="eyebrow">Services</span>
          <h1 style={{ fontWeight: 700, fontSize: 'clamp(36px,5.4vw,66px)', lineHeight: 1,
            letterSpacing: '-.03em', margin: '14px 0 0', maxWidth: '18ch' }}>
            Appliance repair, category by category.
          </h1>
          <p style={{ margin: '20px 0 0', fontSize: 19, color: '#4A423A', maxWidth: '58ch' }}>
            {appliances.length} appliance categories, all serviced in Phoenix homes. Pick the one that
            matches your problem — each one leads to the same short request form.
          </p>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginTop: 30 }}
            role="group" aria-label="Filter services by appliance">
            {chips.map((c) => {
              const sel = filter === c;
              return (
                <button key={c} aria-pressed={sel} onClick={() => choose(c)}
                  style={{ background: sel ? 'var(--ink)' : 'var(--bg)',
                    color: sel ? 'var(--bg)' : 'var(--ink-2)',
                    border: `1px solid ${sel ? 'var(--ink)' : 'var(--line-3)'}`,
                    padding: '11px 18px', borderRadius: 999, fontSize: 15, fontWeight: 500,
                    cursor: 'pointer', minHeight: 44, transition: 'all .18s ease' }}>
                  {c}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      <section style={{ padding: 'clamp(20px,3vw,40px) 0 clamp(56px,8vw,100px)' }}>
        <div className="wrap">
          {appliances.length === 0 ? (
            <div style={{ border: '1px dashed var(--line-dash)', borderRadius: 8, padding: 48,
              textAlign: 'center' }}>
              <p style={{ margin: 0, fontSize: 18, color: 'var(--ink-3)' }}>
                Our service list is being updated. Please check back shortly.
              </p>
              <Link href="/contact" className="btn btn-primary"
                style={{ marginTop: 20, textDecoration: 'none' }}>Contact us</Link>
            </div>
          ) : rows.length === 0 ? (
            <div style={{ border: '1px dashed var(--line-dash)', borderRadius: 8, padding: 48,
              textAlign: 'center' }}>
              <p style={{ margin: 0, fontSize: 18, color: 'var(--ink-3)' }}>
                No services match &ldquo;{filter}&rdquo;.
              </p>
              <button onClick={() => choose('All')} className="btn btn-ghost" style={{ marginTop: 18 }}>
                Show all services
              </button>
            </div>
          ) : (
            rows.map((a, i) => (
              <article key={a.id} style={{ display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit,minmax(min(320px,100%),1fr))',
                gap: 'clamp(24px,4vw,56px)', alignItems: 'center',
                padding: 'clamp(32px,4vw,56px) 0', borderTop: '1px solid var(--line)' }}>
                <div className={i % 2 ? 'ph-alt' : 'ph'} role="img" aria-label={`${a.name} repair`}
                  style={{ order: i % 2 ? 2 : 0, aspectRatio: '4/3', maxHeight: 'min(56vh,440px)',
                    borderRadius: 8, border: '1px solid var(--line)', overflow: 'hidden',
                    display: 'flex', alignItems: 'flex-end', padding: 14 }}>
                  <span className="ph-caption">{a.photoCaption}</span>
                </div>
                <div style={{ minWidth: 0 }}>
                  <span style={{ fontFamily: 'var(--font-display)', fontWeight: 600, fontSize: 13,
                    letterSpacing: '.1em', color: 'var(--rust)' }}>
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <h2 style={{ fontWeight: 700, fontSize: 'clamp(26px,3.2vw,40px)', lineHeight: 1.06,
                    letterSpacing: '-.025em', margin: '10px 0 0' }}>{a.name}</h2>
                  <p style={{ margin: '14px 0 0', fontSize: 18, color: 'var(--ink-3)', maxWidth: '48ch' }}>
                    {a.description}
                  </p>
                  <p style={{ margin: '12px 0 0', fontSize: 15, color: 'var(--muted)', maxWidth: '48ch' }}>
                    Bring us the model number if you have it — it&apos;s usually on a plate inside the
                    door or behind the appliance.
                  </p>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, marginTop: 24 }}>
                    <Link href={`/schedule?appliance=${encodeURIComponent(a.name)}`}
                      className="btn btn-primary" style={{ padding: '14px 24px', fontSize: 16,
                        minHeight: 48, textDecoration: 'none' }}>
                      Schedule a Repair
                    </Link>
                    <Link href="/faq" className="btn btn-ghost"
                      style={{ padding: '14px 22px', fontSize: 16, minHeight: 48, textDecoration: 'none' }}>
                      Common questions
                    </Link>
                  </div>
                </div>
              </article>
            ))
          )}

          <div style={{ marginTop: 'clamp(32px,4vw,56px)', border: '1px dashed var(--line-dash)',
            borderRadius: 8, background: 'var(--bg-alt)', padding: 'clamp(26px,3.5vw,40px)',
            display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(min(280px,100%),1fr))',
            gap: 24, alignItems: 'center' }}>
            <div>
              <h2 style={{ fontWeight: 700, fontSize: 'clamp(22px,2.4vw,30px)',
                letterSpacing: '-.02em', margin: 0 }}>Other appliances</h2>
              <p style={{ margin: '10px 0 0', color: 'var(--ink-3)', maxWidth: '52ch' }}>
                Additional categories will be listed here once confirmed. In the meantime, describe
                your appliance and we&apos;ll tell you whether we can help.
              </p>
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
              <Link href="/contact" className="btn btn-dark" style={{ textDecoration: 'none' }}>
                Ask about your appliance
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
