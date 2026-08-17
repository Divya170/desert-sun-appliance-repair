import Link from 'next/link';
import AreaChecker from '../../components/AreaChecker';
import { getServiceAreas, getSettings } from '../../lib/server-api';

export const metadata = { title: 'Service areas — Desert Sun Appliance Repair' };

export default async function ServiceAreasPage() {
  const [areas, settings] = await Promise.all([getServiceAreas(), getSettings()]);
  const primary = areas.find((a) => a.isPrimary) || areas.find((a) => a.status === 'confirmed');

  return (
    <>
      <section style={{ padding: 'clamp(44px,6vw,84px) 0 clamp(40px,5vw,64px)' }}>
        <div className="wrap" style={{ display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit,minmax(min(330px,100%),1fr))',
          gap: 'clamp(28px,4vw,60px)', alignItems: 'center' }}>
          <div>
            <span className="eyebrow">Service areas</span>
            <h1 style={{ fontWeight: 700, fontSize: 'clamp(36px,5.2vw,64px)', lineHeight: 1,
              letterSpacing: '-.03em', margin: '14px 0 0', maxWidth: '14ch' }}>
              Do we cover your address?
            </h1>
            <p style={{ margin: '18px 0 0', fontSize: 19, color: '#4A423A', maxWidth: '46ch' }}>
              {primary?.name || 'Phoenix, Arizona'} is our confirmed service area. Check a city or ZIP
              below, or contact us if you&apos;re just outside it.
            </p>
            <AreaChecker />
          </div>

          <div className="ph-grid" role="img" aria-label="Map of the Phoenix, Arizona service area"
            style={{ aspectRatio: '4/3', borderRadius: 8, border: '1px solid var(--line)',
              position: 'relative', overflow: 'hidden' }}>
            <span style={{ position: 'absolute', left: '46%', top: '48%', width: 20, height: 20,
              borderRadius: '50%', background: 'var(--rust)',
              boxShadow: '0 0 0 10px rgba(196,80,27,.16)', display: 'block' }} />
            <span style={{ position: 'absolute', left: 'calc(46% + 30px)', top: 'calc(48% - 8px)',
              fontFamily: 'var(--font-display)', fontWeight: 600, fontSize: 16, background: 'var(--bg)',
              padding: '5px 10px', borderRadius: 3, border: '1px solid var(--line)' }}>
              {primary?.name || 'Phoenix, AZ'}
            </span>
            <span className="ph-caption" style={{ position: 'absolute', left: 14, bottom: 14,
              background: 'none' }}>map — service area</span>
          </div>
        </div>
      </section>

      <section className="reveal" style={{ padding: 'clamp(40px,5vw,72px) 0 clamp(56px,7vw,96px)',
        borderTop: '1px solid var(--line-2)' }}>
        <div className="wrap">
          <h2 style={{ fontWeight: 700, fontSize: 'clamp(24px,2.8vw,34px)',
            letterSpacing: '-.02em', margin: '0 0 22px' }}>Confirmed locations</h2>

          {areas.length === 0 ? (
            <div style={{ border: '1px dashed var(--line-dash)', borderRadius: 8, padding: 40,
              textAlign: 'center', color: 'var(--muted)' }}>
              Service area information is not available right now.
            </div>
          ) : (
            <div style={{ display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit,minmax(min(260px,100%),1fr))', gap: 14 }}>
              {areas.map((a) => {
                const confirmed = a.status === 'confirmed';
                return (
                  <div key={a.id} style={{
                    border: `1px ${confirmed ? 'solid' : 'dashed'} ${confirmed ? 'var(--line)' : 'var(--line-dash)'}`,
                    borderLeft: confirmed ? '3px solid var(--rust)' : undefined,
                    borderRadius: 6, background: confirmed ? 'var(--bg-card)' : '#F7F1E8', padding: 22 }}>
                    <span className={`badge ${confirmed ? 'badge-ok' : 'badge-pending'}`}>
                      {confirmed ? 'Confirmed' : 'Pending'}
                    </span>
                    <h3 style={{ fontWeight: 600, fontSize: confirmed ? 22 : 20, margin: '12px 0 0',
                      color: confirmed ? 'var(--ink)' : 'var(--ink-3)' }}>{a.name}</h3>
                    <p style={{ margin: '6px 0 0', color: confirmed ? 'var(--ink-3)' : 'var(--muted)',
                      fontSize: 16 }}>{a.description}</p>
                  </div>
                );
              })}
            </div>
          )}

          <div style={{ marginTop: 34, display: 'flex', flexWrap: 'wrap', gap: 12 }}>
            <Link href="/schedule" className="btn btn-primary"
              style={{ padding: '16px 28px', fontSize: 17, minHeight: 54, textDecoration: 'none' }}>
              Schedule a Repair
            </Link>
            <Link href="/contact" className="btn btn-ghost"
              style={{ padding: '16px 26px', fontSize: 17, minHeight: 54, textDecoration: 'none' }}>
              Ask about your area
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
