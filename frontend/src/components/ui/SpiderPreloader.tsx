import { useEffect, useMemo, useRef, useState } from 'react';
import { useLenis } from '../../context/useLenis';
import { useTheme } from '../../context/useTheme';

interface SpiderPreloaderProps {
  brandMark?: string;
  fullName?: string;
  onRevealStart?: () => void;
  onComplete: () => void;
}

const COUNT_DURATION_MS = 1150;
const HOLD_AT_100_MS = 130;
const SPLIT_DURATION_MS = 680;

const PRELOADER_SPOKE_ANGLES = Array.from({ length: 12 }, (_, i) => (i * Math.PI) / 6);
const PRELOADER_RINGS = [76, 136, 202, 272, 344];

function buildWebRingPath(radius: number): string {
  const segs = PRELOADER_SPOKE_ANGLES.length;
  return PRELOADER_SPOKE_ANGLES.map((ang, i) => {
    const nextAng = PRELOADER_SPOKE_ANGLES[(i + 1) % segs];
    const midAng = i === segs - 1 ? ang + Math.PI / segs : (ang + nextAng) * 0.5;
    const x1 = (400 + Math.cos(ang) * radius).toFixed(1);
    const y1 = (400 + Math.sin(ang) * radius).toFixed(1);
    const cx = (400 + Math.cos(midAng) * radius * 0.89).toFixed(1);
    const cy = (400 + Math.sin(midAng) * radius * 0.89).toFixed(1);
    const x2 = (400 + Math.cos(nextAng) * radius).toFixed(1);
    const y2 = (400 + Math.sin(nextAng) * radius).toFixed(1);
    return `${i === 0 ? `M ${x1} ${y1}` : ''} Q ${cx} ${cy} ${x2} ${y2}`;
  }).join(' ');
}

const RING_PATHS = PRELOADER_RINGS.map(buildWebRingPath);

