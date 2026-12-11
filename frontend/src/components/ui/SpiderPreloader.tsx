import gsap from 'gsap';
import { useEffect, useLayoutEffect, useRef } from 'react';
import { useLenis } from '../../context/useLenis';
import { useTheme } from '../../context/useTheme';

interface SpiderPreloaderProps {
  brandMark?: string;
  fullName?: string;
  primaryImageSrc?: string;
  onRevealStart?: () => void;
  onComplete: () => void;
}

const PRELOADER_SPOKE_ANGLES = Array.from({ length: 12 }, (_, i) => (i * Math.PI) / 6);
const PRELOADER_RINGS = [74, 134, 198, 266, 338];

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

function SpiderSplitPanelContent({
  half,
  isDark,
  brandMark,
  fullName,
  innerRef,
  hundredsRef,
  tensRef,
  onesRef,
  pctRef,
  statusRef,
  webGroupRef,
}: {
  half: 'top' | 'bottom';
  isDark: boolean;
  brandMark: string;
  fullName: string;
  innerRef: React.RefObject<HTMLDivElement | null>;
  hundredsRef: React.RefObject<HTMLSpanElement | null>;
  tensRef: React.RefObject<HTMLSpanElement | null>;
  onesRef: React.RefObject<HTMLSpanElement | null>;
  pctRef: React.RefObject<HTMLSpanElement | null>;
  statusRef: React.RefObject<HTMLSpanElement | null>;
  webGroupRef: React.RefObject<HTMLDivElement | null>;
}) {
  const primaryAccent = isDark ? '#EF2B3C' : '#D61F2C';
  const secondaryStroke = isDark ? '#F5F5F7' : '#1D4ED8';
  const solidBase = isDark ? '#030304' : '#F7F7F9';

  return (
    <div
      ref={innerRef}
      className={`absolute inset-x-0 h-[100dvh] w-full select-none will-change-transform ${half === 'top' ? 'top-0' : 'bottom-0'}`}
      style={{
        backgroundColor: solidBase,
        backgroundImage: isDark
          ? 'radial-gradient(ellipse 72% 62% at 50% 50%, rgba(239, 43, 60, 0.14) 0%, rgba(7, 7, 9, 0.97) 58%, #030304 100%)'
          : 'radial-gradient(ellipse 72% 62% at 50% 50%, rgba(214, 31, 44, 0.085) 0%, rgba(29, 78, 216, 0.055) 40%, #F7F7F9 76%, #EAECEF 100%)',
      }}
    >
      {/* Centered GPU-scaled Spider-Man radial web */}
      <div
        ref={webGroupRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 flex items-center justify-center will-change-transform"
        style={{
          opacity: isDark ? 0.18 : 0.13,
          transform: 'scale(0.92)',
          maskImage: 'radial-gradient(circle at 50% 50%, #000 32%, transparent 80%)',
          WebkitMaskImage: 'radial-gradient(circle at 50% 50%, #000 32%, transparent 80%)',
        }}
      >
        <svg viewBox="0 0 800 800" fill="none" className="h-[min(90vw,660px)] w-[min(90vw,660px)]">
          {PRELOADER_SPOKE_ANGLES.map((ang, i) => (
            <line
              key={`spoke-${i}`}
              x1="400"
              y1="400"
              x2={(400 + Math.cos(ang) * 400).toFixed(1)}
              y2={(400 + Math.sin(ang) * 400).toFixed(1)}
              stroke={i % 3 === 0 ? primaryAccent : secondaryStroke}
              strokeWidth={i % 3 === 0 ? '1.5' : '1.15'}
              strokeOpacity={i % 3 === 0 ? 0.9 : 0.42}
            />
          ))}
          {RING_PATHS.map((d, i) => (
            <path
              key={`ring-${i}`}
              d={d}
              stroke={i % 2 === 1 ? primaryAccent : secondaryStroke}
              strokeWidth={i === RING_PATHS.length - 1 ? '1.45' : '1.15'}
              strokeOpacity={0.58}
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
          style={{ color: primaryAccent }}
        >
          {fullName}
        </span>
      </div>

      <div className="pointer-events-none absolute inset-x-0 bottom-6 flex items-center justify-between px-5 sm:bottom-9 sm:px-10 lg:px-14">
        <span
          ref={statusRef}
          className="font-mono-meta text-[11px] uppercase tracking-[0.2em]"
          style={{ color: 'var(--text-muted)' }}
        >
          Calibrating Web
        </span>
        <span
          ref={pctRef}
          className="font-mono-meta tabular-nums text-[11px] uppercase tracking-[0.2em]"
          style={{ color: isDark ? '#A1A1AA' : '#1D4ED8' }}
        >
          00%
        </span>
      </div>

      {/* Fixed-slot condensed counter — zero horizontal digit wobble across 00 -> 100 */}
      <div className="pointer-events-none absolute inset-0 flex items-center justify-center px-4">
        <div
          className="font-poster relative flex items-baseline justify-center select-none text-[clamp(5.2rem,22vw,13.5rem)] leading-[0.82]"
          style={{ color: isDark ? '#F5F5F7' : '#0B1120' }}
        >
          <span
            ref={hundredsRef}
            className="hidden w-[0.44em] text-center"
            style={{ color: primaryAccent }}
          >
            1
          </span>
          <span ref={tensRef} className="inline-block w-[0.52em] text-center">
            0
          </span>
          <span ref={onesRef} className="inline-block w-[0.52em] text-center">
            0
          </span>
        </div>
      </div>
    </div>
  );
}

export function SpiderPreloader({
  brandMark = 'irfan.dev',
  fullName = 'Irfan Manzoor',
  primaryImageSrc,
  onRevealStart,
  onComplete,
}: SpiderPreloaderProps) {
  const { theme } = useTheme();
  const { stop, start } = useLenis();
  const isDark = theme === 'dark';

  const topCurtainRef = useRef<HTMLDivElement>(null);
  const bottomCurtainRef = useRef<HTMLDivElement>(null);
  const topInnerRef = useRef<HTMLDivElement>(null);
  const bottomInnerRef = useRef<HTMLDivElement>(null);
  const seamWrapRef = useRef<HTMLDivElement>(null);
  const seamBarRef = useRef<HTMLDivElement>(null);
  const seamReticleRef = useRef<HTMLSpanElement>(null);

  const topHundredsRef = useRef<HTMLSpanElement>(null);
  const topTensRef = useRef<HTMLSpanElement>(null);
  const topOnesRef = useRef<HTMLSpanElement>(null);
  const topPctRef = useRef<HTMLSpanElement>(null);
  const topStatusRef = useRef<HTMLSpanElement>(null);
  const topWebRef = useRef<HTMLDivElement>(null);

  const bottomHundredsRef = useRef<HTMLSpanElement>(null);
  const bottomTensRef = useRef<HTMLSpanElement>(null);
  const bottomOnesRef = useRef<HTMLSpanElement>(null);
  const bottomPctRef = useRef<HTMLSpanElement>(null);
  const bottomStatusRef = useRef<HTMLSpanElement>(null);
  const bottomWebRef = useRef<HTMLDivElement>(null);

  const rootRef = useRef<HTMLDivElement>(null);
  const initialImageSrcRef = useRef(primaryImageSrc);
  const isDarkRef = useRef(isDark);
  const onRevealStartRef = useRef(onRevealStart);
  const onCompleteRef = useRef(onComplete);

  useEffect(() => {
    isDarkRef.current = isDark;
  }, [isDark]);

  useEffect(() => {
    onRevealStartRef.current = onRevealStart;
    onCompleteRef.current = onComplete;
  }, [onRevealStart, onComplete]);

  // Swap out static boot shield seamlessly once preloader DOM mounts
  useLayoutEffect(() => {
    document.getElementById('boot-curtain')?.remove();
  }, []);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) {
      document.documentElement.classList.remove('is-preloading');
      onRevealStartRef.current?.();
      onCompleteRef.current();
      return;
    }

    stop();

    let cancelled = false;
    let lastShownInt = -1;
    let tweenDone = false;
    let assetsReady = false;
    let splitStarted = false;
    let mainTween: gsap.core.Tween | null = null;
    let splitTl: gsap.core.Timeline | null = null;

    const topCurtain = topCurtainRef.current;
    const bottomCurtain = bottomCurtainRef.current;
    const topInner = topInnerRef.current;
    const bottomInner = bottomInnerRef.current;
    const seamWrap = seamWrapRef.current;
    const seamBar = seamBarRef.current;
    const seamReticle = seamReticleRef.current;

    const progressState = { value: 0 };

    const updateVisuals = (rawVal: number) => {
      const darkNow = isDarkRef.current;
      const clamped = Math.max(0, Math.min(100, rawVal));
      const intVal = Math.min(100, Math.floor(clamped + 0.0001));
      const ratio = clamped / 100;

      if (intVal !== lastShownInt) {
        lastShownInt = intVal;
        const is100 = intVal >= 100;
        const tensChar = is100 ? '0' : String(Math.floor(intVal / 10));
        const onesChar = is100 ? '0' : String(intVal % 10);
        const pctLabel = `${String(intVal).padStart(2, '0')}%`;

        if (topHundredsRef.current) {
          topHundredsRef.current.style.display = is100 ? 'inline-block' : 'none';
        }
        if (bottomHundredsRef.current) {
          bottomHundredsRef.current.style.display = is100 ? 'inline-block' : 'none';
        }
        if (topTensRef.current) topTensRef.current.textContent = tensChar;
        if (topOnesRef.current) topOnesRef.current.textContent = onesChar;
        if (bottomTensRef.current) bottomTensRef.current.textContent = tensChar;
        if (bottomOnesRef.current) bottomOnesRef.current.textContent = onesChar;

        if (topPctRef.current) topPctRef.current.textContent = pctLabel;
        if (bottomPctRef.current) bottomPctRef.current.textContent = pctLabel;
      }

      if (seamBar) {
        seamBar.style.transform = `scaleX(${Math.max(0.02, ratio).toFixed(4)})`;
      }
      if (seamReticle) {
        const rot = 45 + ratio * 180;
        const sc = 0.72 + ratio * 0.42;
        seamReticle.style.transform = `translate3d(-50%, -50%, 0) rotate(${rot.toFixed(1)}deg) scale(${sc.toFixed(3)})`;
      }

      const webScale = (0.92 + ratio * 0.1).toFixed(4);
      const webOp = ((darkNow ? 0.17 : 0.12) + ratio * (darkNow ? 0.14 : 0.11)).toFixed(3);
      if (topWebRef.current) {
        topWebRef.current.style.transform = `scale(${webScale})`;
        topWebRef.current.style.opacity = webOp;
      }
      if (bottomWebRef.current) {
        bottomWebRef.current.style.transform = `scale(${webScale})`;
        bottomWebRef.current.style.opacity = webOp;
      }
    };

    const trySplit = () => {
      if (cancelled || splitStarted || !tweenDone || !assetsReady) return;
      splitStarted = true;

      const darkNow = isDarkRef.current;
      const seamAccent = darkNow ? '#EF2B3C' : '#D61F2C';

      if (topStatusRef.current) topStatusRef.current.textContent = 'Stage Ready';
      if (bottomStatusRef.current) bottomStatusRef.current.textContent = 'Stage Ready';

      // Pre-warm and reveal underlying page cleanly while opaque curtains are STILL shut for 0.18s
      onRevealStartRef.current?.();

      splitTl = gsap.timeline({
        onComplete: () => {
          if (cancelled) return;
          document.documentElement.classList.remove('is-preloading');
          start();
          onCompleteRef.current();
        },
      });

      splitTl
        // 1. Tension lock on center silk horizon (0 -> 0.18s)
        .to(
          seamBar,
          {
            scaleY: 2.2,
            opacity: 1,
            duration: 0.14,
            ease: 'power2.out',
          },
          0
        )
        .to(
          seamReticle,
          {
            scale: 0,
            opacity: 0,
            duration: 0.15,
            ease: 'power2.in',
          },
          0.02
        )
        .set(
          [topCurtain, bottomCurtain],
          {
            borderColor: seamAccent,
            boxShadow: darkNow
              ? '0 0 36px rgba(239, 43, 60, 0.28)'
              : '0 0 28px rgba(214, 31, 44, 0.20)',
          },
          0.14
        )
        // 2. Fade seam & unlock pointer just as split curtains begin parting
        .to(
          seamWrap,
          {
            opacity: 0,
            duration: 0.16,
            ease: 'power2.out',
            onStart: () => {
              if (rootRef.current) rootRef.current.style.pointerEvents = 'none';
            },
          },
          0.16
        )
        // 3. Cinema shutter split from horizontal midpoint with subtle inner counter-parallax
        .to(
          topCurtain,
          {
            yPercent: -102,
            duration: 0.88,
            ease: 'expo.inOut',
            force3D: true,
          },
          0.18
        )
        .to(
          bottomCurtain,
          {
            yPercent: 102,
            duration: 0.88,
            ease: 'expo.inOut',
            force3D: true,
          },
          0.18
        )
        .to(
          topInner,
          {
            y: 36,
            opacity: 0.4,
            duration: 0.72,
            ease: 'power2.in',
            force3D: true,
          },
          0.22
        )
        .to(
          bottomInner,
          {
            y: -36,
            opacity: 0.4,
            duration: 0.72,
            ease: 'power2.in',
            force3D: true,
          },
          0.22
        );
    };

    const startFlow = async () => {
      if (document.fonts?.ready) {
        await Promise.race([
          document.fonts.ready.catch(() => undefined),
          new Promise<void>((resolve) => window.setTimeout(resolve, 240)),
        ]);
      }
      if (cancelled) return;

      const initialSrc = initialImageSrcRef.current;
      const assetPromise = initialSrc
        ? new Promise<void>((resolve) => {
            const img = new Image();
            const finish = () => {
              if (typeof img.decode === 'function') {
                img.decode().catch(() => undefined).finally(resolve);
              } else {
                resolve();
              }
            };
            img.onload = finish;
            img.onerror = () => resolve();
            img.src = initialSrc;
            if (img.complete) finish();
          })
        : Promise.resolve();

      void Promise.race([
        assetPromise,
        new Promise<void>((resolve) => window.setTimeout(resolve, 1450)),
      ]).then(() => {
        if (cancelled) return;
        assetsReady = true;
        trySplit();
      });

      // Continuous, unbroken sine.inOut sweep 00 -> 100 (steady visual flow with zero pauses)
      mainTween = gsap.to(progressState, {
        value: 100,
        duration: 1.4,
        ease: 'sine.inOut',
        onUpdate: () => updateVisuals(progressState.value),
        onComplete: () => {
          updateVisuals(100);
          tweenDone = true;
          trySplit();
        },
      });
    };

    void startFlow();

    return () => {
      cancelled = true;
      mainTween?.kill();
      splitTl?.kill();
      gsap.killTweensOf([
        progressState,
        topCurtain,
        bottomCurtain,
        topInner,
        bottomInner,
        seamWrap,
        seamBar,
        seamReticle,
      ]);
      document.documentElement.classList.remove('is-preloading');
      start();
    };
  }, [stop, start]);

  const seamAccent = isDark ? '#EF2B3C' : '#D61F2C';
  const solidBase = isDark ? '#030304' : '#F7F7F9';

  return (
    <div
      ref={rootRef}
      role="status"
      aria-live="polite"
      aria-label="Loading portfolio"
      className="fixed inset-0 z-[200] overflow-hidden pointer-events-auto"
    >
      {/* TOP CURTAIN HALF */}
      <div
        ref={topCurtainRef}
        className="absolute inset-x-0 top-0 h-[calc(50dvh+1px)] overflow-hidden will-change-transform"
        style={{
          backgroundColor: solidBase,
          borderBottom: '1.5px solid transparent',
        }}
      >
        <SpiderSplitPanelContent
          half="top"
          isDark={isDark}
          brandMark={brandMark}
          fullName={fullName}
          innerRef={topInnerRef}
          hundredsRef={topHundredsRef}
          tensRef={topTensRef}
          onesRef={topOnesRef}
          pctRef={topPctRef}
          statusRef={topStatusRef}
          webGroupRef={topWebRef}
        />
      </div>

      {/* BOTTOM CURTAIN HALF */}
      <div
        ref={bottomCurtainRef}
        className="absolute inset-x-0 bottom-0 h-[calc(50dvh+1px)] overflow-hidden will-change-transform"
        style={{
          backgroundColor: solidBase,
          borderTop: '1.5px solid transparent',
        }}
      >
        <SpiderSplitPanelContent
          half="bottom"
          isDark={isDark}
          brandMark={brandMark}
          fullName={fullName}
          innerRef={bottomInnerRef}
          hundredsRef={bottomHundredsRef}
          tensRef={bottomTensRef}
          onesRef={bottomOnesRef}
          pctRef={bottomPctRef}
          statusRef={bottomStatusRef}
          webGroupRef={bottomWebRef}
        />
      </div>

      {/* Center silk tension strand + spider reticle */}
      <div
        ref={seamWrapRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-1/2 z-10 -translate-y-1/2"
      >
        <div
          ref={seamBarRef}
          className="h-[1.5px] w-full origin-center will-change-transform"
          style={{
            background: `linear-gradient(90deg, transparent 0%, ${seamAccent} 20%, ${isDark ? '#F5F5F7' : '#1D4ED8'} 50%, ${seamAccent} 80%, transparent 100%)`,
            transform: 'scaleX(0.02)',
          }}
        />
        <span
          ref={seamReticleRef}
          className="absolute left-1/2 top-1/2 h-2.5 w-2.5 border will-change-transform"
          style={{
            backgroundColor: solidBase,
            borderColor: seamAccent,
            boxShadow: `0 0 12px ${seamAccent}`,
            transform: 'translate3d(-50%, -50%, 0) rotate(45deg) scale(0.72)',
          }}
        />
      </div>
    </div>
  );
}
