import Link from 'next/link';
import type { Appliance, Settings } from '../lib/types';

const PAGES = [
  { href: '/', label: 'Home' },
  { href: '/services', label: 'Services' },
  { href: '/about', label: 'About' },
  { href: '/service-areas', label: 'Service Areas' },
  { href: '/faq', label: 'FAQ' },
  { href: '/contact', label: 'Contact' },
];

export default function Footer({ settings, appliances }: { settings: Settings; appliances: Appliance[] }) {
  const year = new Date().getFullYear();
  const linkStyle = { color: 'var(--line)', fontSize: 15, textDecoration: 'none',
    padding: '7px 0', display: 'block' } as const;
  const headStyle = { fontSize: 12, fontWeight: 600, letterSpacing: '.14em',
    textTransform: 'uppercase', color: 'var(--muted-2)', margin: '0 0 14px' } as const;

  return (
    <footer style={{ background: 'var(--ink)', color: 'var(--line)', marginTop: 'auto' }}>
      <div className="wrap" style={{ padding: 'clamp(48px,6vw,80px) var(--pad) 40px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(min(220px,100%),1fr))', gap: 36 }}>
          <div>
            <p style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 18, margin: 0, color: '#fff' }}>
              {settings.businessName || 'Desert Sun Appliance Repair'}
            </p>
            <p style={{ margin: '10px 0 0', fontSize: 15, color: 'var(--muted-2)', maxWidth: '32ch' }}>
              Appliance repair for homes in {settings.city || 'Phoenix'}, {settings.state || 'Arizona'}.
              {settings.owner ? ` Operated by ${settings.owner}.` : ''}
            </p>
          </div>

          <div>
            <h3 style={headStyle}>Pages</h3>
            {PAGES.map((p) => (
              <Link key={p.href} href={p.href} style={linkStyle}>{p.label}</Link>
            ))}
          </div>

          <div>
            <h3 style={headStyle}>Services</h3>
            {appliances.length === 0 ? (
              <p style={{ fontSize: 15, color: 'var(--muted-2)', margin: 0 }}>Service list unavailable.</p>
            ) : (
              appliances.map((a) => (
                <Link key={a.id} href={`/services?filter=${encodeURIComponent(a.name)}`} style={linkStyle}>
                  {a.name}
                </Link>
              ))
            )}
          </div>

          <div>
            <h3 style={headStyle}>Contact</h3>
            <p style={{ margin: '0 0 6px', fontSize: 15 }}>{settings.phone || '[Phone number]'}</p>
            <p style={{ margin: '0 0 6px', fontSize: 15 }}>{settings.email || '[Email address]'}</p>
            <p style={{ margin: 0, fontSize: 15, color: 'var(--muted-2)' }}>
              {settings.addressLine || 'Phoenix, AZ'}
            </p>
            <Link href="/schedule" className="btn btn-primary"
              style={{ marginTop: 20, textDecoration: 'none', padding: '14px 22px', minHeight: 48 }}>
              Schedule a Repair
            </Link>
          </div>
        </div>

        <div style={{ marginTop: 44, paddingTop: 22, borderTop: '1px solid #3A342E',
          display: 'flex', flexWrap: 'wrap', gap: 12, justifyContent: 'space-between',
          fontSize: 14, color: 'var(--muted-2)' }}>
          <span>© {year} {settings.businessName || 'Desert Sun Appliance Repair'}. All rights reserved.</span>
          <Link href="/admin" style={{ color: 'var(--muted-2)', textDecoration: 'none' }}>Staff sign in</Link>
        </div>
      </div>
    </footer>
  );
}
