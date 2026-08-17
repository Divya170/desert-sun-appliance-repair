import Link from 'next/link';

export default function NotFound() {
  return (
    <section style={{ padding: 'clamp(60px,10vw,120px) 0' }}>
      <div className="wrap" style={{ maxWidth: 620, textAlign: 'center' }}>
        <span className="eyebrow">404</span>
        <h1 style={{ fontWeight: 700, fontSize: 'clamp(30px,5vw,52px)', letterSpacing: '-.03em',
          margin: '14px 0 0' }}>We couldn&apos;t find that page.</h1>
        <p style={{ margin: '16px 0 0', fontSize: 18, color: 'var(--ink-3)' }}>
          The page may have moved. You can start a repair request or head back home.
        </p>
        <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap', marginTop: 28 }}>
          <Link href="/schedule" className="btn btn-primary btn-lg" style={{ textDecoration: 'none' }}>
            Schedule a Repair
          </Link>
          <Link href="/" className="btn btn-ghost btn-lg" style={{ textDecoration: 'none' }}>
            Back to home
          </Link>
        </div>
      </div>
    </section>
  );
}
