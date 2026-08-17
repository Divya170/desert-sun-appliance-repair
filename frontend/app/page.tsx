import Link from 'next/link';
import ApplianceTabs from '../components/ApplianceTabs';
import { getAppliances, getBlocks, getSettings, getTestimonials } from '../lib/server-api';

export default async function HomePage() {
  const [settings, appliances, highlights, process, testimonials] = await Promise.all([
    getSettings(),
    getAppliances(),
    getBlocks('highlights'),
    getBlocks('process'),
    getTestimonials(),
  ]);

  const featured = appliances.find((a) => a.isFeatured) || appliances[0];
  const rest = appliances.filter((a) => a.id !== featured?.id);
  const phone = settings.phone || '[Phone number]';

  return (
    <>
      {/* ---------- Hero ---------- */}
      <section style={{ padding: 'clamp(36px,6vw,72px) 0 clamp(48px,7vw,90px)' }}>
        <div className="wrap" style={{ display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit,minmax(min(430px,100%),1fr))',
          gap: 'clamp(32px,5vw,64px)', alignItems: 'center' }}>
          <div>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontSize: 12,
              fontWeight: 600, letterSpacing: '.14em', textTransform: 'uppercase',
              color: 'var(--rust-dark)', background: 'var(--rust-tint)', borderRadius: 3, padding: '7px 11px' }}>
              <span style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--rust)', display: 'block' }} />
              {settings.city || 'Phoenix'}, {settings.state || 'Arizona'}
            </span>
            <h1 style={{ fontFamily: 'var(--font-display)', fontWeight: 700,
              fontSize: 'clamp(40px,6.6vw,78px)', lineHeight: .98, letterSpacing: '-.032em',
              margin: '22px 0 0', color: 'var(--ink)' }}>
              {settings.tagline || 'Reliable appliance repair in Phoenix.'}
            </h1>
            <p style={{ fontSize: 'clamp(17px,1.4vw,20px)', lineHeight: 1.55, color: 'var(--ink-3)',
              maxWidth: '52ch', margin: '22px 0 0' }}>
              {settings.heroSubtitle}
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, marginTop: 32 }}>
              <Link href="/schedule" className="btn btn-primary btn-lg" style={{ textDecoration: 'none' }}>
                Schedule a Repair
              </Link>
              <Link href="/contact" className="btn btn-ghost btn-lg" style={{ textDecoration: 'none' }}>
                Call {phone}
              </Link>
            </div>
            <p style={{ fontSize: 14, color: 'var(--muted)', margin: '18px 0 0' }}>
              Requests are reviewed by our team — we confirm the appointment with you directly.
            </p>
          </div>

          <div style={{ position: 'relative' }}>
            <div style={{ position: 'relative', width: '100%', height: 'clamp(340px,42vw,560px)',
              borderRadius: 8, overflow: 'hidden', background: '#E9DDCC', border: '1px solid var(--line)' }}>
              <div className="ph" role="img" aria-label="Technician inspecting a refrigerator in a Phoenix home"
                style={{ position: 'absolute', inset: 0, animation: 'dsPan 24s ease-in-out infinite alternate' }} />
              <span className="ph-caption" style={{ position: 'absolute', right: 14, top: 14 }}>
                photo — technician at work · 4:5
              </span>
            </div>
            <div style={{ position: 'absolute', left: 'clamp(-8px,-1vw,0px)', bottom: 'clamp(-18px,-2vw,-10px)',
              background: 'var(--bg)', border: '1px solid var(--line)', borderRadius: 6, padding: '16px 18px',
              boxShadow: '0 12px 30px -18px rgba(34,31,28,.4)', maxWidth: 260 }}>
              <span style={{ fontSize: 11, fontWeight: 600, letterSpacing: '.14em',
                textTransform: 'uppercase', color: 'var(--muted)' }}>We service</span>
              <p style={{ margin: '7px 0 0', fontFamily: 'var(--font-display)', fontWeight: 600,
                fontSize: 16, lineHeight: 1.35, color: 'var(--ink)' }}>
                {appliances.map((a) => a.name).join(' · ') || 'Appliance repair'}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ---------- Highlights strip ---------- */}
      {highlights.length > 0 && (
        <section style={{ background: 'var(--bg-alt)', borderTop: '1px solid #E9DFD1',
          borderBottom: '1px solid #E9DFD1' }}>
          <div className="wrap" style={{ padding: '22px var(--pad)', display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit,minmax(210px,1fr))', gap: '18px 32px' }}>
            {highlights.map((h) => (
              <span key={h.id} style={{ fontSize: 15, color: 'var(--ink-2)' }}>
                <strong style={{ fontFamily: 'var(--font-display)', color: 'var(--ink)' }}>{h.title}</strong>
                <br /><span style={{ color: 'var(--muted)' }}>{h.body}</span>
              </span>
            ))}
          </div>
        </section>
      )}

      {/* ---------- Service cards ---------- */}
      <section className="reveal" style={{ padding: 'clamp(64px,9vw,116px) 0 clamp(20px,3vw,32px)' }}>
        <div className="wrap">
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'flex-end',
            justifyContent: 'space-between', gap: 20, marginBottom: 'clamp(28px,4vw,44px)' }}>
            <div>
              <span className="eyebrow">What&apos;s broken?</span>
              <h2 style={{ fontWeight: 700, fontSize: 'clamp(30px,4.2vw,50px)', lineHeight: 1.05,
                letterSpacing: '-.025em', margin: '12px 0 0', maxWidth: '16ch' }}>
                Find your appliance, start the request.
              </h2>
            </div>
            <Link href="/services" style={{ background: 'none', border: 'none',
              borderBottom: '2px solid var(--rust)', padding: '8px 2px', fontWeight: 600,
              fontSize: 16, color: 'var(--rust-dark)', textDecoration: 'none' }}>
              All services →
            </Link>
          </div>

          {appliances.length === 0 ? (
            <div style={{ border: '1px dashed var(--line-dash)', borderRadius: 8, padding: 40,
              textAlign: 'center', color: 'var(--muted)' }}>
              Service categories are being updated. Please check back shortly.
            </div>
          ) : (
            <div style={{ display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit,minmax(min(300px,100%),1fr))', gap: 16 }}>
              {featured && (
                <article style={{ gridColumn: 'span 2', minWidth: 0, display: 'flex',
                  flexDirection: 'column', border: '1px solid var(--line)', borderRadius: 8,
                  overflow: 'hidden', background: '#fff' }}>
                  <div className="ph" role="img" aria-label={`${featured.name} being serviced`}
                    style={{ height: 'clamp(190px,22vw,280px)', display: 'flex',
                      alignItems: 'flex-end', padding: 14 }}>
                    <span className="ph-caption">{featured.photoCaption}</span>
                  </div>
                  <div style={{ padding: '26px 26px 28px', display: 'flex', flexDirection: 'column', flex: 1 }}>
                    <h3 style={{ fontWeight: 600, fontSize: 26, letterSpacing: '-.015em', margin: 0 }}>
                      {featured.name} repair
                    </h3>
                    <p style={{ margin: '10px 0 0', color: 'var(--ink-3)', maxWidth: '46ch' }}>
                      {featured.shortDescription || featured.description}
                    </p>
                    <Link href={`/schedule?appliance=${encodeURIComponent(featured.name)}`}
                      className="btn btn-primary"
                      style={{ alignSelf: 'flex-start', marginTop: 20, textDecoration: 'none' }}>
                      Schedule a Repair
                    </Link>
                  </div>
                </article>
              )}

              {rest.map((a) => (
                <article key={a.id} style={{ minWidth: 0, display: 'flex', flexDirection: 'column',
                  border: '1px solid var(--line)', borderRadius: 8, padding: 24, background: 'var(--bg)' }}>
                  <span style={{ width: 38, height: 38, borderRadius: 4, background: 'var(--bg-alt)',
                    border: '1px solid var(--line)', display: 'grid', placeItems: 'center' }}>
                    <span style={{ width: 14, height: 14, borderRadius: '50%',
                      border: '3px solid var(--rust)', display: 'block' }} />
                  </span>
                  <h3 style={{ fontWeight: 600, fontSize: 21, margin: '18px 0 0' }}>{a.name} repair</h3>
                  <p style={{ margin: '8px 0 0', color: 'var(--ink-3)', fontSize: 16, flex: 1 }}>
                    {a.shortDescription || a.description}
                  </p>
                  <Link href={`/schedule?appliance=${encodeURIComponent(a.name)}`} className="btn-link"
                    style={{ alignSelf: 'flex-start', marginTop: 18, textDecoration: 'none' }}>
                    Request service →
                  </Link>
                </article>
              ))}

              <article style={{ minWidth: 0, display: 'flex', flexDirection: 'column',
                justifyContent: 'space-between', border: '1px dashed var(--line-dash)',
                borderRadius: 8, padding: 24, background: 'var(--bg-alt)' }}>
                <div>
                  <h3 style={{ fontWeight: 600, fontSize: 21, margin: 0 }}>Another appliance?</h3>
                  <p style={{ margin: '8px 0 0', color: 'var(--ink-3)', fontSize: 16 }}>
                    Tell us what you have and we&apos;ll let you know whether we can help.
                  </p>
                </div>
                <Link href="/contact" className="btn-link"
                  style={{ alignSelf: 'flex-start', marginTop: 18, textDecoration: 'none',
                    borderBottomColor: '#D8C6AE' }}>
                  Ask about it →
                </Link>
              </article>
            </div>
          )}
        </div>
      </section>

      {/* ---------- Appliance tabs ---------- */}
      <section className="reveal" style={{ padding: 'clamp(48px,7vw,96px) 0' }}>
        <div className="wrap">
          <span className="eyebrow">Appliances serviced</span>
          <h2 style={{ fontWeight: 700, fontSize: 'clamp(28px,3.6vw,44px)', lineHeight: 1.06,
            letterSpacing: '-.025em', margin: '12px 0 8px' }}>
            Select an appliance to see what we look at.
          </h2>
          <div style={{ marginTop: 32 }}>
            <ApplianceTabs appliances={appliances} />
          </div>
        </div>
      </section>

      {/* ---------- Process ---------- */}
      {process.length > 0 && (
        <section className="reveal" style={{ padding: 'clamp(48px,7vw,96px) 0',
          borderTop: '1px solid var(--line-2)' }}>
          <div className="wrap">
            <span className="eyebrow">How it works</span>
            <h2 style={{ fontWeight: 700, fontSize: 'clamp(28px,3.8vw,46px)', lineHeight: 1.04,
              letterSpacing: '-.025em', margin: '12px 0 0', maxWidth: '18ch' }}>
              From broken appliance to booked repair.
            </h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(min(240px,100%),1fr))',
              gap: 20, marginTop: 44 }}>
              {process.map((step) => (
                <div key={step.id} style={{ borderTop: '2px solid var(--rust)', paddingTop: 18 }}>
                  <span style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 13,
                    letterSpacing: '.1em', color: 'var(--rust)' }}>{step.meta}</span>
                  <h3 style={{ fontWeight: 600, fontSize: 19, margin: '10px 0 0' }}>{step.title}</h3>
                  <p style={{ margin: '8px 0 0', color: 'var(--ink-3)', fontSize: 16 }}>{step.body}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ---------- Testimonials ---------- */}
      {testimonials.length > 0 && (
        <section className="reveal" style={{ padding: '0 0 clamp(56px,8vw,100px)' }}>
          <div className="wrap">
            <span className="eyebrow">What customers say</span>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(min(280px,100%),1fr))',
              gap: 16, marginTop: 24 }}>
              {testimonials.map((t) => (
                <blockquote key={t.id} style={{ margin: 0, border: '1px solid var(--line)',
                  borderRadius: 8, background: 'var(--bg-card)', padding: 26 }}>
                  <p style={{ margin: 0, fontSize: 18, lineHeight: 1.5, color: 'var(--ink-2)' }}>
                    &ldquo;{t.quote}&rdquo;
                  </p>
                  <footer style={{ marginTop: 20, paddingTop: 16, borderTop: '1px solid #EFE6D9',
                    fontSize: 14, color: 'var(--muted)' }}>
                    {t.author} · {t.source}
                  </footer>
                </blockquote>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ---------- Closing CTA ---------- */}
      <section style={{ background: 'linear-gradient(180deg,#F3EBE1,#EADCC8)' }}>
        <div className="wrap" style={{ padding: 'clamp(56px,8vw,104px) var(--pad)', display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit,minmax(min(320px,100%),1fr))', gap: 36, alignItems: 'center' }}>
          <div>
            <h2 style={{ fontWeight: 700, fontSize: 'clamp(30px,4.4vw,54px)', lineHeight: 1.02,
              letterSpacing: '-.03em', margin: 0, maxWidth: '15ch' }}>
              Tell us what&apos;s wrong.
            </h2>
            <p style={{ margin: '18px 0 0', fontSize: 19, color: '#4A423A', maxWidth: '44ch' }}>
              Send the appliance details and a photo, and pick the appointment window you&apos;d prefer.
              We&apos;ll take it from there.
            </p>
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 14 }}>
            <Link href="/schedule" className="btn btn-primary btn-xl" style={{ textDecoration: 'none' }}>
              Schedule a Repair
            </Link>
            <Link href="/contact" className="btn btn-xl"
              style={{ background: 'var(--bg)', border: '1px solid var(--line-dash)',
                textDecoration: 'none', color: 'var(--ink)' }}>
              Call {phone}
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
