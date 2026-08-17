export default function Loading() {
  return (
    <div className="wrap" style={{ padding: 'clamp(40px,6vw,80px) var(--pad)' }}>
      <div className="skeleton" style={{ height: 20, width: 100 }} />
      <div className="skeleton" style={{ height: 56, width: '65%', marginTop: 18 }} />
      <div className="skeleton" style={{ height: 18, width: '85%', marginTop: 20 }} />
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(260px,1fr))',
        gap: 16, marginTop: 40 }}>
        {[0, 1, 2].map((i) => <div key={i} className="skeleton" style={{ height: 180 }} />)}
      </div>
    </div>
  );
}
