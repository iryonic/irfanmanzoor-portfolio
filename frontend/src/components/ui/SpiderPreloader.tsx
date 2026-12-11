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
  digitRef,
  redEchoRef,
  blueEchoRef,
  pctRef,
  statusRef,
  webGroupRef,
}: {
  half: 'top' | 'bottom';
  isDark: boolean;
  brandMark: string;
  fullName: string;
  digitRef: React.RefObject<HTMLSpanElement | null>;
  redEchoRef: React.RefObject<HTMLSpanElement | null>;
  blueEchoRef: React.RefObject<HTMLSpanElement | null>;
  pctRef: React.RefObject<HTMLSpanElement | null>;
  statusRef: React.RefObject<HTMLSpanElement | null>;
  webGroupRef: React.RefObject<HTMLDivElement | null>;
}) {
  const primaryAccent = isDark ? '#EF2B3C' : '#D61F2C';
  const secondaryStroke = isDark ? '#F5F5F7' : '#1D4ED8';
  const solidBase = isDark ? '#030304' : '#F7F7F9';

  return (
    <div
      className={`absolute inset-x-0 h-[100dvh] w-full select-none ${half === 'top' ? 'top-0' : 'bottom-0'}`}
      style={{
        backgroundColor: solidBase,
        backgroundImage: isDark
          ? 'radial-gradient(ellipse 72% 62% at 50% 50%, rgba(239, 43, 60, 0.13) 0%, rgba(7, 7, 9, 0.96) 58%, #030304 100%)'
          : 'radial-gradient(ellipse 72% 62% at 50% 50%, rgba(214, 31, 44, 0.08) 0%, rgba(29, 78, 216, 0.055) 40%, #F7F7F9 76%, #EAECEF 100%)',
      }}
    >
      {/* Centered GPU-scaled Spider-Man radial web */}
      <div
        ref={webGroupRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 flex items-center justify-center will-change-transform"
        style={{
          opacity: isDark ? 0.18 : 0.14,
          transform: 'scale(0.88)',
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

      {/* Corner editorial markers */}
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
          Spinning Web Stage
        </span>
        <span
          ref={pctRef}
          className="font-mono-meta tabular-nums text-[11px] uppercase tracking-[0.2em]"
          style={{ color: isDark ? '#A1A1AA' : '#1D4ED8' }}
        >
          00%
        </span>
      </div>

      {/* Oversized condensed numeric counter sliced cleanly by the horizontal seam */}
      <div className="pointer-events-none absolute inset-0 flex items-center justify-center px-4">
        <div className="relative flex items-baseline justify-center">
          <span
            ref={redEchoRef}
            aria-hidden="true"
            className="font-poster tabular-nums select-none text-[clamp(5.2rem,22vw,13.5rem)] leading-[0.82]"
            style={{
              position: 'absolute',
              color: primaryAccent,
              opacity: isDark ? 0.5 : 0.38,
              transform: 'translate3d(-3px, 0, 0)',
            }}
          >
            00
          </span>
          <span
            ref={blueEchoRef}
            aria-hidden="true"
            className="font-poster tabular-nums select-none text-[clamp(5.2rem,22vw,13.5rem)] leading-[0.82]"
            style={{
              position: 'absolute',
              color: isDark ? '#3B82F6' : '#1D4ED8',
              opacity: isDark ? 0.42 : 0.34,
              transform: 'translate3d(3px, 0, 0)',
            }}
          >
            00
          </span>
          <span
            ref={digitRef}
            className="font-poster relative tabular-nums select-none text-[clamp(5.2rem,22vw,13.5rem)] leading-[0.82]"
            style={{ color: isDark ? '#F5F5F7' : '#0B1120' }}
          >
            00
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
  const seamWrapRef = useRef<HTMLDivElement>(null);
  const seamBarRef = useRef<HTMLDivElement>(null);
  const seamReticleRef = useRef<HTMLSpanElement>(null);

  const topDigitRef = useRef<HTMLSpanElement>(null);
  const topRedEchoRef = useRef<HTMLSpanElement>(null);
  const topBlueEchoRef = useRef<HTMLSpanElement>(null);
  const topPctRef = useRef<HTMLSpanElement>(null);
  const topStatusRef = useRef<HTMLSpanElement>(null);
  const topWebRef = useRef<HTMLDivElement>(null);

  const bottomDigitRef = useRef<HTMLSpanElement>(null);
  const bottomRedEchoRef = useRef<HTMLSpanElement>(null);
  const bottomBlueEchoRef = useRef<HTMLSpanElement>(null);
  const bottomPctRef = useRef<HTMLSpanElement>(null);
  const bottomStatusRef = useRef<HTMLSpanElement>(null);
  const bottomWebRef = useRef<HTMLDivElement>(null);

  const rootRef = useRef<HTMLDivElement>(null);
  const initialImageSrcRef = useRef(primaryImageSrc);
  const onRevealStartRef = useRef(onRevealStart);
  const onCompleteRef = useRef(onComplete);

  useEffect(() => {
    onRevealStartRef.current = onRevealStart;
    onCompleteRef.current = onComplete;
  }, [onRevealStart, onComplete]);

  // Swap out static index.html boot shield seamlessly on mount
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
    let currentInt = -1;
    let assetsReady = false;
    let phase1Done = false;
    let splitStarted = false;
    let holdCall: gsap.core.Tween | null = null;
    let finishTween: gsap.core.Tween | null = null;
    let splitTl: gsap.core.Timeline | null = null;

    const topCurtain = topCurtainRef.current;
    const bottomCurtain = bottomCurtainRef.current;
    const seamWrap = seamWrapRef.current;

    const progressState = { value: 0 };
    const seamAccent = isDark ? '#EF2B3C' : '#D61F2C';

    const updateVisuals = (rawVal: number) => {
      const clamped = Math.max(0, Math.min(100, rawVal));
      const intVal = Math.min(100, Math.floor(clamped + 0.0001));
      const ratio = clamped / 100;

      if (intVal !== currentInt) {
        currentInt = intVal;
        const label = String(intVal).padStart(2, '0');
        const pctLabel = `${label}%`;

        if (topDigitRef.current) topDigitRef.current.textContent = label;
        if (topRedEchoRef.current) topRedEchoRef.current.textContent = label;
        if (topBlueEchoRef.current) topBlueEchoRef.current.textContent = label;
        if (bottomDigitRef.current) bottomDigitRef.current.textContent = label;
        if (bottomRedEchoRef.current) bottomRedEchoRef.current.textContent = label;
        if (bottomBlueEchoRef.current) bottomBlueEchoRef.current.textContent = label;

        if (topPctRef.current) topPctRef.current.textContent = pctLabel;
        if (bottomPctRef.current) bottomPctRef.current.textContent = pctLabel;

        const echoVisible = intVal > 0 && intVal < 100;
        const echoOpacityRed = echoVisible ? (isDark ? '0.52' : '0.38') : '0';
        const echoOpacityBlue = echoVisible ? (isDark ? '0.42' : '0.34') : '0';
        if (topRedEchoRef.current) topRedEchoRef.current.style.opacity = echoOpacityRed;
        if (bottomRedEchoRef.current) bottomRedEchoRef.current.style.opacity = echoOpacityRed;
        if (topBlueEchoRef.current) topBlueEchoRef.current.style.opacity = echoOpacityBlue;
        if (bottomBlueEchoRef.current) bottomBlueEchoRef.current.style.opacity = echoOpacityBlue;
      }

      if (seamBarRef.current) {
        seamBarRef.current.style.transform = `scaleX(${Math.max(0.03, ratio).toFixed(4)})`;
      }
      if (seamReticleRef.current) {
        const rot = 45 + ratio * 135;
        const sc = 0.72 + ratio * 0.42;
        seamReticleRef.current.style.transform = `translate3d(-50%, -50%, 0) rotate(${rot.toFixed(1)}deg) scale(${sc.toFixed(3)})`;
      }

      const webScale = (0.88 + ratio * 0.14).toFixed(4);
      const webOp = ((isDark ? 0.16 : 0.12) + ratio * (isDark ? 0.18 : 0.14)).toFixed(3);
      if (topWebRef.current) {
        topWebRef.current.style.transform = `scale(${webScale})`;
        topWebRef.current.style.opacity = webOp;
      }
      if (bottomWebRef.current) {
        bottomWebRef.current.style.transform = `scale(${webScale})`;
        bottomWebRef.current.style.opacity = webOp;
      }
    };

    const runSplitReveal = () => {
      if (cancelled || splitStarted) return;
      splitStarted = true;

      if (topStatusRef.current) topStatusRef.current.textContent = 'Stage Ready';
      if (bottomStatusRef.current) bottomStatusRef.current.textContent = 'Stage Ready';

      if (rootRef.current) {
        rootRef.current.style.pointerEvents = 'none';
      }

      document.documentElement.classList.remove('is-preloading');
      start();
      onRevealStartRef.current?.();

      splitTl = gsap.timeline({
        onComplete: () => {
          if (!cancelled) onCompleteRef.current();
        },
      });

      splitTl
        .to(seamWrap, {
          opacity: 0,
          duration: 0.16,
          ease: 'power2.out',
        })
        .set([topCurtain, bottomCurtain], {
          borderColor: seamAccent,
        }, 0)
        .to(
          topCurtain,
          {
            yPercent: -102,
            duration: 0.82,
            ease: 'expo.inOut',
            force3D: true,
          },
          0.08
        )
        .to(
          bottomCurtain,
          {
            yPercent: 102,
            duration: 0.82,
            ease: 'expo.inOut',
            force3D: true,
          },
          0.08
        );
    };

    const finishTo100AndSplit = () => {
      if (cancelled || !assetsReady || !phase1Done || finishTween) return;
      finishTween = gsap.to(progressState, {
        value: 100,
        duration: 0.34,
        ease: 'power2.out',
        onUpdate: () => updateVisuals(progressState.value),
        onComplete: () => {
          updateVisuals(100);
          holdCall = gsap.delayedCall(0.14, runSplitReveal);
        },
      });
    };

    // Wait for fonts + primary hero cutout decode (capped cleanly at 1.8s)
    const waitAssets = async () => {
      const promises: Promise<unknown>[] = [];
      if (document.fonts?.ready) {
        promises.push(document.fonts.ready.catch(() => undefined));
      }
      const initialSrc = initialImageSrcRef.current;
      if (initialSrc) {
        promises.push(
          new Promise<void>((resolve) => {
            const img = new Image();
            const done = () => {
              if (typeof img.decode === 'function') {
                img.decode().catch(() => undefined).finally(resolve);
              } else {
                resolve();
              }
            };
            img.onload = done;
            img.onerror = () => resolve();
            img.src = initialSrc;
            if (img.complete) done();
          })
        );
      }
      await Promise.race([
        Promise.all(promises),
        new Promise<void>((resolve) => window.setTimeout(resolve, 1800)),
      ]);
      if (cancelled) return;
      assetsReady = true;
      finishTo100AndSplit();
    };

    void waitAssets();

    // Steady, silky GPU-timed initial climb from 00 -> 86
    const countTween = gsap.to(progressState, {
      value: 86,
      duration: 1.05,
      ease: 'power1.inOut',
      onUpdate: () => updateVisuals(progressState.value),
      onComplete: () => {
        phase1Done = true;
        finishTo100AndSplit();
      },
    });

    return () => {
      cancelled = true;
      countTween.kill();
      finishTween?.kill();
      holdCall?.kill();
      splitTl?.kill();
      gsap.killTweensOf([progressState, topCurtain, bottomCurtain, seamWrap]);
      document.documentElement.classList.remove('is-preloading');
      start();
    };
  }, [isDark, stop, start]);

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
          digitRef={topDigitRef}
          redEchoRef={topRedEchoRef}
          blueEchoRef={topBlueEchoRef}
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
          digitRef={bottomDigitRef}
          redEchoRef={bottomRedEchoRef}
          blueEchoRef={bottomBlueEchoRef}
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
            transform: 'scaleX(0.03)',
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
