import Link from 'next/link';
import FaqAccordion from '../../components/FaqAccordion';
import { getFaqs } from '../../lib/server-api';

export const metadata = { title: 'FAQ — Desert Sun Appliance Repair' };

export default async function FaqPage() {
  const faqs = await getFaqs();

  return (
    <>
      <section style={{ padding: 'clamp(44px,6vw,84px) 0 clamp(24px,3vw,40px)' }}>
        <div style={{ maxWidth: 860, margin: '0 auto', padding: '0 var(--pad)' }}>
          <span className="eyebrow">FAQ</span>
          <h1 style={{ fontWeight: 700, fontSize: 'clamp(36px,5.2vw,62px)', lineHeight: 1,
            letterSpacing: '-.03em', margin: '14px 0 0' }}>Questions, answered plainly.</h1>
          <p style={{ margin: '18px 0 0', fontSize: 19, color: '#4A423A', maxWidth: '52ch' }}>
            If something isn&apos;t covered here, send us the question with your repair request and
            we&apos;ll answer it directly.
          </p>
        </div>
      </section>

      <section style={{ padding: '0 0 clamp(48px,6vw,80px)' }}>
        <div style={{ maxWidth: 860, margin: '0 auto', padding: '0 var(--pad)' }}>
          <FaqAccordion faqs={faqs} />
          <div style={{ marginTop: 40, display: 'flex', flexWrap: 'wrap', gap: 12 }}>
            <Link href="/schedule" className="btn btn-primary btn-lg" style={{ textDecoration: 'none' }}>
              Schedule a Repair
            </Link>
            <Link href="/contact" className="btn btn-ghost btn-lg" style={{ textDecoration: 'none' }}>
              Ask a question
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
