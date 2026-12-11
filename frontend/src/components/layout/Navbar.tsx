import { ArrowUpRight } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useLenis } from '../../context/useLenis';
import { SpiderCornerWeb } from '../ui/SpiderCornerWeb';
import { ThemeToggle } from '../ui/ThemeToggle';

interface NavbarProps {
  brandMark: string;
  activeSection: string;
  email: string;
  githubUrl: string | null;
  linkedinUrl: string | null;
}

const NAV_ITEMS = [
  { id: 'hero', label: 'Overview' },
  { id: 'work', label: 'Selected Work' },
  { id: 'about', label: 'About' },
  { id: 'stack', label: 'Capabilities' },
  { id: 'timeline', label: 'Experience' },
  { id: 'contact', label: 'Contact' },
];

export function Navbar({
  brandMark,
  activeSection,
  email,
  githubUrl,
  linkedinUrl,
}: NavbarProps) {
  const { scrollTo, stop, start } = useLenis();
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const scrolledRef = useRef(false);
  const progressWrapRef = useRef<HTMLDivElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const progressDiamondRef = useRef<HTMLSpanElement>(null);
  const trackWidthRef = useRef(0);
  const maxScrollRef = useRef(0);

  useEffect(() => {
    const measure = () => {
      trackWidthRef.current = progressWrapRef.current?.clientWidth ?? window.innerWidth;
      maxScrollRef.current = Math.max(
        0,
        document.documentElement.scrollHeight - window.innerHeight
      );
    };

    const syncScroll = () => {
      const y = window.scrollY;
      const isScrolled = y > 20;
      if (isScrolled !== scrolledRef.current) {
        scrolledRef.current = isScrolled;
        setScrolled(isScrolled);
      }

      if (maxScrollRef.current <= 0) {
        maxScrollRef.current = Math.max(
          0,
          document.documentElement.scrollHeight - window.innerHeight
        );
      }
      const p = maxScrollRef.current > 0 ? Math.min(1, Math.max(0, y / maxScrollRef.current)) : 0;

      if (progressWrapRef.current) {
        progressWrapRef.current.style.opacity = p > 0.01 && !menuOpen ? '1' : '0';
      }
      if (progressBarRef.current) {
        progressBarRef.current.style.transform = `scaleX(${p.toFixed(4)})`;
      }
      if (progressDiamondRef.current) {
        const w = trackWidthRef.current || window.innerWidth;
        const x = Math.max(4, Math.min(w - 4, p * w));
        progressDiamondRef.current.style.transform = `translate3d(${x.toFixed(1)}px, -50%, 0) rotate(45deg)`;
      }
    };

    let rafId = 0;
    const onScroll = () => {
      if (rafId) return;
      rafId = requestAnimationFrame(() => {
        rafId = 0;
        syncScroll();
      });
    };

    const resizeObserver = new ResizeObserver(() => {
      measure();
      syncScroll();
    });
    resizeObserver.observe(document.documentElement);

    measure();
    syncScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', measure, { passive: true });
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', measure);
    };
  }, [menuOpen]);

  useEffect(() => {
    if (menuOpen) {
      stop();
    } else {
      start();
    }
  }, [menuOpen, stop, start]);

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [menuOpen]);

  const handleNav = (id: string) => {
    setMenuOpen(false);
    scrollTo(`#${id}`, -72);
  };

  return (
    <>
      <header
        className="fixed inset-x-0 top-0 z-50 transition-colors duration-200"
        style={{
          backgroundColor: scrolled && !menuOpen
            ? 'color-mix(in srgb, var(--bg-page) 86%, transparent)'
            : 'transparent',
          backdropFilter: scrolled && !menuOpen ? 'blur(14px)' : 'none',
          borderBottom: scrolled && !menuOpen ? '1px solid var(--border-hairline)' : '1px solid transparent',
        }}
      >
        <div className="flex h-16 w-full items-center justify-between px-5 sm:h-20 sm:px-8 lg:px-14 xl:px-20">
          <button
            type="button"
            onClick={() => handleNav('hero')}
            className="focus-ring rounded-[6px] py-1 text-left text-[16px] font-semibold tracking-[-0.02em] sm:text-[18px]"
            style={{ color: 'var(--text-primary)' }}
          >
            {brandMark}
          </button>

          <div className="flex items-center gap-2.5">
            <ThemeToggle />

            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={menuOpen}
              className="focus-ring inline-flex h-10 items-center gap-3 rounded-[8px] border px-3.5 text-[13px] font-medium transition-colors duration-150"
              style={{
                backgroundColor: menuOpen ? 'var(--cta-bg)' : 'var(--bg-surface)',
                borderColor: menuOpen ? 'var(--cta-bg)' : 'var(--border-hairline)',
                color: menuOpen ? 'var(--cta-ink)' : 'var(--text-primary)',
              }}
            >
              <span className="hidden sm:inline">{menuOpen ? 'Close' : 'Menu'}</span>
              <span className="relative flex h-3.5 w-4 flex-col items-center justify-center">
                <span
                  className="block h-[1.5px] w-4 transition-transform duration-200"
                  style={{
                    backgroundColor: 'currentColor',
                    transform: menuOpen ? 'translateY(1px) rotate(45deg)' : 'translateY(-3px)',
                  }}
                />
                <span
                  className="block h-[1.5px] w-4 transition-transform duration-200"
                  style={{
                    backgroundColor: 'currentColor',
                    transform: menuOpen ? 'translateY(-0.5px) rotate(-45deg)' : 'translateY(3px)',
                  }}
                />
              </span>
            </button>
          </div>
        </div>

        {/* Web-shooter silk thread scroll tracker */}
        <div
          ref={progressWrapRef}
          className="relative h-[2px] w-full transition-opacity duration-200"
          style={{ opacity: 0 }}
        >
          <div
            ref={progressBarRef}
            className="h-full w-full origin-left will-change-transform"
            style={{
              backgroundColor: 'var(--accent)',
              transform: 'scaleX(0)',
            }}
          />
          <span
            ref={progressDiamondRef}
            aria-hidden="true"
            className="pointer-events-none absolute left-0 top-1/2 h-2 w-2 -ml-1 border will-change-transform"
            style={{
              backgroundColor: 'var(--bg-page)',
              borderColor: 'var(--accent)',
              boxShadow: '0 0 8px var(--accent)',
              transform: 'translate3d(4px, -50%, 0) rotate(45deg)',
            }}
          />
        </div>
      </header>

      {/* Full-Screen Modern Hamburger Menu Screen */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
            data-lenis-prevent=""
            className="fixed inset-0 z-40 flex flex-col justify-between overflow-y-auto overscroll-contain px-5 pb-8 pt-24 touch-pan-y sm:px-8 sm:pb-12 sm:pt-28 lg:px-14 xl:px-20"
            style={{
              backgroundColor: 'var(--bg-page)',
              WebkitOverflowScrolling: 'touch',
            }}
          >
            <SpiderCornerWeb
              corner="top-right"
              autoDraw
              className="pointer-events-none absolute right-0 top-0 h-52 w-52 opacity-25 sm:h-72 sm:w-72"
            />
            <nav
              aria-label="Full screen navigation"
              className="my-auto grid w-full gap-8 lg:grid-cols-12 lg:items-end"
            >
              <div className="divide-y border-y lg:col-span-8" style={{ borderColor: 'var(--border-hairline)' }}>
                {NAV_ITEMS.map((item, idx) => {
                  const isActive = activeSection === item.id;
                  return (
                    <motion.div
                      key={item.id}
                      initial={{ opacity: 0, y: 18 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 10 }}
                      transition={{
                        duration: 0.32,
                        delay: idx * 0.04,
                        ease: [0.16, 1, 0.3, 1],
                      }}
                    >
                      <button
                        type="button"
                        onClick={() => handleNav(item.id)}
                        className="focus-ring group flex w-full items-center justify-between py-4 text-left sm:py-5"
                      >
                        <span
                          className="font-poster text-[42px] leading-[0.9] transition-colors duration-150 sm:text-[64px] lg:text-[76px]"
                          style={{
                            color: isActive ? 'var(--accent)' : 'var(--text-primary)',
                          }}
                        >
                          {item.label}
                        </span>
                        <ArrowUpRight
                          size={22}
                          strokeWidth={1.5}
                          className="transition-transform duration-150 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                          style={{
                            color: isActive ? 'var(--accent)' : 'var(--text-muted)',
                          }}
                        />
                      </button>
                    </motion.div>
                  );
                })}
              </div>

              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.3, delay: 0.16 }}
                className="flex flex-col justify-between gap-8 lg:col-span-4 lg:pl-10"
              >
                <div>
                  <p className="text-[13px]" style={{ color: 'var(--text-muted)' }}>
                    Direct contact
                  </p>
                  <a
                    href={`mailto:${email}`}
                    className="mt-2 block text-[18px] font-medium hover:underline sm:text-[20px]"
                    style={{ color: 'var(--text-primary)' }}
                  >
                    {email}
                  </a>
                </div>

                <div>
                  <p className="text-[13px]" style={{ color: 'var(--text-muted)' }}>
                    Links & Administration
                  </p>
                  <div className="mt-3 flex flex-col gap-2.5 text-[15px] font-medium">
                    {githubUrl && (
                      <a
                        href={githubUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex w-max items-center gap-1.5"
                        style={{ color: 'var(--text-secondary)' }}
                      >
                        GitHub
                        <ArrowUpRight size={15} strokeWidth={1.5} />
                      </a>
                    )}
                    {linkedinUrl && (
                      <a
                        href={linkedinUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex w-max items-center gap-1.5"
                        style={{ color: 'var(--text-secondary)' }}
                      >
                        LinkedIn
                        <ArrowUpRight size={15} strokeWidth={1.5} />
                      </a>
                    )}
                    <Link
                      to="/admin"
                      onClick={() => setMenuOpen(false)}
                      className="mt-2 inline-flex w-max items-center gap-1.5"
                      style={{ color: 'var(--accent)' }}
                    >
                      Manage portfolio (Admin)
                      <ArrowUpRight size={15} strokeWidth={1.5} />
                    </Link>
                  </div>
                </div>
              </motion.div>
            </nav>

            <div
              className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t pt-5 text-[13px]"
              style={{ borderColor: 'var(--border-hairline)', color: 'var(--text-muted)' }}
            >
              <span>Hyderpora, Jammu &amp; Kashmir</span>
              <span>Available for freelance &amp; full-time engineering</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