function SpiderSplitCanvas({
  countLabel,
  progress,
  splitting,
  isDark,
  brandMark,
  fullName,
  half,
}: {
  countLabel: string;
  progress: number;
  splitting: boolean;
  isDark: boolean;
  brandMark: string;
  fullName: string;
  half: 'top' | 'bottom';
}) {
  const primaryStroke = isDark ? '#EF2B3C' : '#D61F2C';
  const secondaryStroke = isDark ? '#F5F5F7' : '#1D4ED8';
  const ringDashOffset = Math.max(0, 1 - progress);
  const spokeDashOffset = Math.max(0, 1 - Math.min(1, progress * 1.25));

  return (
    <div
      className="relative h-[100dvh] w-full select-none"
      style={{
        transform: half === 'bottom' ? 'translate3d(0, -50dvh, 0)' : 'translate3d(0, 0, 0)',
        background: isDark
          ? 'radial-gradient(ellipse 75% 65% at 50% 50%, rgba(239, 43, 60, 0.12) 0%, rgba(7, 7, 9, 0.98) 60%, #030304 100%)'
          : 'radial-gradient(ellipse 75% 65% at 50% 50%, rgba(214, 31, 44, 0.08) 0%, rgba(29, 78, 216, 0.05) 38%, #F7F7F9 74%, #EAECEF 100%)',
      }}
    >
      {/* Centered radial spider-web blueprint weaving outward with count progress */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 flex items-center justify-center"
        style={{
          opacity: isDark ? 0.34 : 0.24,
          maskImage: 'radial-gradient(circle at 50% 50%, #000 32%, transparent 82%)',
          WebkitMaskImage: 'radial-gradient(circle at 50% 50%, #000 32%, transparent 82%)',
        }}
      >
        <svg viewBox="0 0 800 800" fill="none" className="h-[min(92vw,680px)] w-[min(92vw,680px)]">
          {PRELOADER_SPOKE_ANGLES.map((ang, i) => (
            <line
              key={`spoke-${i}`}
              x1="400"
              y1="400"
              x2={(400 + Math.cos(ang) * 400).toFixed(1)}
              y2={(400 + Math.sin(ang) * 400).toFixed(1)}
              pathLength={1}
              strokeDasharray="1"
              strokeDashoffset={spokeDashOffset}
              stroke={i % 3 === 0 ? primaryStroke : secondaryStroke}
              strokeWidth={i % 3 === 0 ? '1.6' : '1.15'}
              strokeOpacity={i % 3 === 0 ? 0.9 : 0.45}
            />
          ))}
          {RING_PATHS.map((d, i) => (
            <path
              key={`ring-${i}`}
              d={d}
              pathLength={1}
              strokeDasharray="1"
              strokeDashoffset={ringDashOffset}
              stroke={i % 2 === 1 ? primaryStroke : secondaryStroke}
              strokeWidth={i === RING_PATHS.length - 1 ? '1.5' : '1.2'}
              strokeOpacity={0.62}
            />
          ))}
        </svg>
      </div>

      {/* Corner editorial metadata */}
      <div className="pointer-events-none absolute inset-x-0 top-6 flex items-center justify-between px-5 sm:top-9 sm:px-10 lg:px-14">
        <span
          className="font-mono-meta text-[11px] uppercase tracking-[0.22em]"
          style={{ color: 'var(--text-muted)' }}
        >
          {brandMark}
        </span>
        <span
          className="font-mono-meta text-[11px] uppercase tracking-[0.2em]"
          style={{ color: primaryStroke }}
        >
          {fullName}
        </span>
      </div>

      <div className="pointer-events-none absolute inset-x-0 bottom-6 flex items-center justify-between px-5 sm:bottom-9 sm:px-10 lg:px-14">
        <span
          className="font-mono-meta text-[11px] uppercase tracking-[0.2em]"
          style={{ color: 'var(--text-muted)' }}
        >
          {splitting ? 'Stage Ready' : 'Spinning Silk Stage'}
        </span>
        <span
          className="font-mono-meta text-[11px] uppercase tracking-[0.2em]"
          style={{ color: isDark ? '#A1A1AA' : '#1D4ED8' }}
        >
          {Math.round(progress * 100)}%
        </span>
      </div>

      {/* Giant centered condensed counter sheared across the 50% horizontal seam */}
      <div className="pointer-events-none absolute inset-0 flex items-center justify-center px-4">
        <div className="relative flex items-baseline justify-center">
          {/* Subtle Spider-Verse chromatic echo while counting rapidly */}
          {!splitting && progress > 0.04 && progress < 0.995 && (
            <>
              <span
                aria-hidden="true"
                className="font-poster tabular-nums select-none text-[clamp(5.2rem,22vw,13.5rem)] leading-[0.82]"
                style={{
                  position: 'absolute',
                  color: primaryStroke,
                  opacity: isDark ? 0.55 : 0.42,
                  transform: 'translate3d(-3px, 0, 0)',
                }}
              >
                {countLabel}
              </span>
              <span
                aria-hidden="true"
                className="font-poster tabular-nums select-none text-[clamp(5.2rem,22vw,13.5rem)] leading-[0.82]"
                style={{
                  position: 'absolute',
                  color: isDark ? '#3B82F6' : '#1D4ED8',
                  opacity: isDark ? 0.45 : 0.36,
                  transform: 'translate3d(3px, 0, 0)',
                }}
              >
                {countLabel}
              </span>
            </>
          )}

          <span
            className="font-poster relative tabular-nums select-none text-[clamp(5.2rem,22vw,13.5rem)] leading-[0.82]"
            style={{ color: 'var(--text-primary)' }}
          >
            {countLabel}
          </span>
        </div>
      </div>
    </div>
  );
}

export function SpiderPreloader({
  brandMark = 'irfan.dev',
  fullName = 'Irfan Manzoor',
  onRevealStart,
  onComplete,
}: SpiderPreloaderProps) {
  const { theme } = useTheme();
  const { stop, start } = useLenis();
  const isDark = theme === 'dark';

  const [progress, setProgress] = useState(0);
  const [splitting, setSplitting] = useState(false);

  const onRevealStartRef = useRef(onRevealStart);
  const onCompleteRef = useRef(onComplete);

  useEffect(() => {
    onRevealStartRef.current = onRevealStart;
    onCompleteRef.current = onComplete;
  }, [onRevealStart, onComplete]);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) {
      onRevealStartRef.current?.();
      onCompleteRef.current();
      return;
    }

    stop();

    let rafId = 0;
    let holdTimer = 0;
    let doneTimer = 0;
    let cancelled = false;
    const startTime = performance.now();

    const step = (now: number) => {
      if (cancelled) return;
      const elapsed = now - startTime;
      const linear = Math.min(1, elapsed / COUNT_DURATION_MS);
      // Fast front-loaded acceleration easing that snaps decisively to 100
      const eased = 1 - Math.pow(1 - linear, 2.8);
      setProgress(eased);

      if (linear < 1) {
        rafId = requestAnimationFrame(step);
      } else {
        setProgress(1);
        holdTimer = window.setTimeout(() => {
          if (cancelled) return;
          setSplitting(true);
          start();
          onRevealStartRef.current?.();

          doneTimer = window.setTimeout(() => {
            if (cancelled) return;
            onCompleteRef.current();
          }, SPLIT_DURATION_MS + 40);
        }, HOLD_AT_100_MS);
      }
    };

    rafId = requestAnimationFrame(step);

    return () => {
      cancelled = true;
      cancelAnimationFrame(rafId);
      window.clearTimeout(holdTimer);
      window.clearTimeout(doneTimer);
      start();
    };
  }, [stop, start]);

  const countValue = Math.min(100, Math.round(progress * 100));
  const countLabel = useMemo(() => String(countValue).padStart(2, '0'), [countValue]);

  const panelEase = 'transform 680ms cubic-bezier(0.77, 0, 0.175, 1)';
  const seamAccent = isDark ? '#EF2B3C' : '#D61F2C';

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label={`Loading portfolio ${countValue} percent`}
      className={`fixed inset-0 z-[100] overflow-hidden ${splitting ? 'pointer-events-none' : 'pointer-events-auto'}`}
    >
      {/* TOP CURTAIN HALF (slices upward on 100) */}
      <div
        className="absolute inset-x-0 top-0 h-[calc(50dvh+1px)] overflow-hidden will-change-transform"
        style={{
          transform: splitting ? 'translate3d(0, -102%, 0)' : 'translate3d(0, 0, 0)',
          transition: panelEase,
          borderBottom: `1.5px solid ${splitting ? seamAccent : 'transparent'}`,
          boxShadow: splitting
            ? `0 10px 30px ${isDark ? 'rgba(239, 43, 60, 0.25)' : 'rgba(214, 31, 44, 0.18)'}`
            : 'none',
        }}
      >
        <SpiderSplitCanvas
          half="top"
          countLabel={countLabel}
          progress={progress}
          splitting={splitting}
          isDark={isDark}
          brandMark={brandMark}
          fullName={fullName}
        />
      </div>

      {/* BOTTOM CURTAIN HALF (slices downward on 100) */}
      <div
        className="absolute inset-x-0 bottom-0 h-[calc(50dvh+1px)] overflow-hidden will-change-transform"
        style={{
          transform: splitting ? 'translate3d(0, 102%, 0)' : 'translate3d(0, 0, 0)',
          transition: panelEase,
          borderTop: `1.5px solid ${splitting ? seamAccent : 'transparent'}`,
          boxShadow: splitting
            ? `0 -10px 30px ${isDark ? 'rgba(239, 43, 60, 0.25)' : 'rgba(214, 31, 44, 0.18)'}`
            : 'none',
        }}
      >
        <SpiderSplitCanvas
          half="bottom"
          countLabel={countLabel}
          progress={progress}
          splitting={splitting}
          isDark={isDark}
          brandMark={brandMark}
          fullName={fullName}
        />
      </div>

      {/* Center silk tension strand & spider reticle that draws toward 100 and vanishes on split */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-1/2 z-10 -translate-y-1/2 transition-opacity duration-150"
        style={{ opacity: splitting ? 0 : 1 }}
      >
        <div
          className="h-[1.5px] w-full origin-center"
          style={{
            background: `linear-gradient(90deg, transparent 0%, ${seamAccent} 22%, ${isDark ? '#F5F5F7' : '#1D4ED8'} 50%, ${seamAccent} 78%, transparent 100%)`,
            transform: `scaleX(${Math.max(0.06, progress).toFixed(4)})`,
            opacity: 0.42 + progress * 0.55,
          }}
        />
        <span
          className="absolute left-1/2 top-1/2 h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rotate-45 border"
          style={{
            backgroundColor: 'var(--bg-page)',
            borderColor: seamAccent,
            boxShadow: `0 0 12px ${seamAccent}`,
            transform: `translate(-50%, -50%) rotate(45deg) scale(${(0.75 + progress * 0.45).toFixed(3)})`,
          }}
        />
      </div>
    </div>
  );
}
