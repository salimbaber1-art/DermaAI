export function Skeleton({ width = '100%', height = 20, borderRadius = 8, style = {} }) {
  return (
    <div style={{
      width, height, borderRadius,
      background: 'linear-gradient(90deg, var(--surface-3) 25%, var(--border) 50%, var(--surface-3) 75%)',
      backgroundSize: '200% 100%',
      animation: 'shimmer 1.5s infinite',
      ...style
    }} />
  );
}

export function CardSkeleton() {
  return (
    <div className="glass-card" style={{ padding: 24 }}>
      <div style={{ display: 'flex', gap: 12, marginBottom: 16 }}>
        <Skeleton width={48} height={48} borderRadius={12} />
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 8 }}>
          <Skeleton height={16} width="60%" />
          <Skeleton height={12} width="40%" />
        </div>
      </div>
      <Skeleton height={12} style={{ marginBottom: 8 }} />
      <Skeleton height={12} width="80%" style={{ marginBottom: 8 }} />
      <Skeleton height={12} width="60%" />
    </div>
  );
}

export function TableRowSkeleton() {
  return (
    <tr>
      {[48, 120, 100, 90, 80].map((w, i) => (
        <td key={i} style={{ padding: '14px 16px', borderTop: '1px solid var(--border)' }}>
          <Skeleton width={w} height={14} />
        </td>
      ))}
    </tr>
  );
}
