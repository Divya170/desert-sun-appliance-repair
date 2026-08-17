import { Suspense } from 'react';
import ScheduleForm from '../../components/ScheduleForm';
import { getAppliances, getSettings, getTimeSlots } from '../../lib/server-api';

export const metadata = { title: 'Schedule a repair — Desert Sun Appliance Repair' };

export default async function SchedulePage() {
  const [appliances, slots, settings] = await Promise.all([
    getAppliances(), getTimeSlots(), getSettings(),
  ]);
  const maxPhotos = Number(settings.maxPhotos) || 6;

  return (
    <Suspense fallback={<FormSkeleton />}>
      <ScheduleForm appliances={appliances} slots={slots} maxPhotos={maxPhotos} />
    </Suspense>
  );
}

function FormSkeleton() {
  return (
    <section style={{ padding: 'clamp(36px,5vw,64px) 0' }}>
      <div className="wrap" style={{ maxWidth: 860 }}>
        <div className="skeleton" style={{ height: 20, width: 90 }} />
        <div className="skeleton" style={{ height: 56, width: '70%', marginTop: 16 }} />
        <div className="skeleton" style={{ height: 18, width: '90%', marginTop: 20 }} />
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(260px,1fr))',
          gap: 18, marginTop: 40 }}>
          {[0, 1, 2, 3].map((i) => <div key={i} className="skeleton" style={{ height: 82 }} />)}
        </div>
      </div>
    </section>
  );
}
