import { useEffect, useId, useRef, useState } from 'react';
import { useTheme } from '../../context/useTheme';

interface EditorialAboutRevealProps {
  primarySrc: string;
  secondarySrc: string;
  secondaryBaseZoom?: number;
  alt: string;
}

const LENS_SPOKES = Array.from({ length: 8 }, (_, i) => (i * Math.PI) / 4);

const clamp = (value: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, value));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

export function EditorialAboutReveal({
  primarySrc,
  secondarySrc,
  secondaryBaseZoom = 1.04,
  alt,
}: EditorialAboutRevealProps) {
  const { theme } = useTheme();
  const isDark = theme === 'dark';
  const uid = useId().replace(/:/g, '');
  const baseZoomRef = useRef(secondaryBaseZoom);

  useEffect(() => {
    baseZoomRef.current = secondaryBaseZoom;
  }, [secondaryBaseZoom]);

  const boxRef = useRef<HTMLDivElement>(null);
  const tiltRef = useRef<HTMLDivElement>(null);
  const portalRef = useRef<HTMLDivElement>(null);
  const crimsonRimRef = useRef<HTMLDivElement>(null);
  const cobaltRimRef = useRef<HTMLDivElement>(null);
  const reticleRef = useRef<HTMLDivElement>(null);
  const altImgRef = useRef<HTMLImageElement>(null);

  const [hovered, setHovered] = useState(false);
  const [lockedFull, setLockedFull] = useState(false);

  const stateRef = useRef({
    hovered: false,
    lockedFull: false,
    targetX: 0.5,
    targetY: 0.38,
    currX: 0.5,
    currY: 0.38,
    currR: 0,
    reticleRot: 0,
    echoPulse: 0,
  });

  useEffect(() => {
    stateRef.current.hovered = hovered;
    if (hovered) {
      stateRef.current.echoPulse = 1;
    }
  }, [hovered]);

  useEffect(() => {
    stateRef.current.lockedFull = lockedFull;
    stateRef.current.echoPulse = 1;
  }, [lockedFull]);

  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let rafId = 0;
    let disposed = false;
    let lastTime = performance.now();

    const tick = (now: number) => {
      if (disposed) return;

      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      const box = boxRef.current;
      const w = box?.clientWidth || 360;
      const h = box?.clientHeight || 450;
      const maxDiag = Math.hypot(w, h) * 1.15;
      const lensRadius = Math.max(132, Math.min(w, h) * 0.42);

      const s = stateRef.current;
      const desiredR = s.lockedFull ? maxDiag : s.hovered ? lensRadius : 0;

      const posDamp = prefersReducedMotion ? 1 : 1 - Math.exp(-16 * dt);
      const radDamp = prefersReducedMotion ? 1 : 1 - Math.exp(-12 * dt);

      s.currX = lerp(s.currX, s.targetX, posDamp);
      s.currY = lerp(s.currY, s.targetY, posDamp);
      s.currR = lerp(s.currR, desiredR, radDamp);
      s.echoPulse = prefersReducedMotion ? 0 : Math.max(0, s.echoPulse - dt * 2.4);
      if (s.hovered || s.lockedFull) {
        s.reticleRot = (s.reticleRot + dt * 26) % 360;
      }

      const cx = s.currX * w;
      const cy = s.currY * h;
      const activeVisual = s.currR > 2;

      // Smooth 3D card micro-tilt tracking pointer
      if (tiltRef.current) {
        if (!prefersReducedMotion && (s.hovered || s.lockedFull)) {
          const rx = -(s.currY - 0.5) * 6.5;
          const ry = (s.currX - 0.5) * 7.5;
          tiltRef.current.style.transform = `perspective(1000px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) scale(1.015)`;
        } else {
          tiltRef.current.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg) scale(1)';
        }
      }

      // Main Spider-Web X-Ray Portal reveal
      if (portalRef.current) {
        portalRef.current.style.visibility = activeVisual ? 'visible' : 'hidden';
        portalRef.current.style.clipPath = `circle(${s.currR.toFixed(1)}px at ${cx.toFixed(1)}px ${cy.toFixed(1)}px)`;
      }

      // Chromatic Spider-Verse crimson & cobalt ring rims leading portal expansion
      const echoSpread = activeVisual && !s.lockedFull ? 6 + s.echoPulse * 14 : 0;
      if (crimsonRimRef.current) {
        crimsonRimRef.current.style.visibility = echoSpread > 0.5 ? 'visible' : 'hidden';
        crimsonRimRef.current.style.clipPath = `circle(${(s.currR + echoSpread).toFixed(1)}px at ${(cx - 4).toFixed(1)}px ${cy.toFixed(1)}px)`;
      }
      if (cobaltRimRef.current) {
        cobaltRimRef.current.style.visibility = echoSpread > 0.5 ? 'visible' : 'hidden';
        cobaltRimRef.current.style.clipPath = `circle(${(s.currR + echoSpread * 0.7).toFixed(1)}px at ${(cx + 4).toFixed(1)}px ${cy.toFixed(1)}px)`;
      }

      // Subtle interactive parallax zoom inside alternate portrait
      if (altImgRef.current) {
        const panX = (0.5 - s.currX) * 3.5;
        const panY = (0.5 - s.currY) * 2.5;
        const popScale = baseZoomRef.current + s.echoPulse * 0.06;
        altImgRef.current.style.transform = `scale(${popScale.toFixed(3)}) translate3d(${panX.toFixed(2)}%, ${panY.toFixed(2)}%, 0)`;
      }

      // Rotating Spider-Sense targeting reticle tracking portal center
      if (reticleRef.current) {
        const showReticle = s.hovered && !s.lockedFull && s.currR > 20;
        reticleRef.current.style.opacity = showReticle ? '1' : '0';
        reticleRef.current.style.width = `${(lensRadius * 2.04).toFixed(0)}px`;
        reticleRef.current.style.height = `${(lensRadius * 2.04).toFixed(0)}px`;
        reticleRef.current.style.transform = `translate3d(${(cx - lensRadius * 1.02).toFixed(1)}px, ${(cy - lensRadius * 1.02).toFixed(1)}px, 0) rotate(${s.reticleRot.toFixed(1)}deg)`;
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      disposed = true;
      cancelAnimationFrame(rafId);
    };
  }, []);

  const updatePointerCoords = (clientX: number, clientY: number) => {
    const box = boxRef.current;
    if (!box) return;
    const rect = box.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    stateRef.current.targetX = clamp((clientX - rect.left) / rect.width, 0.05, 0.95);
    stateRef.current.targetY = clamp((clientY - rect.top) / rect.height, 0.05, 0.95);
  };

  return (
    <div
      ref={boxRef}
      role="button"
      tabIndex={0}
      aria-label={lockedFull ? 'Return to default portrait' : 'Hover or tap to reveal alternate studio look'}
      aria-pressed={lockedFull}
      onPointerEnter={(e) => {
        if (e.pointerType !== 'touch') {
          updatePointerCoords(e.clientX, e.clientY);
          setHovered(true);
        }
      }}
      onPointerMove={(e) => {
        if (e.pointerType !== 'touch') {
          updatePointerCoords(e.clientX, e.clientY);
          if (!stateRef.current.hovered) setHovered(true);
        }
      }}
      onPointerLeave={(e) => {
        if (e.pointerType !== 'touch') {
          setHovered(false);
        }
      }}
      onClick={(e) => {
        updatePointerCoords(e.clientX, e.clientY);
        setLockedFull((prev) => !prev);
      }}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          setLockedFull((prev) => !prev);
        }
      }}
      className="focus-ring group relative aspect-[4/5] cursor-pointer overflow-hidden rounded-[6px] select-none"
    >
      <div
        ref={tiltRef}
        className="relative h-full w-full transition-transform duration-150 will-change-transform"
      >
        {/* Base Image: Outdoor Editorial Portrait (keeps GSAP scroll parallax .about-portrait-img) */}
        <img
          src={primarySrc}
          alt={alt}
          className="about-portrait-img h-full w-full object-cover object-top will-change-transform"
          draggable={false}
        />

        {/* Spider-Verse Chromatic Outer Rim Portals */}
        <div
          ref={cobaltRimRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            backgroundColor: '#1D4ED8',
            opacity: 0.65,
            visibility: 'hidden',
          }}
        />
        <div
          ref={crimsonRimRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            backgroundColor: '#EF2B3C',
            opacity: 0.72,
            visibility: 'hidden',
          }}
        />

        {/* Revealed Layer: Secondary Sunglasses Studio Identity over Animated Spider-Man Web Stage */}
        <div
          ref={portalRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden"
          style={{
            visibility: 'hidden',
            backgroundColor: isDark ? '#070709' : '#0E1528',
          }}
        >
          {/* Radial comic suit glow & halftone Ben-Day dot screen */}
          <div
            className="absolute inset-0"
            style={{
              background: isDark
                ? 'radial-gradient(circle at 50% 34%, rgba(239, 43, 60, 0.36) 0%, rgba(29, 78, 216, 0.22) 48%, rgba(7, 7, 9, 0.96) 100%)'
                : 'radial-gradient(circle at 50% 34%, rgba(214, 31, 44, 0.42) 0%, rgba(29, 78, 216, 0.34) 52%, rgba(11, 17, 32, 0.95) 100%)',
            }}
          />
          <div
            className="absolute inset-0 opacity-25"
            style={{
              backgroundImage: 'radial-gradient(rgba(255, 255, 255, 0.28) 1px, transparent 1.25px)',
              backgroundSize: '7px 7px',
            }}
          />

          {/* Graphic Spider-Web burst behind secondary cutout */}
          <svg
            viewBox="0 0 400 500"
            fill="none"
            className="absolute inset-0 h-full w-full opacity-35"
            preserveAspectRatio="xMidYMid slice"
          >
            {LENS_SPOKES.map((ang, i) => (
              <line
                key={`sp-${i}`}
                x1="200"
                y1="190"
                x2={(200 + Math.cos(ang) * 320).toFixed(1)}
                y2={(190 + Math.sin(ang) * 320).toFixed(1)}
                stroke={i % 2 === 0 ? '#EF2B3C' : '#F8FAFC'}
                strokeWidth="1.2"
              />
            ))}
            {[60, 118, 182, 250].map((r, idx) => (
              <circle
                key={`rg-${idx}`}
                cx="200"
                cy="190"
                r={r}
                stroke={idx === 2 ? '#EF2B3C' : '#93C5FD'}
                strokeOpacity="0.55"
                strokeWidth="1.1"
                strokeDasharray={idx % 2 === 1 ? '8 6' : undefined}
              />
            ))}
          </svg>

          {/* Secondary Revealed Image */}
          <img
            ref={altImgRef}
            src={secondarySrc}
            alt=""
            draggable={false}
            className="relative z-10 h-full w-full object-cover object-top will-change-transform"
            style={{
              transformOrigin: secondaryBaseZoom > 1.2 ? '48% 3%' : '50% 25%',
              transform: `scale(${secondaryBaseZoom})`,
              filter:
                'drop-shadow(-4px 0 0 rgba(239, 43, 60, 0.35)) drop-shadow(4px 0 0 rgba(37, 99, 235, 0.35)) drop-shadow(0 16px 28px rgba(0, 0, 0, 0.65))',
            }}
          />
        </div>

        {/* Spinning Spider-Sense targeting reticle */}
        <div
          ref={reticleRef}
          aria-hidden="true"
          className="pointer-events-none absolute left-0 top-0 z-20 transition-opacity duration-200 will-change-transform"
          style={{ opacity: 0 }}
        >
          <svg viewBox="0 0 200 200" fill="none" className="h-full w-full">
            <circle
              cx="100"
              cy="100"
              r="95"
              stroke={`url(#reticle-grad-${uid})`}
              strokeWidth="1.5"
              strokeDasharray="16 8"
            />
            <circle cx="100" cy="100" r="88" stroke="#FFFFFF" strokeOpacity="0.45" strokeWidth="0.75" />
            <defs>
              <linearGradient id={`reticle-grad-${uid}`} x1="0" y1="0" x2="200" y2="200" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#EF2B3C" />
                <stop offset="50%" stopColor="#FFFFFF" />
                <stop offset="100%" stopColor="#2563EB" />
              </linearGradient>
            </defs>
          </svg>
        </div>
      </div>
    </div>
  );
}
