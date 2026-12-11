import { useEffect, useRef, useSyncExternalStore } from 'react';
import { useTheme } from '../../context/useTheme';

const DESKTOP_POINTER_QUERY =
  '(min-width: 1024px) and (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)';

const INTERACTIVE_SELECTOR =
  'a, button, [role="button"], summary, label[for], [data-cursor="interactive"]';

const TEXT_INPUT_SELECTOR = 'input, textarea, select, [contenteditable="true"]';

function subscribeDesktopPointer(onChange: () => void) {
  if (typeof window === 'undefined' || !window.matchMedia) return () => {};
  const mq = window.matchMedia(DESKTOP_POINTER_QUERY);
  mq.addEventListener('change', onChange);
  return () => mq.removeEventListener('change', onChange);
}

function getDesktopPointerSnapshot(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia(DESKTOP_POINTER_QUERY).matches;
}

function getServerPointerSnapshot(): boolean {
  return false;
}

export function SpiderCursor({ enabled = true }: { enabled?: boolean }) {
  const { theme } = useTheme();
  const isDark = theme === 'dark';

  const matchesDesktop = useSyncExternalStore(
    subscribeDesktopPointer,
    getDesktopPointerSnapshot,
    getServerPointerSnapshot
  );
  const supported = enabled && matchesDesktop;

  const coreRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const waveRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!supported) {
      document.documentElement.classList.remove('spider-cursor-active');
      return;
    }

    document.documentElement.classList.add('spider-cursor-active');

    let rafId = 0;
    let visible = false;
    let isHover = false;
    let isInput = false;
    let isDown = false;
    let disposed = false;

    let mouseX = window.innerWidth * 0.5;
    let mouseY = window.innerHeight * 0.5;
    let ringX = mouseX;
    let ringY = mouseY;
    let ringScale = 1;
    let coreScale = 1;
    let ringRot = 0;
    let lastNow = performance.now();

    const applyVisibility = () => {
      const targetOp = visible && !isInput ? '1' : '0';
      if (coreRef.current) coreRef.current.style.opacity = targetOp;
      if (ringRef.current) ringRef.current.style.opacity = targetOp;
    };

    const tick = (now: number) => {
      if (disposed) return;

      const dt = Math.min(0.05, Math.max(0.001, (now - lastNow) / 1000));
      lastNow = now;

      // Frame-rate independent fast exponential spring (crisp 60Hz/120Hz/240Hz parity)
      const followAlpha = 1 - Math.exp(-24 * dt);
      const scaleAlpha = 1 - Math.exp(-18 * dt);

      const dx = mouseX - ringX;
      const dy = mouseY - ringY;
      ringX += dx * followAlpha;
      ringY += dy * followAlpha;

      const targetRingScale = isDown ? 0.8 : isHover ? 1.48 : 1;
      const targetCoreScale = isDown ? 1.25 : isHover ? 0.65 : 1;
      const targetRot = isHover ? 45 : Math.max(-18, Math.min(18, dx * 0.45));

      ringScale += (targetRingScale - ringScale) * scaleAlpha;
      coreScale += (targetCoreScale - coreScale) * scaleAlpha;
      ringRot += (targetRot - ringRot) * scaleAlpha;

      if (coreRef.current) {
        coreRef.current.style.transform = `translate3d(${mouseX.toFixed(2)}px, ${mouseY.toFixed(2)}px, 0) translate3d(-50%, -50%, 0) rotate(45deg) scale(${coreScale.toFixed(3)})`;
      }

      if (ringRef.current) {
        ringRef.current.style.transform = `translate3d(${ringX.toFixed(2)}px, ${ringY.toFixed(2)}px, 0) translate3d(-50%, -50%, 0) rotate(${ringRot.toFixed(2)}deg) scale(${ringScale.toFixed(3)})`;
      }

      const settled =
        Math.abs(dx) < 0.08 &&
        Math.abs(dy) < 0.08 &&
        Math.abs(targetRingScale - ringScale) < 0.003 &&
        Math.abs(targetCoreScale - coreScale) < 0.003 &&
        Math.abs(targetRot - ringRot) < 0.08;

      if (!settled && visible) {
        rafId = requestAnimationFrame(tick);
      } else {
        rafId = 0;
      }
    };

    const wake = () => {
      if (!rafId && !disposed) {
        lastNow = performance.now();
        rafId = requestAnimationFrame(tick);
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') {
        visible = false;
        applyVisibility();
        return;
      }

      mouseX = e.clientX;
      mouseY = e.clientY;

      if (!visible) {
        ringX = mouseX;
        ringY = mouseY;
        visible = true;
      }

      const target = e.target as Element | null;
      isInput = Boolean(target?.closest(TEXT_INPUT_SELECTOR));
      isHover = !isInput && Boolean(target?.closest(INTERACTIVE_SELECTOR));

      applyVisibility();

      // Snap inner pointer 1:1 instantly inside event handler too for zero-latency click feel
      if (coreRef.current) {
        coreRef.current.style.transform = `translate3d(${mouseX.toFixed(2)}px, ${mouseY.toFixed(2)}px, 0) translate3d(-50%, -50%, 0) rotate(45deg) scale(${coreScale.toFixed(3)})`;
      }

      if (ringRef.current) {
        ringRef.current.dataset.hover = isHover ? 'true' : 'false';
      }

      wake();
    };

    const onPointerDown = (e: PointerEvent) => {
      if (e.pointerType === 'touch' || isInput) return;
      isDown = true;
      mouseX = e.clientX;
      mouseY = e.clientY;

      const wave = waveRef.current;
      if (wave) {
        wave.style.left = '0px';
        wave.style.top = '0px';
        wave.animate(
          [
            {
              transform: `translate3d(${mouseX.toFixed(1)}px, ${mouseY.toFixed(1)}px, 0) translate3d(-50%, -50%, 0) scale(0.45)`,
              opacity: 0.72,
            },
            {
              transform: `translate3d(${mouseX.toFixed(1)}px, ${mouseY.toFixed(1)}px, 0) translate3d(-50%, -50%, 0) scale(2.1)`,
              opacity: 0,
            },
          ],
          {
            duration: 320,
            easing: 'cubic-bezier(0.16, 1, 0.3, 1)',
            fill: 'forwards',
          }
        );
      }

      wake();
    };

    const onPointerUp = () => {
      isDown = false;
      wake();
    };

    const onLeave = () => {
      visible = false;
      isHover = false;
      isDown = false;
      applyVisibility();
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    window.addEventListener('pointerup', onPointerUp, { passive: true });
    document.addEventListener('mouseleave', onLeave);
    window.addEventListener('blur', onLeave);

    return () => {
      disposed = true;
      if (rafId) cancelAnimationFrame(rafId);
      document.documentElement.classList.remove('spider-cursor-active');
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointerup', onPointerUp);
      document.removeEventListener('mouseleave', onLeave);
      window.removeEventListener('blur', onLeave);
    };
  }, [supported]);

  if (!supported) return null;

  const primaryColor = isDark ? '#EF2B3C' : '#D61F2C';
  const secondaryColor = isDark ? 'rgba(245, 245, 247, 0.72)' : '#1D4ED8';

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[210] overflow-hidden">
      {/* Click spider-sense ripple */}
      <div
        ref={waveRef}
        className="absolute h-8 w-8 rounded-full border will-change-transform"
        style={{
          opacity: 0,
          borderColor: primaryColor,
          boxShadow: `0 0 12px ${primaryColor}`,
        }}
      />

      {/* Trailing Spider-Man web-reticle ring */}
      <div
        ref={ringRef}
        data-hover="false"
        className="group absolute left-0 top-0 h-9 w-9 will-change-transform transition-[opacity] duration-150"
        style={{
          opacity: 0,
          transform: 'translate3d(-100px, -100px, 0)',
        }}
      >
        <svg viewBox="0 0 40 40" fill="none" className="h-full w-full">
          {/* Outer split suit ring */}
          <circle
            cx="20"
            cy="20"
            r="16.5"
            stroke={secondaryColor}
            strokeWidth="1.2"
            strokeDasharray="18 7.9"
            className="transition-colors duration-150 group-data-[hover=true]:stroke-[var(--accent)]"
          />
          {/* Subtle inner precision crimson web ticks */}
          <line x1="20" y1="2" x2="20" y2="7.5" stroke={primaryColor} strokeWidth="1.4" strokeLinecap="round" />
          <line x1="20" y1="32.5" x2="20" y2="38" stroke={primaryColor} strokeWidth="1.4" strokeLinecap="round" />
          <line x1="2" y1="20" x2="7.5" y2="20" stroke={primaryColor} strokeWidth="1.4" strokeLinecap="round" />
          <line x1="32.5" y1="20" x2="38" y2="20" stroke={primaryColor} strokeWidth="1.4" strokeLinecap="round" />
        </svg>
      </div>

      {/* Zero-lag 1:1 Spider diamond core */}
      <div
        ref={coreRef}
        className="absolute left-0 top-0 h-[7px] w-[7px] border will-change-transform transition-[opacity] duration-150"
        style={{
          opacity: 0,
          backgroundColor: primaryColor,
          borderColor: isDark ? '#F5F5F7' : '#FFFFFF',
          boxShadow: `0 0 10px ${primaryColor}`,
          transform: 'translate3d(-100px, -100px, 0)',
        }}
      />
    </div>
  );
}
