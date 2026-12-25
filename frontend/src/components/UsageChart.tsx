import { TrendingUp } from 'lucide-react';
import { formatBytes } from '../api';
import type { UsageStats } from '../types';

/** Lightweight inline SVG area chart showing tenant storage consumption over time. */
export function UsageChart({ usage }: { usage: UsageStats }) {
  const points = usage.history.length > 0
    ? usage.history
    : [{ action: 'start', fileName: null, usedBytes: 0, createdAt: new Date().toISOString() }];

  const width = 520;
  const height = 165;
  const padX = 42;
  const padY = 18;
  const innerW = width - padX * 2;
  const innerH = height - padY * 2;

  const maxY = Math.max(
    usage.quota_bytes * 0.25,
    ...points.map((p) => p.usedBytes * 1.15)
  );

  const coords = points.map((p, idx) => {
    const x = points.length === 1 ? padX + innerW / 2 : padX + (idx / (points.length - 1)) * innerW;
    const y = padY + innerH - (p.usedBytes / maxY) * innerH;
    return { x, y, ...p };
  });

  const linePath = coords.map((c, i) => `${i === 0 ? 'M' : 'L'} ${c.x.toFixed(1)} ${c.y.toFixed(1)}`).join(' ');
  const areaPath =
    coords.length > 1
      ? `${linePath} L ${coords[coords.length - 1].x.toFixed(1)} ${(padY + innerH).toFixed(1)} L ${coords[0].x.toFixed(1)} ${(padY + innerH).toFixed(1)} Z`
      : '';

  return (
    <section className="card">
      <h2 className="card-title">
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
          <TrendingUp size={16} color="#059669" /> Usage Over Time
        </span>
        <span className="tag">{points.length} snapshot{points.length === 1 ? '' : 's'}</span>
      </h2>

      <svg viewBox={`0 0 ${width} ${height}`} style={{ width: '100%', height: 'auto', display: 'block' }}>
        <defs>
          <linearGradient id="usageGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#2563eb" stopOpacity="0.28" />
            <stop offset="100%" stopColor="#2563eb" stopOpacity="0.02" />
          </linearGradient>
        </defs>

        {/* Horizontal guide lines */}
        {[0, 0.5, 1].map((ratio) => {
          const y = padY + innerH - ratio * innerH;
          return (
            <g key={ratio}>
              <line x1={padX} y1={y} x2={width - padX} y2={y} stroke="#e2e8f0" strokeDasharray="4 4" />
              <text x={padX - 6} y={y + 4} textAnchor="end" fontSize="10" fill="#64748b">
                {formatBytes(Math.round(maxY * ratio))}
              </text>
            </g>
          );
        })}

        {areaPath && <path d={areaPath} fill="url(#usageGrad)" />}
        {coords.length > 1 && (
          <path d={linePath} fill="none" stroke="#2563eb" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        )}

        {coords.map((c, idx) => (
          <circle key={idx} cx={c.x} cy={c.y} r="3.5" fill="#2563eb" stroke="#ffffff" strokeWidth="1.5">
            <title>{`${c.action}${c.fileName ? ` · ${c.fileName}` : ''}: ${formatBytes(c.usedBytes)}`}</title>
          </circle>
        ))}
      </svg>

      <p style={{ margin: '6px 0 0', fontSize: '0.77rem', color: '#64748b' }}>
        Tracks unique stored bytes per tenant after each upload, version restore, or delete.
      </p>
    </section>
  );
}
