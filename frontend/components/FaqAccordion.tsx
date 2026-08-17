'use client';

import { useState } from 'react';
import type { Faq } from '../lib/types';

export default function FaqAccordion({ faqs }: { faqs: Faq[] }) {
  const [open, setOpen] = useState<Record<number, boolean>>({});

  if (!faqs.length) {
    return (
      <div style={{ border: '1px dashed var(--line-dash)', borderRadius: 8, padding: 40,
        textAlign: 'center', color: 'var(--muted)' }}>
        No questions have been published yet.
      </div>
    );
  }

  return (
    <div style={{ borderTop: '1px solid var(--line)' }}>
      {faqs.map((f) => {
        const isOpen = !!open[f.id];
        return (
          <div key={f.id} style={{ borderBottom: '1px solid var(--line)' }}>
            <h2 style={{ margin: 0 }}>
              <button id={`faq-btn-${f.id}`} aria-expanded={isOpen} aria-controls={`faq-panel-${f.id}`}
                onClick={() => setOpen((s) => ({ ...s, [f.id]: !s[f.id] }))}
                style={{ width: '100%', display: 'flex', alignItems: 'center',
                  justifyContent: 'space-between', gap: 20, textAlign: 'left', background: 'none',
                  border: 'none', padding: '22px 2px', cursor: 'pointer', minHeight: 64,
                  fontFamily: 'var(--font-display)', fontWeight: 600,
                  fontSize: 'clamp(17px,1.8vw,21px)', color: 'var(--ink)', transition: 'color .16s ease' }}>
                <span>{f.question}</span>
                <span aria-hidden="true" style={{ flex: 'none', width: 26, height: 26, display: 'grid',
                  placeItems: 'center', fontSize: 20, lineHeight: 1, color: 'var(--rust-dark)',
                  transform: `rotate(${isOpen ? '45deg' : '0deg'})`, transition: 'transform .22s ease' }}>
                  +
                </span>
              </button>
            </h2>
            <div id={`faq-panel-${f.id}`} role="region" aria-labelledby={`faq-btn-${f.id}`}
              style={{ overflow: 'hidden', maxHeight: isOpen ? 460 : 0, opacity: isOpen ? 1 : 0,
                transition: 'max-height .26s ease, opacity .2s ease' }}>
              <p style={{ margin: 0, padding: '0 60px 24px 2px', fontSize: 17,
                color: 'var(--ink-3)', maxWidth: '64ch' }}>{f.answer}</p>
            </div>
          </div>
        );
      })}
    </div>
  );
}
