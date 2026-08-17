import Link from 'next/link';
import { getBlocks, getSettings } from '../../lib/server-api';

export const metadata = { title: 'About — Desert Sun Appliance Repair' };

export default async function AboutPage() {
  const [settings, values, technicians] = await Promise.all([
    getSettings(), getBlocks('values'), getBlocks('technicians'),
  ]);

  return (
    <>
      <section style={{ padding: 'clamp(44px,6vw,84px) 0 clamp(40px,5vw,64px)' }}>
        <div className="wrap" style={{ display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit,minmax(min(340px,100%),1fr))',
          gap: 'clamp(28px,4vw,60px)', alignItems: 'center' }}>
          <div>
            <span className="eyebrow">About</span>
            <h1 style={{ fontWeight: 700, fontSize: 'clamp(36px,5.2vw,64px)', lineHeight: 1,
              letterSpacing: '-.03em', margin: '14px 0 0', maxWidth: '16ch' }}>
              A {settings.city || 'Phoenix'} appliance repair business.
            </h1>
            <p style={{ margin: '20px 0 0', fontSize: 19, color: '#4A423A', maxWidth: '48ch' }}>
              {settings.businessName || 'Desert Sun Appliance Repair'} is operated by{' '}
              {settings.owner || 'Simon Caldwell'} and serves homes in {settings.city || 'Phoenix'},{' '}
              {settings.state || 'Arizona'}.
            </p>
          </div>
          <div className="ph" role="img" aria-label="Service van and tools outside a Phoenix home"
            style={{ aspectRatio: '3/2', borderRadius: 8, border: '1px solid var(--line)',
              display: 'flex', alignItems: 'flex-end', padding: 16 }}>
            <span className="ph-caption">photo — business / team · 3:2</span>
          </div>
        </div>
      </section>

      <section className="reveal" style={{ padding: 'clamp(40px,5vw,72px) 0',
        borderTop: '1px solid var(--line-2)' }}>
        <div className="wrap" style={{ display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit,minmax(min(300px,100%),1fr))',
          gap: 'clamp(28px,4vw,60px)' }}>
          <h2 style={{ fontWeight: 700, fontSize: 'clamp(24px,2.8vw,34px)',
            letterSpacing: '-.02em', margin: 0 }}>Our story</h2>
          <div style={{ maxWidth: '60ch' }}>
            <p style={{ margin: 0, fontSize: 18, color: 'var(--ink-3)' }}>{settings.aboutStoryOne}</p>
            {settings.aboutStoryTwo && (
              <p style={{ margin: '16px 0 0', fontSize: 18, color: 'var(--muted)' }}>
                {settings.aboutStoryTwo}
              </p>
            )}
          </div>
        </div>
      </section>

      {values.length > 0 && (
        <section className="reveal" style={{ padding: 'clamp(40px,5vw,72px) 0',
          borderTop: '1px solid var(--line-2)' }}>
          <div className="wrap" style={{ display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit,minmax(min(300px,100%),1fr))',
            gap: 'clamp(28px,4vw,60px)' }}>
            <h2 style={{ fontWeight: 700, fontSize: 'clamp(24px,2.8vw,34px)',
              letterSpacing: '-.02em', margin: 0 }}>How we work</h2>
            <div style={{ display: 'flex', flexDirection: 'column',
              borderTop: '1px solid var(--line)', maxWidth: '60ch' }}>
              {values.map((v) => (
                <div key={v.id} style={{ padding: '22px 0', borderBottom: '1px solid var(--line)' }}>
                  <h3 style={{ fontWeight: 600, fontSize: 19, margin: 0 }}>{v.title}</h3>
                  <p style={{ margin: '6px 0 0', color: 'var(--ink-3)', fontSize: 16 }}>{v.body}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="reveal" style={{ padding: 'clamp(40px,5vw,72px) 0 clamp(56px,7vw,96px)',
        borderTop: '1px solid var(--line-2)' }}>
        <div className="wrap">
          <h2 style={{ fontWeight: 700, fontSize: 'clamp(24px,2.8vw,34px)',
            letterSpacing: '-.02em', margin: '0 0 8px' }}>Technicians</h2>
          <p style={{ margin: '0 0 26px', color: 'var(--muted)', fontSize: 16 }}>
            {settings.technicianNote}
          </p>
          {technicians.length > 0 && (
            <div style={{ display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit,minmax(min(240px,100%),1fr))', gap: 16 }}>
              {technicians.map((t) => (
                <div key={t.id} style={{ border: '1px dashed #D3C5B2', borderRadius: 8,
                  padding: 20, background: 'var(--bg-card)' }}>
                  <div style={{ aspectRatio: '1/1', borderRadius: 6, background: '#F0E7DA',
                    backgroundImage: 'repeating-linear-gradient(135deg,rgba(34,31,28,.06) 0 10px,transparent 10px 20px)' }} />
                  <p style={{ margin: '14px 0 0', fontFamily: 'var(--font-display)',
                    fontWeight: 600, fontSize: 17 }}>{t.title}</p>
                  <p style={{ margin: '4px 0 0', color: 'var(--muted)', fontSize: 15 }}>{t.meta}</p>
                </div>
              ))}
            </div>
          )}
          <Link href="/schedule" className="btn btn-primary"
            style={{ marginTop: 34, padding: '16px 28px', fontSize: 17, minHeight: 54,
              textDecoration: 'none' }}>
            Schedule a Repair
          </Link>
        </div>
      </section>
    </>
  );
}
