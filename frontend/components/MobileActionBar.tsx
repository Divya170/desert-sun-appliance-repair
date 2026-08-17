'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import type { Settings } from '../lib/types';

/** Sticky call/schedule bar shown on small screens, as in the prototype. */
export default function MobileActionBar({ settings }: { settings: Settings }) {
  const pathname = usePathname();
  const [show, setShow] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 900px)');
    const sync = () => setShow(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  // Hide on the schedule page itself and in the admin area.
  const hidden = pathname?.startsWith('/schedule') || pathname?.startsWith('/admin');
  if (!show || hidden) return null;

  const phone = settings.phone || '';
  const dialable = phone.replace(/[^\d+]/g, '');

  return (
    <>
      <div style={{ height: 60 }} aria-hidden="true" />
      <div style={{ position: 'fixed', left: 0, right: 0, bottom: 0, zIndex: 120,
        display: 'grid', gridTemplateColumns: '1fr 1fr', borderTop: '1px solid var(--line)',
        boxShadow: '0 -8px 24px -18px rgba(34,31,28,.5)' }}>
        <a href={dialable ? `tel:${dialable}` : '/contact'}
          style={{ background: 'var(--bg)', padding: '16px 8px', fontWeight: 600, fontSize: 16,
            minHeight: 60, display: 'flex', alignItems: 'center', justifyContent: 'center',
            textDecoration: 'none', color: 'var(--ink)' }}>
          Call
        </a>
        <Link href="/schedule"
          style={{ background: 'var(--rust)', color: '#fff', padding: '16px 8px', fontWeight: 600,
            fontSize: 16, minHeight: 60, display: 'flex', alignItems: 'center',
            justifyContent: 'center', textDecoration: 'none' }}>
          Schedule a Repair
        </Link>
      </div>
    </>
  );
}
