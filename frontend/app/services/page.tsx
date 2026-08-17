import { Suspense } from 'react';
import ServiceFilter from '../../components/ServiceFilter';
import { getAppliances } from '../../lib/server-api';

export const metadata = { title: 'Services — Desert Sun Appliance Repair' };

export default async function ServicesPage() {
  const appliances = await getAppliances();
  return (
    <Suspense fallback={<Skeleton />}>
      <ServiceFilter appliances={appliances} />
    </Suspense>
  );
}

function Skeleton() {
  return (
    <section style={{ background: 'var(--bg-alt)' }}>
      <div className="wrap" style={{ padding: 'clamp(44px,6vw,84px) var(--pad)' }}>
        <div className="skeleton" style={{ height: 18, width: 80 }} />
        <div className="skeleton" style={{ height: 60, width: '60%', marginTop: 16 }} />
        <div className="skeleton" style={{ height: 44, width: 340, marginTop: 30 }} />
      </div>
    </section>
  );
}
