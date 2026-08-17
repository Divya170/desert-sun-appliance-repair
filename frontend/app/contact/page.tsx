import ContactForm from '../../components/ContactForm';
import { getServiceAreas, getSettings } from '../../lib/server-api';

export const metadata = { title: 'Contact — Desert Sun Appliance Repair' };

export default async function ContactPage() {
  const [settings, areas] = await Promise.all([getSettings(), getServiceAreas()]);
  const confirmed = areas.filter((a) => a.status === 'confirmed').map((a) => a.name);

  const details = [
    { label: 'Phone', value: settings.phone || '[Phone number]', note: 'Tap to call once supplied.' },
    { label: 'Email', value: settings.email || '[Email address]', note: 'We reply during business hours.' },
    { label: 'Business hours', value: settings.businessHours || '[Business hours]', note: '[Days and times to be supplied.]' },
    { label: 'Service area', value: confirmed.join(' · ') || 'Phoenix, AZ', note: 'Check your address on the Service Areas page.' },
  ];

  return (
    <section style={{ padding: 'clamp(44px,6vw,84px) 0 clamp(56px,7vw,96px)' }}>
      <div className="wrap">
        <span className="eyebrow">Contact</span>
        <h1 style={{ fontWeight: 700, fontSize: 'clamp(36px,5.2vw,62px)', lineHeight: 1,
          letterSpacing: '-.03em', margin: '14px 0 0', maxWidth: '16ch' }}>
          Get in touch with Desert Sun.
        </h1>

        <div style={{ display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit,minmax(min(320px,100%),1fr))',
          gap: 'clamp(28px,4vw,56px)', marginTop: 44, alignItems: 'start' }}>
          <div>
            <div style={{ display: 'flex', flexDirection: 'column',
              borderTop: '1px solid var(--line)' }}>
              {details.map((d) => (
                <div key={d.label} style={{ padding: '20px 0', borderBottom: '1px solid var(--line)' }}>
                  <span style={{ fontSize: 12, fontWeight: 600, letterSpacing: '.14em',
                    textTransform: 'uppercase', color: 'var(--muted)' }}>{d.label}</span>
                  <p style={{ margin: '8px 0 0', fontFamily: 'var(--font-display)',
                    fontWeight: 600, fontSize: 19, color: 'var(--ink)' }}>{d.value}</p>
                  <p style={{ margin: '4px 0 0', fontSize: 15, color: 'var(--muted)' }}>{d.note}</p>
                </div>
              ))}
            </div>

            <div className="ph-grid" role="img" aria-label="Map of Phoenix, Arizona"
              style={{ aspectRatio: '16/9', borderRadius: 8, border: '1px solid var(--line)',
                position: 'relative', overflow: 'hidden', marginTop: 28 }}>
              <span style={{ position: 'absolute', left: '44%', top: '47%', width: 18, height: 18,
                borderRadius: '50%', background: 'var(--rust)',
                boxShadow: '0 0 0 8px rgba(196,80,27,.18)', display: 'block' }} />
              <span className="ph-caption" style={{ position: 'absolute', left: 14, bottom: 14,
                background: 'none' }}>map — phoenix, az</span>
            </div>
          </div>

          <div className="card" style={{ padding: 'clamp(24px,3vw,32px)' }}>
            <ContactForm />
          </div>
        </div>
      </div>
    </section>
  );
}
