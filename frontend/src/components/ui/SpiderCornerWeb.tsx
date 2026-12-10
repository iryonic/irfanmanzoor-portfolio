import { motion } from 'motion/react';
import { useId } from 'react';

type WebCorner = 'top-right' | 'top-left' | 'bottom-right' | 'bottom-left';

const CORNER_ROTATION: Record<WebCorner, number> = {
  'top-right': 0,
  'bottom-right': 90,
  'bottom-left': 180,
  'top-left': 270,
};

const SPOKE_ANGLES_DEG = [4, 22, 40, 58, 76, 88];
const RING_RADII = [64, 122, 184, 248, 306];

const SPOKE_LINES = SPOKE_ANGLES_DEG.map((deg) => {
  const rad = (deg * Math.PI) / 180;
  return {
    x2: (320 - Math.cos(rad) * 320).toFixed(1),
    y2: (Math.sin(rad) * 320).toFixed(1),
  };
});

const RING_ARCS = RING_RADII.map((r) => {
  const pts = SPOKE_ANGLES_DEG.map((deg) => {
    const rad = (deg * Math.PI) / 180;
    return {
      x: 320 - Math.cos(rad) * r,
      y: Math.sin(rad) * r,
    };
  });

  let d = `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const midX = (pts[i].x + pts[i + 1].x) * 0.5;
    const midY = (pts[i].y + pts[i + 1].y) * 0.5;
    // Slight inward sag toward the corner origin (320, 0) for authentic scalloped silk tension
    const cx = lerpCoord(midX, 320, 0.08);
    const cy = lerpCoord(midY, 0, 0.08);
    d += ` Q ${cx.toFixed(1)} ${cy.toFixed(1)} ${pts[i + 1].x.toFixed(1)} ${pts[i + 1].y.toFixed(1)}`;
  }
  return d;
});

function lerpCoord(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

export function SpiderCornerWeb({
  corner = 'top-right',
  className = '',
  autoDraw = false,
}: {
  corner?: WebCorner;
  className?: string;
  autoDraw?: boolean;
}) {
  const rotation = CORNER_ROTATION[corner];
  const uid = useId().replace(/:/g, '');
  const maskId = `web-fade-${corner}-${uid}`;

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none select-none ${className}`}
      style={{ transform: `rotate(${rotation}deg)` }}
    >
      <svg viewBox="0 0 320 320" fill="none" className="h-full w-full overflow-visible">
        <defs>
          <radialGradient id={maskId} cx="100%" cy="0%" r="100%">
            <stop offset="0%" stopColor="white" stopOpacity="1" />
            <stop offset="68%" stopColor="white" stopOpacity="0.85" />
            <stop offset="100%" stopColor="white" stopOpacity="0" />
          </radialGradient>
          <mask id={`${maskId}-mask`}>
            <rect width="320" height="320" fill={`url(#${maskId})`} />
          </mask>
        </defs>

        <g mask={`url(#${maskId}-mask)`}>
          {SPOKE_LINES.map((line, i) =>
            autoDraw ? (
              <motion.line
                key={`s-${i}`}
                x1="320"
                y1="0"
                x2={line.x2}
                y2={line.y2}
                stroke={i % 2 === 0 ? 'var(--accent)' : 'var(--text-primary)'}
                strokeWidth="1.25"
                strokeLinecap="round"
                initial={{ pathLength: 0, opacity: 0 }}
                animate={{ pathLength: 1, opacity: 1 }}
                transition={{ duration: 0.45, delay: i * 0.035, ease: [0.16, 1, 0.3, 1] }}
              />
            ) : (
              <line
                key={`s-${i}`}
                x1="320"
                y1="0"
                x2={line.x2}
                y2={line.y2}
                pathLength={1}
                strokeDasharray="1"
                strokeDashoffset="1"
                className="spider-web-stroke"
                stroke={i % 2 === 0 ? 'var(--accent)' : 'var(--text-primary)'}
                strokeWidth="1.2"
                strokeLinecap="round"
              />
            )
          )}

          {RING_ARCS.map((d, i) =>
            autoDraw ? (
              <motion.path
                key={`r-${i}`}
                d={d}
                stroke={i === RING_ARCS.length - 2 ? 'var(--accent)' : 'var(--accent-secondary, var(--accent))'}
                strokeWidth="1.15"
                strokeLinecap="round"
                initial={{ pathLength: 0, opacity: 0 }}
                animate={{ pathLength: 1, opacity: 1 }}
                transition={{ duration: 0.5, delay: 0.14 + i * 0.05, ease: [0.16, 1, 0.3, 1] }}
              />
            ) : (
              <path
                key={`r-${i}`}
                d={d}
                pathLength={1}
                strokeDasharray="1"
                strokeDashoffset="1"
                className="spider-web-stroke"
                stroke={i === RING_ARCS.length - 2 ? 'var(--accent)' : 'var(--accent-secondary, var(--accent))'}
                strokeWidth="1.15"
                strokeLinecap="round"
              />
            )
          )}
        </g>
      </svg>
    </div>
  );
}
