import {
  useEffect,
  useMemo,
  useRef,
  type MutableRefObject,
} from 'react';
import { useTheme } from '../../context/useTheme';
import { DEFAULT_POSES, resolveHeroAsset } from '../../lib/heroAssets';
import type { HeroPose } from '../../types/portfolio';

export interface EditorialPortraitStageProps {
  poses?: HeroPose[] | null;
  scrollProgressRef?: MutableRefObject<number>;
  fullName: string;
  onActivePoseChange?: (index: number) => void;
}

interface PoseAlignment {
  scale: number;
  offsetX: number;
  offsetY: number;
}

const POSE_ALIGNMENT_MAP: Record<string, PoseAlignment> = {
  studio: { scale: 1.0, offsetX: 0, offsetY: 0 },
  hood: { scale: 1.01, offsetX: 1.2, offsetY: 0 },
  street: { scale: 0.98, offsetX: 1.0, offsetY: 0 },
};

const clamp = (value: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, value));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

function smootherstep(edge0: number, edge1: number, x: number): number {
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * t * (t * (t * 6 - 15) + 10);
}

const WEB_SPOKE_ANGLES = Array.from({ length: 12 }, (_, i) => (i * Math.PI) / 6);
const WEB_RINGS = [90, 155, 225, 300, 380, 465];

function buildWebRingPath(radius: number): string {
  const segs = WEB_SPOKE_ANGLES.length;
  return WEB_SPOKE_ANGLES.map((ang, i) => {
    const nextAng = WEB_SPOKE_ANGLES[(i + 1) % segs];
    const midAng = i === segs - 1 ? ang + Math.PI / segs : (ang + nextAng) * 0.5;
    const x1 = (400 + Math.cos(ang) * radius).toFixed(1);
    const y1 = (380 + Math.sin(ang) * radius).toFixed(1);
    const cx = (400 + Math.cos(midAng) * radius * 0.90).toFixed(1);
    const cy = (380 + Math.sin(midAng) * radius * 0.90).toFixed(1);
    const x2 = (400 + Math.cos(nextAng) * radius).toFixed(1);
    const y2 = (380 + Math.sin(nextAng) * radius).toFixed(1);
    return `${i === 0 ? `M ${x1} ${y1}` : ''} Q ${cx} ${cy} ${x2} ${y2}`;
  }).join(' ');
}

const WEB_RING_PATHS = WEB_RINGS.map(buildWebRingPath);

