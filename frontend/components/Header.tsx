'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import type { Settings } from '../lib/types';

const NAV = [
  { href: '/services', label: 'Services' },
  { href: '/service-areas', label: 'Service Areas' },
  { href: '/about', label: 'About' },
  { href: '/faq', label: 'FAQ' },
  { href: '/contact', label: 'Contact' },
];

export default function Header({ settings }: { settings: Settings }) {
  const pathname = usePathname();
  const [isMobile, setIsMobile] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 900px)');
    const sync = () => setIsMobile(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  // Close the mobile menu whenever the route changes.
  useEffect(() => { setMenuOpen(false); }, [pathname]);

  const phone = settings.phone || '[Phone number]';

  return (
    <header
      data-site-header
      style={{
        position: 'sticky', top: 0, zIndex: 100,
        background: 'rgba(251,248,244,.92)', backdropFilter: 'blur(10px)',
        borderBottom: '1px solid var(--line-2)',
        transition: 'box-shadow .25s ease, border-color .25s ease',
      }}
    >
      <div
        className="wrap"
        style={{
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          gap: 24, height: 'clamp(66px,7vw,84px)',
        }}
      >
        <Link href="/" aria-label={`${settings.businessName || 'Desert Sun Appliance Repair'} — home`}
          style={{ display: 'flex', alignItems: 'center', gap: 11, textDecoration: 'none' }}>
          <span style={{ position: 'relative', width: 30, height: 30, flex: 'none', display: 'block' }}>
            <span style={{ position: 'absolute', inset: 0, borderRadius: '50%',
              background: 'radial-gradient(circle at 50% 38%,#E9862F,#C4501B)' }} />
            <span style={{ position: 'absolute', left: -3, right: -3, bottom: 7, height: 2, background: 'var(--bg)' }} />
            <span style={{ position: 'absolute', left: -3, right: -3, bottom: 2, height: 2, background: 'var(--bg)' }} />
          </span>
          <span style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', lineHeight: 1 }}>
            <span style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 16,
              letterSpacing: '.01em', color: 'var(--ink)' }}>Desert Sun</span>
            <span style={{ fontSize: 11.5, letterSpacing: '.14em', textTransform: 'uppercase',
              color: 'var(--muted)', marginTop: 3 }}>Appliance Repair</span>
          </span>
        </Link>

        {!isMobile ? (
          <nav aria-label="Main" style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
            {NAV.map((item) => {
              const active = pathname === item.href;
              return (
                <Link key={item.href} href={item.href}
                  aria-current={active ? 'page' : undefined}
                  style={{
                    padding: '10px 14px', borderRadius: 4, fontSize: 15, fontWeight: 500,
                    color: active ? 'var(--ink)' : 'var(--ink-2)',
                    background: active ? 'var(--bg-alt)' : 'transparent',
                    textDecoration: 'none', transition: 'color .15s ease, background .15s ease',
                  }}>{item.label}</Link>
              );
            })}
            <Link href="/schedule" className="btn btn-primary"
              style={{ marginLeft: 14, textDecoration: 'none', padding: '13px 22px' }}>
              Schedule a Repair
            </Link>
          </nav>
        ) : (
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <Link href="/schedule" className="btn btn-primary"
              style={{ padding: '11px 16px', fontSize: 14, minHeight: 44, textDecoration: 'none' }}>
              Schedule
            </Link>
            <button
              onClick={() => setMenuOpen((v) => !v)}
              aria-expanded={menuOpen}
              aria-label={menuOpen ? 'Close menu' : 'Open menu'}
              style={{ width: 46, height: 46, display: 'grid', placeItems: 'center', gap: 5,
                background: 'none', border: '1px solid var(--line-3)', borderRadius: 4, cursor: 'pointer' }}
            >
              <span style={{ width: 18, height: 2, background: 'var(--ink)', display: 'block' }} />
              <span style={{ width: 18, height: 2, background: 'var(--ink)', display: 'block' }} />
              <span style={{ width: 18, height: 2, background: 'var(--ink)', display: 'block' }} />
            </button>
          </div>
        )}
      </div>

      {isMobile && menuOpen && (
        <nav aria-label="Mobile"
          style={{ borderTop: '1px solid var(--line-2)', background: 'var(--bg)',
            padding: '10px var(--pad) 22px', display: 'flex', flexDirection: 'column' }}>
          {NAV.map((item) => (
            <Link key={item.href} href={item.href}
              style={{ textAlign: 'left', borderBottom: '1px solid #F0E8DC', padding: '16px 2px',
                fontSize: 17, fontWeight: 500, minHeight: 52, color: 'var(--ink)',
                textDecoration: 'none', display: 'flex', alignItems: 'center' }}>
              {item.label}
            </Link>
          ))}
          <span style={{ fontSize: 14, color: 'var(--muted)', padding: '16px 2px 0' }}>
            Phone: {phone}
          </span>
        </nav>
      )}
    </header>
  );
}