export function EditorialPortraitStage({
  poses = null,
  scrollProgressRef,
  fullName,
  onActivePoseChange,
}: EditorialPortraitStageProps) {
  const { theme } = useTheme();
  const stageRef = useRef<HTMLDivElement>(null);
  const rigRef = useRef<HTMLDivElement>(null);
  const rimLightRef = useRef<HTMLDivElement>(null);
  const webLayerRef = useRef<HTMLDivElement>(null);
  const floorShadowRef = useRef<HTMLDivElement>(null);
  const layerRefs = useRef<(HTMLDivElement | null)[]>([]);
  const imgRefs = useRef<(HTMLImageElement | null)[]>([]);
  const activeIdxRef = useRef(0);
  const onActivePoseChangeRef = useRef(onActivePoseChange);

  useEffect(() => {
    onActivePoseChangeRef.current = onActivePoseChange;
  }, [onActivePoseChange]);

  const effectivePoses = useMemo(() => {
    const source = poses && poses.length > 0 ? poses : DEFAULT_POSES;
    return source.map((pose, idx) => {
      const fallback = DEFAULT_POSES[idx] ?? DEFAULT_POSES[0];
      const baseAlign = POSE_ALIGNMENT_MAP[pose.id] ?? { scale: 1, offsetX: 0, offsetY: 0 };
      const scale = typeof pose.scale === 'number' && !Number.isNaN(pose.scale) ? pose.scale : baseAlign.scale;
      const offsetX = typeof pose.offset_x === 'number' && !Number.isNaN(pose.offset_x) ? pose.offset_x : baseAlign.offsetX;
      const offsetY = typeof pose.offset_y === 'number' && !Number.isNaN(pose.offset_y) ? pose.offset_y : baseAlign.offsetY;

      return {
        ...pose,
        caption: pose.caption ?? '',
        resolvedImage: resolveHeroAsset(pose.image_url, fallback.image_url),
        align: { scale, offsetX, offsetY },
      };
    });
  }, [poses]);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let rafId = 0;
    let disposed = false;

    const targetPtr = { x: 0, y: 0 };
    const currentPtr = { x: 0, y: 0 };
    let smoothT = 0;
    let lastTime = performance.now();

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      const nx = (e.clientX / Math.max(1, window.innerWidth)) * 2 - 1;
      const ny = (e.clientY / Math.max(1, window.innerHeight)) * 2 - 1;
      targetPtr.x = clamp(nx, -1, 1);
      targetPtr.y = clamp(ny, -1, 1);
    };

    const onWindowMouseLeave = () => {
      targetPtr.x = 0;
      targetPtr.y = 0;
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    document.addEventListener('mouseleave', onWindowMouseLeave);

    const tick = (now: number) => {
      if (disposed) return;

      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      const rawScroll = clamp(scrollProgressRef?.current ?? 0, 0, 1);
      const dampT = prefersReducedMotion ? 1 : 1 - Math.exp(-9.5 * dt);
      const dampPtr = prefersReducedMotion ? 1 : 1 - Math.exp(-5.5 * dt);

      smoothT = lerp(smoothT, rawScroll, dampT);
      currentPtr.x = lerp(currentPtr.x, prefersReducedMotion ? 0 : targetPtr.x, dampPtr);
      currentPtr.y = lerp(currentPtr.y, prefersReducedMotion ? 0 : targetPtr.y, dampPtr);

      const count = effectivePoses.length;
      const u = count > 1 ? smoothT * (count - 1) : 0;
      const nearestIdx = clamp(Math.round(u), 0, Math.max(0, count - 1));
      if (nearestIdx !== activeIdxRef.current) {
        activeIdxRef.current = nearestIdx;
        onActivePoseChangeRef.current?.(nearestIdx);
      }

      const baseIdx = count > 1 ? clamp(Math.floor(u), 0, count - 2) : 0;
      const frac = count > 1 ? clamp(u - baseIdx, 0, 1) : 0;
      // Dwell zone around each hero look with fluid Quint cross-shutter transition
      const tMix = count > 1 ? (prefersReducedMotion ? frac : smootherstep(0.14, 0.86, frac)) : 0;
      const transPeak = Math.sin(tMix * Math.PI);

      // 1. Stage 3D perspective tilt + smooth scroll breath
      if (rigRef.current) {
        const tiltY = currentPtr.x * 4.2;
        const tiltX = -currentPtr.y * 2.6;
        const panX = currentPtr.x * 10;
        const panY = currentPtr.y * 5 - smoothT * 6;
        const breath = 1.0 + Math.sin(smoothT * Math.PI) * 0.032 + smoothT * 0.02;
        rigRef.current.style.transform = `perspective(1400px) rotateY(${tiltY.toFixed(2)}deg) rotateX(${tiltX.toFixed(2)}deg) translate3d(${panX.toFixed(1)}px, ${panY.toFixed(1)}px, 0) scale(${breath.toFixed(4)})`;
      }

      // 2. Dynamic theme-matched Spider-Man rim lighting (Noir Symbiote in Dark Mode, Suit Crimson & Cobalt in Light Mode)
      if (rimLightRef.current) {
        const sweepShift = count > 1 ? (tMix - 0.5) * 20 * transPeak : 0;
        const lx = 50 + currentPtr.x * 16 + sweepShift;
        const ly = 36 + currentPtr.y * 12;
        const oppX = 100 - lx;
        const boost = 1 + transPeak * 0.65;
        if (theme === 'dark') {
          rimLightRef.current.style.background = [
            `radial-gradient(ellipse 46% 58% at ${lx.toFixed(1)}% ${ly.toFixed(1)}%, rgba(239, 43, 60, ${(0.22 * boost).toFixed(3)}) 0%, rgba(239, 43, 60, ${(0.06 * boost).toFixed(3)}) 42%, rgba(7, 7, 9, 0) 76%)`,
            `radial-gradient(ellipse 40% 52% at ${oppX.toFixed(1)}% ${(ly + 8).toFixed(1)}%, rgba(37, 99, 235, ${(0.12 * boost).toFixed(3)}) 0%, rgba(7, 7, 9, 0) 72%)`,
          ].join(', ');
        } else {
          rimLightRef.current.style.background = [
            `radial-gradient(ellipse 48% 60% at ${lx.toFixed(1)}% ${ly.toFixed(1)}%, rgba(214, 31, 44, ${(0.115 * boost).toFixed(3)}) 0%, rgba(214, 31, 44, ${(0.03 * boost).toFixed(3)}) 42%, rgba(247, 247, 249, 0) 76%)`,
            `radial-gradient(ellipse 42% 54% at ${oppX.toFixed(1)}% ${(ly + 8).toFixed(1)}%, rgba(29, 78, 216, ${(0.085 * boost).toFixed(3)}) 0%, rgba(247, 247, 249, 0) 74%)`,
          ].join(', ');
        }
      }

      if (webLayerRef.current) {
        const webSway = prefersReducedMotion ? 0 : currentPtr.x * 2.2 + Math.sin(now * 0.0009) * 0.7;
        const webPulseScale = 1 + smoothT * 0.05 + (prefersReducedMotion ? 0 : transPeak * 0.035);
        webLayerRef.current.style.transform = `translate3d(${(-currentPtr.x * 12).toFixed(1)}px, ${(-currentPtr.y * 8 + smoothT * 14).toFixed(1)}px, 0) rotate(${webSway.toFixed(2)}deg) scale(${webPulseScale.toFixed(4)})`;
        const baseOp = theme === 'dark' ? 0.22 : 0.18;
        webLayerRef.current.style.opacity = (baseOp + (prefersReducedMotion ? 0 : transPeak * 0.14)).toFixed(3);
      }

      // 3. Grounded sneakers floor shadow
      if (floorShadowRef.current) {
        const sx = -currentPtr.x * 12 - (count > 1 ? (tMix - 0.5) * 8 * transPeak : 0);
        floorShadowRef.current.style.transform = `translate3d(${sx.toFixed(1)}px, 0, 0) scale(${(1 + smoothT * 0.04).toFixed(3)})`;
      }

      // 4. Creative multi-layer shutter wipe + depth focus-pull + Spider-Verse kinetic chromatic echo
      const baseShadow =
        theme === 'dark'
          ? 'drop-shadow(0 20px 36px rgba(0, 0, 0, 0.64))'
          : 'drop-shadow(0 18px 28px rgba(10, 10, 12, 0.14))';
      const spiderEcho =
        !prefersReducedMotion && transPeak > 0.04
          ? ` drop-shadow(${(-3.2 * transPeak).toFixed(1)}px 0 0 rgba(239, 43, 60, ${(0.30 * transPeak).toFixed(2)})) drop-shadow(${(3.2 * transPeak).toFixed(1)}px 0 0 rgba(29, 78, 216, ${(0.26 * transPeak).toFixed(2)}))`
          : '';
      const activeCompositeShadow = `${baseShadow}${spiderEcho}`;

      for (let i = 0; i < count; i++) {
        const el = layerRefs.current[i];
        const img = imgRefs.current[i];
        if (!el) continue;

        const align = effectivePoses[i].align;

        if (count === 1) {
          el.style.opacity = '1';
          el.style.clipPath = 'inset(0% 0% 0% 0%)';
          el.style.zIndex = '2';
          el.style.visibility = 'visible';
          el.style.transform = `translate3d(${align.offsetX}%, ${align.offsetY}%, 0) scale(${align.scale})`;
          if (img) img.style.filter = baseShadow;
          continue;
        }

        if (i === baseIdx) {
          const wOut = 1 - tMix;
          const blurOut = prefersReducedMotion ? 0 : transPeak * 4.5;
          const scaleOut = align.scale * (prefersReducedMotion ? 1 : 1 - tMix * 0.042);
          const xOut = align.offsetX - (prefersReducedMotion ? 0 : tMix * 0.8);
          const yOut = align.offsetY + (prefersReducedMotion ? 0 : tMix * 0.8);

          el.style.opacity = wOut.toFixed(4);
          el.style.clipPath = 'inset(0% 0% 0% 0%)';
          el.style.zIndex = '1';
          el.style.visibility = wOut > 0.004 ? 'visible' : 'hidden';
          el.style.transform = `translate3d(${xOut.toFixed(2)}%, ${yOut.toFixed(2)}%, 0) scale(${scaleOut.toFixed(4)})`;
          if (img) {
            img.style.filter = blurOut > 0.1 ? `${activeCompositeShadow} blur(${blurOut.toFixed(1)}px)` : activeCompositeShadow;
          }
        } else if (i === baseIdx + 1) {
          const wIn = tMix;
          const blurIn = prefersReducedMotion ? 0 : (1 - tMix) * transPeak * 3.5;
          const topInset = prefersReducedMotion ? 0 : (1 - tMix) * 14;
          const scaleIn = align.scale * (prefersReducedMotion ? 1 : 1.045 - tMix * 0.045);
          const xIn = align.offsetX + (prefersReducedMotion ? 0 : (1 - tMix) * 0.9);
          const yIn = align.offsetY + (prefersReducedMotion ? 0 : (1 - tMix) * 1.6);

          el.style.opacity = wIn.toFixed(4);
          el.style.clipPath = `inset(${topInset.toFixed(2)}% 0% 0% 0%)`;
          el.style.zIndex = '2';
          el.style.visibility = wIn > 0.004 ? 'visible' : 'hidden';
          el.style.transform = `translate3d(${xIn.toFixed(2)}%, ${yIn.toFixed(2)}%, 0) scale(${scaleIn.toFixed(4)})`;
          if (img) {
            img.style.filter = blurIn > 0.1 ? `${activeCompositeShadow} blur(${blurIn.toFixed(1)}px)` : activeCompositeShadow;
          }
        } else {
          el.style.opacity = '0';
          el.style.clipPath = 'inset(0% 0% 0% 0%)';
          el.style.zIndex = '0';
          el.style.visibility = 'hidden';
        }
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', onPointerMove);
      document.removeEventListener('mouseleave', onWindowMouseLeave);
    };
  }, [effectivePoses, scrollProgressRef, theme]);

  return (
    <div
      ref={stageRef}
      className="relative h-full w-full overflow-visible select-none"
      aria-label={`${fullName} editorial portrait showcase`}
    >
      {/* Architectural radial web geometry tailored to Spider-Man Dark (Symbiote) & Light (Suit Blueprint) themes */}
      <div
        ref={webLayerRef}
        aria-hidden="true"
        className={`pointer-events-none absolute inset-[-6%] flex items-center justify-center will-change-transform ${
          theme === 'dark' ? 'opacity-[0.22]' : 'opacity-[0.18]'
        }`}
        style={{
          maskImage: 'radial-gradient(ellipse 74% 76% at 50% 45%, #000 32%, transparent 86%)',
          WebkitMaskImage: 'radial-gradient(ellipse 74% 76% at 50% 45%, #000 32%, transparent 86%)',
        }}
      >
        <svg
          viewBox="0 0 800 800"
          fill="none"
          className="h-full w-full max-w-[1060px]"
          preserveAspectRatio="xMidYMid slice"
        >
          {WEB_SPOKE_ANGLES.map((ang, i) => (
            <line
              key={i}
              x1="400"
              y1="380"
              x2={(400 + Math.cos(ang) * 480).toFixed(1)}
              y2={(380 + Math.sin(ang) * 480).toFixed(1)}
              stroke={
                theme === 'dark'
                  ? i % 3 === 0
                    ? '#EF2B3C'
                    : '#F5F5F7'
                  : i % 3 === 0
                    ? '#1D4ED8'
                    : '#0B1120'
              }
              strokeWidth="1.35"
            />
          ))}
          {WEB_RING_PATHS.map((d, i) => (
            <path
              key={i}
              d={d}
              stroke={
                theme === 'dark'
                  ? i === WEB_RING_PATHS.length - 2
                    ? '#EF2B3C'
                    : '#F5F5F7'
                  : i === WEB_RING_PATHS.length - 2
                    ? '#D61F2C'
                    : '#1D4ED8'
              }
              strokeWidth="1.25"
            />
          ))}
        </svg>
      </div>

      {/* Dynamic cursor-reactive studio rim & transition luminance sweep */}
      <div
        ref={rimLightRef}
        className="pointer-events-none absolute inset-x-[-10%] inset-y-0 transition-opacity duration-300"
      />

      {/* Center portrait runway */}
      <div className="pointer-events-none relative mx-auto flex h-full w-full max-w-[680px] items-end justify-center lg:max-w-[780px]">
        <div
          ref={rigRef}
          className="relative flex h-full w-full items-end justify-center will-change-transform"
          style={{ transformOrigin: '50% 90%' }}
        >
          {/* Soft floor contact shadow anchoring sneakers to the baseline */}
          <div
            ref={floorShadowRef}
            className="pointer-events-none absolute bottom-[1.2%] left-1/2 h-[3.5%] w-[44%] -translate-x-1/2 rounded-full blur-md sm:w-[36%] lg:w-[32%]"
            style={{
              background:
                theme === 'dark'
                  ? 'radial-gradient(ellipse at center, rgba(0, 0, 0, 0.78) 0%, rgba(0, 0, 0, 0) 74%)'
                  : 'radial-gradient(ellipse at center, rgba(10, 10, 12, 0.28) 0%, rgba(10, 10, 12, 0) 74%)',
            }}
          />

          {effectivePoses.map((pose, idx) => (
            <div
              key={pose.id || idx}
              ref={(node) => {
                layerRefs.current[idx] = node;
              }}
              className="absolute inset-0 flex items-end justify-center will-change-[transform,opacity,clip-path]"
              style={{
                opacity: idx === 0 ? 1 : 0,
                visibility: idx === 0 ? 'visible' : 'hidden',
              }}
            >
              <img
                ref={(node) => {
                  imgRefs.current[idx] = node;
                }}
                src={pose.resolvedImage}
                alt={`${fullName} — ${pose.label}`}
                loading="eager"
                decoding="async"
                draggable={false}
                className="h-[105%] w-full object-contain object-bottom will-change-[filter] sm:h-[104%] lg:h-[93%] lg:max-h-[840px]"
              />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
