import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  ArrowDown,
  ArrowUp,
  ArrowUpRight,
  Check,
  Code2,
  Database,
  FileText,
  Layers,
  Mail,
  Phone,
  Send,
  Terminal,
  Workflow,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { Fragment, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { EditorialAboutReveal } from '../components/about/EditorialAboutReveal';
import { EditorialPortraitStage } from '../components/hero/EditorialPortraitStage';
import { Navbar } from '../components/layout/Navbar';
import { ProjectModal } from '../components/projects/ProjectModal';
import { ProjectPreview } from '../components/projects/ProjectPreview';
import { SocialPlatformIcon } from '../components/ui/SocialPlatformIcon';
import { SpiderCornerWeb } from '../components/ui/SpiderCornerWeb';
import { SpiderCursor } from '../components/ui/SpiderCursor';
import { SpiderPreloader } from '../components/ui/SpiderPreloader';
import { SpiderSenseBrackets } from '../components/ui/SpiderSenseBrackets';
import { TimelineSpiderSpine, TimelineWebNode } from '../components/ui/SpiderTimelineCrawler';
import { useLenis } from '../context/useLenis';
import { api } from '../lib/api';
import { cachePortfolio, getInitialPortfolio } from '../lib/defaultPortfolio';
import { DEFAULT_POSES, resolveHeroAsset, resolvePoseContent } from '../lib/heroAssets';
import { resolveSocialLinks } from '../lib/socialLinks';
import type { PortfolioPayload, ProjectItem, SkillItem } from '../types/portfolio';

gsap.registerPlugin(ScrollTrigger, useGSAP);

const SECTION_IDS = ['hero', 'work', 'about', 'stack', 'timeline', 'contact'] as const;
const CURRENT_YEAR = new Date().getFullYear();

const STACK_NOTES: Record<string, string> = {
  Frontend: 'Responsive interfaces, component architecture, and interactive WebGL experiences.',
  'Backend & APIs': 'Clean MVC services, REST endpoints, authentication, and admin workflows.',
  'Database & Security': 'Relational schemas, input validation, Sanctum tokens, and auth guards.',
  'Tooling & Practices': 'Version control, debugging, server tuning, and production launches.',
};

export function PortfolioPage() {
  const [data, setData] = useState<PortfolioPayload>(() => getInitialPortfolio());
  const [preloaderDone, setPreloaderDone] = useState(false);
  const [heroRevealed, setHeroRevealed] = useState(false);
  const [activeSection, setActiveSection] = useState<string>('hero');
  const activeSectionRef = useRef<string>('hero');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);
  const [timelineTab, setTimelineTab] = useState<'all' | 'work' | 'education'>('all');
  const [heroState, setHeroState] = useState<{ index: number; direction: 1 | -1 }>({
    index: 0,
    direction: 1,
  });

  const handleRevealStart = useCallback(() => {
    setHeroRevealed(true);
  }, []);

  const handlePreloaderComplete = useCallback(() => {
    setPreloaderDone(true);
  }, []);

  const handleHeroPoseChange = useCallback((nextIdx: number) => {
    setHeroState((prev) =>
      prev.index === nextIdx
        ? prev
        : { index: nextIdx, direction: nextIdx >= prev.index ? 1 : -1 }
    );
  }, []);

  const [contactForm, setContactForm] = useState({
    name: '',
    email: '',
    project_type: 'Web Application',
    subject: '',
    message: '',
  });
  const [contactState, setContactState] = useState<{
    submitting: boolean;
    error: string | null;
    success: string | null;
  }>({ submitting: false, error: null, success: null });

  const pageRef = useRef<HTMLDivElement>(null);
  const heroScrollRef = useRef<number>(0);
  const hasPlayedIntroRef = useRef(false);
  const timelineSpiderCarriageRef = useRef<HTMLDivElement>(null);
  const timelineSpiderOrientRef = useRef<HTMLDivElement>(null);
  const timelineSpiderBodyRef = useRef<HTMLDivElement>(null);
  const { scrollTo, stop: stopLenis, start: startLenis } = useLenis();

  useEffect(() => {
    let mounted = true;
    api
      .getPortfolio()
      .then((payload) => {
        if (!mounted || !payload?.profile) return;
        cachePortfolio(payload);
        setData((prev) =>
          JSON.stringify(prev) === JSON.stringify(payload) ? prev : payload
        );
        if (payload.profile.meta_title) {
          document.title = payload.profile.meta_title;
        }
      })
      .catch(() => {
        // Keep bootstrapped or cached state
      });
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    if (selectedProject) stopLenis();
    else startLenis();
  }, [selectedProject, stopLenis, startLenis]);

  useEffect(() => {
    let sectionOffsets: { id: string; top: number }[] = [];

    const measureSections = () => {
      sectionOffsets = SECTION_IDS.map((id) => {
        const el = document.getElementById(id);
        return { id, top: el ? el.offsetTop : Number.MAX_SAFE_INTEGER };
      });
    };

    const syncActiveSection = () => {
      const triggerY = window.scrollY + window.innerHeight * 0.35;
      let current: string = 'hero';
      for (let i = 0; i < sectionOffsets.length; i++) {
        if (sectionOffsets[i].top <= triggerY) {
          current = sectionOffsets[i].id;
        }
      }
      if (current !== activeSectionRef.current) {
        activeSectionRef.current = current;
        setActiveSection(current);
      }
    };

    let rafId = 0;
    const onScroll = () => {
      if (rafId) return;
      rafId = requestAnimationFrame(() => {
        rafId = 0;
        syncActiveSection();
      });
    };

    const resizeObserver = new ResizeObserver(() => {
      measureSections();
      syncActiveSection();
    });
    resizeObserver.observe(document.documentElement);

    measureSections();
    syncActiveSection();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', measureSections, { passive: true });
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', measureSections);
    };
  }, []);

  const categories = useMemo(() => {
    const unique = Array.from(new Set(data.projects.map((p) => p.category)));
    return ['All', ...unique];
  }, [data.projects]);

  const filteredProjects = useMemo(() => {
    if (selectedCategory === 'All') return data.projects;
    return data.projects.filter((p) => p.category === selectedCategory);
  }, [data.projects, selectedCategory]);

  const featuredProjects = useMemo(
    () => filteredProjects.filter((p) => p.featured),
    [filteredProjects]
  );

  const otherProjects = useMemo(
    () => filteredProjects.filter((p) => !p.featured),
    [filteredProjects]
  );

  const groupedSkills = useMemo(() => {
    const map = new Map<string, SkillItem[]>();
    for (const s of data.skills) {
      const list = map.get(s.category) ?? [];
      list.push(s);
      map.set(s.category, list);
    }
    return Array.from(map.entries());
  }, [data.skills]);

  const visibleExperiences = useMemo(() => {
    if (timelineTab === 'all') return data.experiences;
    return data.experiences.filter((e) => e.type === timelineTab);
  }, [data.experiences, timelineTab]);

  useEffect(() => {
    if (!heroRevealed || hasPlayedIntroRef.current) return;
    hasPlayedIntroRef.current = true;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const ctx = gsap.context(() => {
      gsap
        .timeline({ delay: 0.16, defaults: { ease: 'power3.out' } })
        .fromTo(
          '.hero-poster-word',
          { yPercent: 52, opacity: 0 },
          { yPercent: 0, opacity: 1, duration: 0.85, clearProps: 'transform' }
        )
        .fromTo(
          '.hero-fade-reveal',
          { y: 18, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.65, stagger: 0.08, clearProps: 'transform' },
          '-=0.52'
        );
    }, pageRef);

    return () => ctx.revert();
  }, [heroRevealed]);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add(
        {
          desktop: '(min-width: 768px) and (prefers-reduced-motion: no-preference)',
          mobile: '(max-width: 767px) and (prefers-reduced-motion: no-preference)',
        },
        (context) => {
          const isMobile = Boolean(context.conditions?.mobile);

          // Bidirectional Hero scroll choreography across sticky runway (Studio -> Hood -> Street)
          ScrollTrigger.create({
            trigger: '#hero',
            start: 'top top',
            end: 'bottom bottom',
            scrub: true,
            onUpdate: (self) => {
              heroScrollRef.current = self.progress;
            },
          });

          gsap.fromTo(
            '.hero-poster-word',
            { y: 0, scale: 1, opacity: 1 },
            {
              y: isMobile ? -14 : -36,
              scale: isMobile ? 1.025 : 1.055,
              opacity: 0.72,
              ease: 'none',
              force3D: true,
              scrollTrigger: {
                trigger: '#hero',
                start: 'top top',
                end: 'bottom bottom',
                scrub: 0.35,
              },
            }
          );

          gsap.to('.hero-side-col', {
            y: isMobile ? -10 : -24,
            opacity: 0.25,
            ease: 'none',
            force3D: true,
            scrollTrigger: {
              trigger: '#hero',
              start: '75% bottom',
              end: 'bottom top',
              scrub: 0.35,
            },
          });

          // ABOUT: editorial clip reveal + continuous inner portrait parallax + Spider-Man corner web draw
          gsap.fromTo(
            '.about-web .spider-web-stroke',
            { strokeDashoffset: 1 },
            {
              strokeDashoffset: 0,
              stagger: 0.04,
              ease: 'none',
              scrollTrigger: {
                trigger: '#about',
                start: 'top 84%',
                end: 'top 38%',
                scrub: 0.55,
              },
            }
          );

          gsap.fromTo(
            '.about-portrait-frame',
            { clipPath: 'inset(12% 0% 12% 0% round 12px)', y: 24, opacity: 0.45 },
            {
              clipPath: 'inset(0% 0% 0% 0% round 12px)',
              y: 0,
              opacity: 1,
              ease: 'none',
              scrollTrigger: {
                trigger: '#about',
                start: 'top 90%',
                end: 'top 44%',
                scrub: 0.55,
              },
            }
          );

          gsap.fromTo(
            '.about-portrait-img',
            { yPercent: isMobile ? -4 : -6, scale: 1.12 },
            {
              yPercent: isMobile ? 4 : 6,
              scale: 1.02,
              ease: 'none',
              scrollTrigger: {
                trigger: '#about',
                start: 'top bottom',
                end: 'bottom top',
                scrub: 0.4,
              },
            }
          );

          gsap.fromTo(
            '.about-heading-reveal',
            { clipPath: 'inset(0% 0% 100% 0%)', y: 28, opacity: 0.25 },
            {
              clipPath: 'inset(0% 0% 0% 0%)',
              y: 0,
              opacity: 1,
              ease: 'none',
              scrollTrigger: {
                trigger: '#about',
                start: 'top 88%',
                end: 'top 54%',
                scrub: 0.5,
              },
            }
          );

          gsap.fromTo(
            '.about-bio-reveal',
            { y: isMobile ? 16 : 24, opacity: 0.25 },
            {
              y: 0,
              opacity: 1,
              ease: 'none',
              scrollTrigger: {
                trigger: '.about-bio-reveal',
                start: 'top 90%',
                end: 'top 62%',
                scrub: 0.5,
              },
            }
          );

          gsap.utils.toArray<HTMLElement>('.about-meta-row').forEach((row, idx) => {
            gsap.fromTo(
              row,
              { x: isMobile ? 0 : -14, y: 14, opacity: 0.2 },
              {
                x: 0,
                y: 0,
                opacity: 1,
                ease: 'none',
                scrollTrigger: {
                  trigger: row,
                  start: 'top 92%',
                  end: 'top 68%',
                  scrub: 0.45,
                },
                delay: idx * 0.02,
              }
            );
          });

          // CONTACT: corner web weave + heading curtain + channels + sculpted form card + footer reveal
          gsap.fromTo(
            '.contact-web .spider-web-stroke',
            { strokeDashoffset: 1 },
            {
              strokeDashoffset: 0,
              stagger: 0.04,
              ease: 'none',
              scrollTrigger: {
                trigger: '#contact',
                start: 'top 86%',
                end: 'top 42%',
                scrub: 0.55,
              },
            }
          );

          gsap.fromTo(
            '.contact-heading-reveal',
            { clipPath: 'inset(0% 0% 100% 0%)', y: 26, opacity: 0.25 },
            {
              clipPath: 'inset(0% 0% 0% 0%)',
              y: 0,
              opacity: 1,
              ease: 'none',
              scrollTrigger: {
                trigger: '#contact',
                start: 'top 90%',
                end: 'top 55%',
                scrub: 0.5,
              },
            }
          );

          gsap.utils.toArray<HTMLElement>('.contact-channel-card').forEach((item, idx) => {
            gsap.fromTo(
              item,
              { y: 20, opacity: 0.25 },
              {
                y: 0,
                opacity: 1,
                ease: 'none',
                scrollTrigger: {
                  trigger: item,
                  start: 'top 93%',
                  end: 'top 68%',
                  scrub: 0.45,
                },
                delay: idx * 0.03,
              }
            );
          });

          gsap.fromTo(
            '.contact-form-panel',
            { clipPath: 'inset(6% 0% 6% 0% round 12px)', y: 28, scale: 0.975, opacity: 0.3 },
            {
              clipPath: 'inset(0% 0% 0% 0% round 12px)',
              y: 0,
              scale: 1,
              opacity: 1,
              ease: 'none',
              scrollTrigger: {
                trigger: '.contact-form-panel',
                start: 'top 92%',
                end: 'top 54%',
                scrub: 0.55,
              },
            }
          );

          gsap.fromTo(
            '#contact-silk-thread',
            { scaleX: 0 },
            {
              scaleX: 1,
              ease: 'none',
              scrollTrigger: {
                trigger: '.contact-form-panel',
                start: 'top 90%',
                end: 'top 52%',
                scrub: 0.45,
              },
            }
          );

          gsap.fromTo(
            '.footer-reveal',
            { y: 14, opacity: 0.3 },
            {
              y: 0,
              opacity: 1,
              ease: 'none',
              scrollTrigger: {
                trigger: '.footer-reveal',
                start: 'top 98%',
                end: 'bottom bottom',
                scrub: 0.45,
              },
            }
          );
        }
      );

      return () => mm.revert();
    },
    { scope: pageRef }
  );

  // STACK & CAPABILITIES bidirectional scroll choreography (refreshes cleanly when API skills load)
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(
        {
          desktop: '(min-width: 768px) and (prefers-reduced-motion: no-preference)',
          mobile: '(max-width: 767px) and (prefers-reduced-motion: no-preference)',
        },
        (context) => {
          const isMobile = Boolean(context.conditions?.mobile);

          gsap.fromTo(
            '.stack-heading-reveal',
            { clipPath: 'inset(0% 0% 100% 0%)', y: 26, letterSpacing: '-0.015em', opacity: 0.25 },
            {
              clipPath: 'inset(0% 0% 0% 0%)',
              y: 0,
              letterSpacing: '-0.035em',
              opacity: 1,
              ease: 'none',
              scrollTrigger: {
                trigger: '#stack',
                start: 'top 88%',
                end: 'top 54%',
                scrub: 0.5,
              },
            }
          );

          gsap.fromTo(
            '.stack-web .spider-web-stroke',
            { strokeDashoffset: 1 },
            {
              strokeDashoffset: 0,
              stagger: 0.04,
              ease: 'none',
              scrollTrigger: {
                trigger: '#stack',
                start: 'top 86%',
                end: 'top 42%',
                scrub: 0.55,
              },
            }
          );

          gsap.fromTo(
            '#stack-silk-thread',
            { scaleX: 0 },
            {
              scaleX: 1,
              ease: 'none',
              scrollTrigger: {
                trigger: '#stack',
                start: 'top 84%',
                end: 'top 46%',
                scrub: 0.5,
              },
            }
          );

          gsap.utils.toArray<HTMLElement>('.stack-quadrant').forEach((quad, idx) => {
            const altY = !isMobile && idx % 2 === 1 ? 38 : 26;
            const swingRot = isMobile ? 0 : idx % 2 === 0 ? -1.5 : 1.5;
            gsap.fromTo(
              quad,
              { y: altY, rotate: swingRot, opacity: 0.25 },
              {
                y: 0,
                rotate: 0,
                opacity: 1,
                ease: 'none',
                scrollTrigger: {
                  trigger: quad,
                  start: 'top 92%',
                  end: 'top 56%',
                  scrub: 0.5,
                },
              }
            );
          });

          gsap.utils.toArray<HTMLElement>('.stack-icon-badge').forEach((badge) => {
            gsap.fromTo(
              badge,
              { scale: 0.75, rotate: -10 },
              {
                scale: 1,
                rotate: 0,
                ease: 'none',
                scrollTrigger: {
                  trigger: badge,
                  start: 'top 90%',
                  end: 'top 62%',
                  scrub: 0.45,
                },
              }
            );
          });

          gsap.fromTo(
            '.stack-skill-item',
            { y: 10, opacity: 0.25 },
            {
              y: 0,
              opacity: 1,
              stagger: 0.02,
              ease: 'none',
              scrollTrigger: {
                trigger: '#stack-grid',
                start: 'top 84%',
                end: 'top 42%',
                scrub: 0.5,
              },
            }
          );
        }
      );

      ScrollTrigger.refresh();
      return () => mm.revert();
    },
    { scope: pageRef, dependencies: [groupedSkills.length] }
  );

  // TIMELINE bidirectional rail & milestone choreography (re-binds cleanly on tab switch)
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(
        {
          desktop: '(min-width: 768px) and (prefers-reduced-motion: no-preference)',
          mobile: '(max-width: 767px) and (prefers-reduced-motion: no-preference)',
        },
        (context) => {
          const isMobile = Boolean(context.conditions?.mobile);

          gsap.fromTo(
            '.timeline-web .spider-web-stroke',
            { strokeDashoffset: 1 },
            {
              strokeDashoffset: 0,
              stagger: 0.04,
              ease: 'none',
              scrollTrigger: {
                trigger: '#timeline',
                start: 'top 86%',
                end: 'top 42%',
                scrub: 0.55,
              },
            }
          );

          gsap.fromTo(
            '#timeline-silk-thread',
            { scaleX: 0 },
            {
              scaleX: 1,
              ease: 'none',
              scrollTrigger: {
                trigger: '#timeline',
                start: 'top 86%',
                end: 'top 52%',
                scrub: 0.48,
              },
            }
          );

          gsap.fromTo(
            '.timeline-header-reveal',
            { clipPath: 'inset(0% 0% 100% 0%)', y: 24, opacity: 0.25 },
            {
              clipPath: 'inset(0% 0% 0% 0%)',
              y: 0,
              opacity: 1,
              ease: 'none',
              scrollTrigger: {
                trigger: '#timeline',
                start: 'top 90%',
                end: 'top 58%',
                scrub: 0.5,
              },
            }
          );

          gsap.fromTo(
            '.timeline-spine-fill',
            { scaleY: 0 },
            {
              scaleY: 1,
              ease: 'none',
              scrollTrigger: {
                trigger: '#timeline-list',
                start: 'top 76%',
                end: 'bottom 64%',
                scrub: 0.4,
              },
            }
          );

          const carriageEl = timelineSpiderCarriageRef.current;
          const orientEl = timelineSpiderOrientRef.current;
          const bodyEl = timelineSpiderBodyRef.current;
          const legA = gsap.utils.toArray<SVGGElement>('.timeline-leg-a');
          const legB = gsap.utils.toArray<SVGGElement>('.timeline-leg-b');

          if (carriageEl) {
            let lastProgress = 0;
            let currentFacing: 'down' | 'up' = 'down';
            const stepCycles = Math.max(4, visibleExperiences.length * 3.6);

            if (orientEl) gsap.set(orientEl, { rotate: 0 });
            if (bodyEl) gsap.set(bodyEl, { rotate: 0 });
            [...legA, ...legB].forEach((leg) => {
              gsap.set(leg, { rotate: 0, svgOrigin: leg.dataset.joint || '24 26' });
            });

            let spiderTween: gsap.core.Tween | null = null;
            spiderTween = gsap.fromTo(
              carriageEl,
              { top: '0%' },
              {
                top: '100%',
                ease: 'none',
                scrollTrigger: {
                  trigger: '#timeline-list',
                  start: 'top 76%',
                  end: 'bottom 64%',
                  scrub: 0.4,
                },
                onUpdate: () => {
                  if (!spiderTween) return;
                  const progress = spiderTween.progress();
                  const delta = progress - lastProgress;
                  lastProgress = progress;

                  // Flip orientation cleanly when descending vs climbing back up the web
                  if (delta > 0.00035 && currentFacing !== 'down') {
                    currentFacing = 'down';
                    if (orientEl) {
                      gsap.to(orientEl, {
                        rotate: 0,
                        duration: 0.34,
                        ease: 'power2.out',
                        overwrite: 'auto',
                      });
                    }
                  } else if (delta < -0.00035 && currentFacing !== 'up') {
                    currentFacing = 'up';
                    if (orientEl) {
                      gsap.to(orientEl, {
                        rotate: 180,
                        duration: 0.34,
                        ease: 'power2.out',
                        overwrite: 'auto',
                      });
                    }
                  }

                  // Gentle organic pendulum sway proportional to scroll travel
                  if (bodyEl) {
                    const targetLean = progress <= 0.004 ? 0 : Math.max(-7, Math.min(7, delta * 950));
                    gsap.set(bodyEl, { rotate: targetLean });
                  }

                  // Synchronized 8-leg alternating tetrapod crawl cycle locked to scroll progress
                  const gaitPhase = progress * Math.PI * 2 * stepCycles;
                  const swing = Math.sin(gaitPhase) * 11.5;

                  legA.forEach((leg) => {
                    gsap.set(leg, { rotate: swing, svgOrigin: leg.dataset.joint || '24 26' });
                  });
                  legB.forEach((leg) => {
                    gsap.set(leg, { rotate: -swing, svgOrigin: leg.dataset.joint || '24 26' });
                  });
                },
              }
            );
          }

          gsap.utils.toArray<HTMLElement>('.timeline-dot').forEach((dot) => {
            gsap.fromTo(
              dot,
              { scale: 0.45, opacity: 0.35 },
              {
                scale: 1,
                opacity: 1,
                ease: 'none',
                scrollTrigger: {
                  trigger: dot,
                  start: 'top 84%',
                  end: 'top 64%',
                  scrub: 0.35,
                },
              }
            );
          });

          gsap.utils.toArray<HTMLElement>('.timeline-row-tether').forEach((tether) => {
            gsap.fromTo(
              tether,
              { scaleX: 0 },
              {
                scaleX: 1,
                ease: 'none',
                scrollTrigger: {
                  trigger: tether,
                  start: 'top 84%',
                  end: 'top 64%',
                  scrub: 0.35,
                },
              }
            );
          });

          gsap.utils.toArray<HTMLElement>('.timeline-dot-ping').forEach((ring) => {
            gsap.fromTo(
              ring,
              { scale: 0.55, opacity: 0 },
              {
                scale: 1.9,
                opacity: 0.65,
                yoyo: true,
                repeat: 1,
                ease: 'none',
                scrollTrigger: {
                  trigger: ring,
                  start: 'top 82%',
                  end: 'top 52%',
                  scrub: 0.4,
                },
              }
            );
          });

          gsap.utils.toArray<HTMLElement>('.timeline-row').forEach((row) => {
            const leftCol = row.querySelector<HTMLElement>('.timeline-col-left');
            const rightCol = row.querySelector<HTMLElement>('.timeline-col-right');

            gsap.fromTo(
              row,
              { y: 20, opacity: 0.25 },
              {
                y: 0,
                opacity: 1,
                ease: 'none',
                scrollTrigger: {
                  trigger: row,
                  start: 'top 90%',
                  end: 'top 58%',
                  scrub: 0.45,
                },
              }
            );

            if (!isMobile && leftCol && rightCol) {
              gsap.fromTo(
                leftCol,
                { x: -16 },
                {
                  x: 0,
                  ease: 'none',
                  scrollTrigger: {
                    trigger: row,
                    start: 'top 90%',
                    end: 'top 58%',
                    scrub: 0.45,
                  },
                }
              );
              gsap.fromTo(
                rightCol,
                { x: 16 },
                {
                  x: 0,
                  ease: 'none',
                  scrollTrigger: {
                    trigger: row,
                    start: 'top 90%',
                    end: 'top 58%',
                    scrub: 0.45,
                  },
                }
              );
            }
          });
        }
      );

      ScrollTrigger.refresh();
      return () => mm.revert();
    },
    { scope: pageRef, dependencies: [timelineTab, visibleExperiences.length] }
  );

  // SELECTED WORK bidirectional header, card elevation & preview parallax
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(
        {
          desktop: '(min-width: 768px) and (prefers-reduced-motion: no-preference)',
          mobile: '(max-width: 767px) and (prefers-reduced-motion: no-preference)',
        },
        (context) => {
          const isMobile = Boolean(context.conditions?.mobile);

          gsap.fromTo(
            '.work-web .spider-web-stroke',
            { strokeDashoffset: 1 },
            {
              strokeDashoffset: 0,
              stagger: 0.04,
              ease: 'none',
              scrollTrigger: {
                trigger: '#work',
                start: 'top 86%',
                end: 'top 42%',
                scrub: 0.55,
              },
            }
          );

          gsap.fromTo(
            '#work-silk-thread',
            { scaleX: 0 },
            {
              scaleX: 1,
              ease: 'none',
              scrollTrigger: {
                trigger: '#work',
                start: 'top 86%',
                end: 'top 50%',
                scrub: 0.48,
              },
            }
          );

          gsap.fromTo(
            '.work-header-reveal',
            { clipPath: 'inset(0% 0% 100% 0%)', y: 26, opacity: 0.25 },
            {
              clipPath: 'inset(0% 0% 0% 0%)',
              y: 0,
              opacity: 1,
              ease: 'none',
              scrollTrigger: {
                trigger: '#work',
                start: 'top 90%',
                end: 'top 58%',
                scrub: 0.5,
              },
            }
          );

          gsap.utils.toArray<HTMLElement>('.project-scrub-card').forEach((card, idx) => {
            const staggerY = !isMobile && idx % 2 === 1 ? 38 : 24;
            const swingSkew = isMobile ? 0 : idx % 2 === 0 ? 1.4 : -1.4;
            gsap.fromTo(
              card,
              { y: staggerY, skewY: swingSkew, opacity: 0.28, scale: 0.965 },
              {
                y: 0,
                skewY: 0,
                opacity: 1,
                scale: 1,
                ease: 'none',
                scrollTrigger: {
                  trigger: card,
                  start: 'top 94%',
                  end: 'top 58%',
                  scrub: 0.5,
                },
              }
            );
          });

          gsap.utils.toArray<HTMLElement>('.project-preview-scrub').forEach((media) => {
            gsap.fromTo(
              media,
              { yPercent: isMobile ? -2 : -4, scale: 1.05 },
              {
                yPercent: isMobile ? 2 : 4,
                scale: 1,
                ease: 'none',
                scrollTrigger: {
                  trigger: media,
                  start: 'top bottom',
                  end: 'bottom top',
                  scrub: 0.4,
                },
              }
            );
          });
        }
      );

      ScrollTrigger.refresh();
      return () => mm.revert();
    },
    { scope: pageRef, dependencies: [selectedCategory, filteredProjects.length] }
  );

  const handleContactSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setContactState({ submitting: true, error: null, success: null });
    try {
      const res = await api.submitContact(contactForm);
      setContactState({ submitting: false, error: null, success: res.message });
      setContactForm({
        name: '',
        email: '',
        project_type: 'Web Application',
        subject: '',
        message: '',
      });
    } catch (err) {
      setContactState({
        submitting: false,
        error: err instanceof Error ? err.message : 'Unable to send message right now',
        success: null,
      });
    }
  };

  const { profile } = data;
  const poseList = profile.hero_poses && profile.hero_poses.length > 0 ? profile.hero_poses : DEFAULT_POSES;
  const safeHeroIdx = Math.max(0, Math.min(heroState.index, poseList.length - 1));
  const activeHeroPose = poseList[safeHeroIdx];
  const heroCopy = resolvePoseContent(activeHeroPose, safeHeroIdx, {
    fullName: profile.full_name,
    heroPosterText: profile.hero_poster_text,
    location: profile.location,
    languages: profile.languages,
  });
  const aboutPrimarySrc = resolveHeroAsset(profile.about_image_url, 'builtin:about_primary');
  const aboutHoverKey = profile.about_hover_image_url || 'builtin:about_hover';
  const aboutSecondarySrc = resolveHeroAsset(aboutHoverKey, 'builtin:about_hover');
  const aboutHoverFullBody = [
    'builtin:about_hover',
    'builtin:street',
    'builtin:hood',
    'builtin:studio',
  ].includes(aboutHoverKey);

  const primaryHeroImageSrc = resolveHeroAsset(poseList[0]?.image_url, DEFAULT_POSES[0].image_url);
  const socialLinks = useMemo(() => resolveSocialLinks(profile), [profile]);

  return (
    <div ref={pageRef} className="min-h-screen">
      <SpiderCursor enabled={heroRevealed} />

      {!preloaderDone && (
        <SpiderPreloader
          brandMark={profile.brand_mark}
          fullName={profile.full_name}
          primaryImageSrc={primaryHeroImageSrc}
          onRevealStart={handleRevealStart}
          onComplete={handlePreloaderComplete}
        />
      )}

      <div className={heroRevealed ? 'opacity-100' : 'pointer-events-none invisible opacity-0'}>
      <Navbar
        brandMark={profile.brand_mark}
        activeSection={activeSection}
        email={profile.email}
        socialLinks={socialLinks}
      />

      <main>
        {/* HERO — STICKY EDITORIAL SCROLL RUNWAY */}
        <section
          id="hero"
          className={`relative ${poseList.length > 1 ? 'min-h-[195svh] sm:min-h-[210svh] lg:min-h-[225svh]' : 'min-h-[100svh]'}`}
          style={{ backgroundColor: 'var(--bg-page)' }}
        >
          <div
            className="sticky top-0 flex h-[100svh] flex-col justify-between overflow-hidden pt-[58px] pb-4 sm:pt-20 sm:pb-8 lg:pt-24 lg:pb-12"
            style={
              preloaderDone
                ? undefined
                : {
                    transform: heroRevealed ? 'scale(1)' : 'scale(1.055)',
                    transition: 'transform 900ms cubic-bezier(0.16, 1, 0.3, 1) 160ms',
                  }
            }
          >
            {/* Mobile: expanded flex-1 centered portrait stage; Desktop: full-viewport overlay */}
            <div className="relative mx-auto flex-1 min-h-[300px] w-full sm:min-h-[400px] lg:static lg:flex-none lg:h-auto">
              {/* Edge-to-edge giant condensed display title UNDER the portrait */}
              <div className="pointer-events-none relative z-[1] w-full overflow-hidden px-4 pt-4 text-center sm:px-8 sm:pt-4 lg:px-14 lg:pt-3 top-[10%]">
                <div className="hero-poster-word origin-center will-change-transform">
                  <AnimatePresence mode="wait" initial={false} custom={heroState.direction}>
                    <motion.p
                      key={heroCopy.posterText}
                      custom={heroState.direction}
                      variants={{
                        enter: (dir: 1 | -1) => ({
                          opacity: 0,
                          y: dir * 24,
                          scale: 0.97,
                          filter: 'blur(6px)',
                        }),
                        center: {
                          opacity: 1,
                          y: 0,
                          scale: 1,
                          filter: 'blur(0px)',
                          transition: { duration: 0.30, ease: [0.16, 1, 0.3, 1] },
                        },
                        exit: (dir: 1 | -1) => ({
                          opacity: 0,
                          y: -dir * 18,
                          scale: 1.02,
                          filter: 'blur(6px)',
                          transition: { duration: 0.14, ease: [0.16, 1, 0.3, 1] },
                        }),
                      }}
                      initial="enter"
                      animate="center"
                      exit="exit"
                      className="font-poster select-none text-[clamp(4rem,14.5vw,15rem)] tracking-[2px]"
                      style={{ color: 'var(--accent)' }}
                    >
                      {heroCopy.posterText}
                    </motion.p>
                  </AnimatePresence>
                </div>
              </div>

              {/* Scroll-choreographed cutout portrait stage (Studio Front -> Hood Mode -> Street 3/4) */}
              <div className="absolute inset-0 z-[2]">
                <EditorialPortraitStage
                  poses={poseList}
                  scrollProgressRef={heroScrollRef}
                  fullName={profile.full_name}
                  onActivePoseChange={handleHeroPoseChange}
                />
              </div>
            </div>

            {/* Left foreground Hero block (compact below stage on mobile; docked bottom-left on desktop) */}
            <div className="hero-side-col pointer-events-none relative z-10 w-full shrink-0 px-5 pt-2 sm:px-8 sm:pt-4 lg:mt-auto lg:px-14 lg:pt-8 xl:px-20">
              <div className="grid items-end gap-6 lg:grid-cols-12 lg:gap-8">
                <div className="hero-fade-reveal space-y-3 sm:space-y-4 lg:col-span-5 lg:space-y-5 xl:col-span-4">
                  <AnimatePresence mode="wait" initial={false} custom={heroState.direction}>
                    <motion.div
                      key={safeHeroIdx}
                      custom={heroState.direction}
                      variants={{
                        enter: (dir: 1 | -1) => ({
                          opacity: 0,
                          y: dir * 18,
                          filter: 'blur(4px)',
                        }),
                        center: {
                          opacity: 1,
                          y: 0,
                          filter: 'blur(0px)',
                          transition: { duration: 0.28, ease: [0.16, 1, 0.3, 1] },
                        },
                        exit: (dir: 1 | -1) => ({
                          opacity: 0,
                          y: -dir * 12,
                          filter: 'blur(4px)',
                          transition: { duration: 0.14, ease: [0.16, 1, 0.3, 1] },
                        }),
                      }}
                      initial="enter"
                      animate="center"
                      exit="exit"
                      className="space-y-3 sm:space-y-4 lg:space-y-5"
                    >
                      <div>
                        <h1
                          className="font-poster text-[38px] leading-[0.86] sm:text-[62px] lg:text-[92px] xl:text-[112px]"
                          style={{ color: 'var(--text-primary)' }}
                        >
                          {heroCopy.headingLines.map((line, lineIdx) => (
                            <Fragment key={`${lineIdx}-${line}`}>
                              {lineIdx > 0 && <br />}
                              {line}
                            </Fragment>
                          ))}
                        </h1>
                      </div>

                      <ul
                        className="max-w-md divide-y border-y text-[12.5px] sm:text-[14px] lg:text-[15px]"
                        style={{ borderColor: 'var(--border-hairline)', color: 'var(--text-secondary)' }}
                      >
                        {heroCopy.detailLines.map((detail, dIdx) => (
                          <li key={`${dIdx}-${detail}`} className="truncate py-1 font-medium sm:py-1.5 lg:py-2">
                            {detail}
                          </li>
                        ))}
                      </ul>
                    </motion.div>
                  </AnimatePresence>

                  <div className="pointer-events-auto flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={() => scrollTo('#work', -72)}
                      className="focus-ring inline-flex h-10 items-center gap-2 rounded-[8px] px-5 text-[14px] font-medium transition-opacity duration-150 hover:opacity-90 active:scale-[0.98] sm:h-11"
                      style={{
                        backgroundColor: 'var(--cta-bg)',
                        color: 'var(--cta-ink)',
                      }}
                    >
                      Explore work
                      <ArrowDown size={15} strokeWidth={1.5} />
                    </button>

                    <button
                      type="button"
                      onClick={() => scrollTo('#contact', -72)}
                      className="focus-ring inline-flex h-10 items-center gap-2 rounded-[8px] border px-5 text-[14px] font-medium transition-colors duration-150 active:scale-[0.98] sm:h-11"
                      style={{
                        backgroundColor: 'color-mix(in srgb, var(--bg-surface) 90%, transparent)',
                        borderColor: 'var(--border-strong)',
                        color: 'var(--text-primary)',
                        backdropFilter: 'blur(10px)',
                      }}
                    >
                      Contact
                      <ArrowUpRight size={15} strokeWidth={1.5} />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* SELECTED WORK */}
        <section
          id="work"
          className="relative z-20 overflow-x-clip border-t py-16 sm:py-24"
          style={{ borderColor: 'var(--border-hairline)', backgroundColor: 'var(--bg-surface)' }}
        >
          <SpiderCornerWeb
            corner="top-right"
            className="work-web absolute right-0 top-0 h-44 w-44 opacity-[0.22] sm:h-64 sm:w-64"
          />
          <div className="relative w-full px-5 sm:px-8 lg:px-14 xl:px-20">
            <div
              className="work-header-reveal relative flex flex-col justify-between gap-6 border-b pb-6 md:flex-row md:items-end"
              style={{ borderColor: 'var(--border-hairline)' }}
            >
              <div
                id="work-silk-thread"
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-px left-0 h-[1.5px] w-full origin-left"
                style={{ backgroundColor: 'var(--accent)' }}
              />
              <h2
                className="font-poster text-[52px] sm:text-[76px]"
                style={{ color: 'var(--text-primary)' }}
              >
                Selected Work
              </h2>

              <div className="flex flex-wrap gap-4 sm:gap-6">
                {categories.map((cat) => {
                  const active = selectedCategory === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setSelectedCategory(cat)}
                      className="focus-ring relative pb-1.5 text-[14px] font-medium transition-colors duration-150"
                      style={{
                        color: active ? 'var(--text-primary)' : 'var(--text-muted)',
                      }}
                    >
                      {cat}
                      {active && (
                        <span
                          className="absolute inset-x-0 bottom-0 h-[2px]"
                          style={{ backgroundColor: 'var(--accent)' }}
                        />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {featuredProjects.length > 0 && (
              <div className="mt-10 grid gap-6 lg:grid-cols-2 lg:gap-8">
                {featuredProjects.map((project) => (
                  <article
                    key={project.id}
                    onClick={() => setSelectedProject(project)}
                    className="project-scrub-card surface-card group relative flex cursor-pointer flex-col justify-between rounded-[12px] p-3 transition-colors duration-150 hover:border-[var(--accent)] sm:p-4"
                    style={{ backgroundColor: 'var(--bg-page)' }}
                  >
                    <SpiderSenseBrackets />
                    <div className="overflow-hidden rounded-[8px]">
                      <div className="project-preview-scrub will-change-transform">
                        <ProjectPreview project={project} />
                      </div>
                    </div>

                    <div className="flex flex-1 flex-col justify-between px-1 pb-1 pt-5">
                      <div>
                        <div className="flex items-center justify-between gap-3">
                          <span className="font-mono-meta text-[12px]" style={{ color: 'var(--text-muted)' }}>
                            {project.category} · {project.year}
                          </span>
                          {project.live_url && (
                            <span
                              className="inline-flex items-center gap-1 font-mono-meta text-[12px]"
                              style={{ color: 'var(--accent)' }}
                            >
                              Live
                              <ArrowUpRight size={13} strokeWidth={1.5} />
                            </span>
                          )}
                        </div>

                        <h3
                          className="font-display mt-2 text-[22px] font-semibold leading-[1.2] tracking-[-0.02em] sm:text-[24px]"
                          style={{ color: 'var(--text-primary)' }}
                        >
                          {project.title}
                        </h3>

                        <p className="mt-2 text-[14px] leading-[1.6] sm:text-[15px]" style={{ color: 'var(--text-secondary)' }}>
                          {project.summary}
                        </p>
                      </div>

                      <div
                        className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t pt-4"
                        style={{ borderColor: 'var(--border-hairline)' }}
                      >
                        <span className="font-mono-meta text-[12px]" style={{ color: 'var(--text-muted)' }}>
                          {(project.tech_stack || []).slice(0, 4).join(' / ')}
                        </span>

                        <span
                          className="inline-flex items-center gap-1 text-[13px] font-medium"
                          style={{ color: 'var(--text-primary)' }}
                        >
                          Case study
                          <ArrowUpRight size={14} strokeWidth={1.5} />
                        </span>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}

            {otherProjects.length > 0 && (
              <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {otherProjects.map((project) => (
                  <article
                    key={project.id}
                    onClick={() => setSelectedProject(project)}
                    className="project-scrub-card surface-card group relative flex h-full cursor-pointer flex-col justify-between rounded-[12px] p-5 transition-colors duration-150 hover:border-[var(--accent)]"
                    style={{ backgroundColor: 'var(--bg-page)' }}
                  >
                    <SpiderSenseBrackets />
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono-meta text-[12px]" style={{ color: 'var(--text-muted)' }}>
                          {project.category}
                        </span>
                        <span className="font-mono-meta text-[12px]" style={{ color: 'var(--text-muted)' }}>
                          {project.year}
                        </span>
                      </div>
                      <h3 className="font-display mt-3 text-[19px] font-semibold" style={{ color: 'var(--text-primary)' }}>
                        {project.title}
                      </h3>
                      <p className="mt-2 text-[14px] leading-[1.55]" style={{ color: 'var(--text-secondary)' }}>
                        {project.tagline}
                      </p>
                    </div>

                    <div
                      className="mt-5 border-t pt-3 font-mono-meta text-[11px]"
                      style={{ borderColor: 'var(--border-hairline)', color: 'var(--text-muted)' }}
                    >
                      {(project.tech_stack || []).slice(0, 3).join(' / ')}
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* ABOUT */}
        <section
          id="about"
          className="relative z-20 overflow-x-clip border-t py-16 sm:py-24"
          style={{ borderColor: 'var(--border-hairline)', backgroundColor: 'var(--bg-page)' }}
        >
          <SpiderCornerWeb
            corner="bottom-left"
            className="about-web absolute bottom-0 left-0 h-44 w-44 opacity-[0.20] sm:h-60 sm:w-60"
          />
          <div className="relative w-full px-5 sm:px-8 lg:px-14 xl:px-20">
            <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-16">
              <div className="lg:col-span-5">
                <div className="about-portrait-frame surface-card rounded-[12px] p-2">
                  <EditorialAboutReveal
                    primarySrc={aboutPrimarySrc}
                    secondarySrc={aboutSecondarySrc}
                    secondaryBaseZoom={aboutHoverFullBody ? 1.54 : 1.04}
                    alt={`${profile.full_name} portrait`}
                  />
                  <div className="flex items-center justify-between px-2 pb-1 pt-3">
                    <span className="text-[13px] font-medium" style={{ color: 'var(--text-primary)' }}>
                      {profile.full_name}
                    </span>
                    <span className="font-mono-meta text-[12px]" style={{ color: 'var(--text-muted)' }}>
                      Hover on Me 
                    </span>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-7">
                <div className="about-heading-reveal">
                  <h2
                    className="font-poster text-[52px] sm:text-[76px]"
                    style={{ color: 'var(--text-primary)' }}
                  >
                    Built For Production
                  </h2>
                </div>

                <p
                  className="about-bio-reveal mt-6 text-[17px] leading-[1.7] sm:text-[19px]"
                  style={{ color: 'var(--text-secondary)' }}
                >
                  {profile.bio}
                </p>

                <dl
                  className="mt-10 divide-y border-y"
                  style={{ borderColor: 'var(--border-hairline)' }}
                >
                  {[
                    { label: 'Location', value: profile.location || 'Hyderpora, Jammu and Kashmir' },
                    { label: 'Education', value: 'Honor’s & Bachelor’s of Computer Applications' },
                    { label: 'Core stack', value: 'PHP, Laravel, MySQL, React, Tailwind CSS' },
                    {
                      label: 'Languages',
                      value: (profile.languages || ['English', 'Urdu', 'Kashmiri']).join(', '),
                    },
                  ].map((row) => (
                    <div key={row.label} className="about-meta-row grid grid-cols-1 gap-1 py-4 sm:grid-cols-3 sm:gap-4">
                      <dt className="font-mono-meta text-[12px]" style={{ color: 'var(--text-muted)' }}>
                        {row.label}
                      </dt>
                      <dd className="text-[15px] font-medium sm:col-span-2" style={{ color: 'var(--text-primary)' }}>
                        {row.value}
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>
            </div>
          </div>
        </section>

        {/* CAPABILITIES & STACK */}
        <section
          id="stack"
          className="relative z-20 overflow-x-clip border-t py-16 sm:py-24"
          style={{ borderColor: 'var(--border-hairline)', backgroundColor: 'var(--bg-surface)' }}
        >
          <SpiderCornerWeb
            corner="top-right"
            className="stack-web absolute right-0 top-0 h-44 w-44 opacity-[0.18] sm:h-60 sm:w-60"
          />
          <div className="relative w-full px-5 sm:px-8 lg:px-14 xl:px-20">
            <h2
              className="stack-heading-reveal font-poster text-[52px] sm:text-[76px]"
              style={{ color: 'var(--text-primary)' }}
            >
              Engineering Toolkit
            </h2>

            {/* Shooting silk thread across top of Engineering Toolkit */}
            <div className="relative mt-10">
              <div
                id="stack-silk-thread"
                className="pointer-events-none absolute -top-px left-0 z-10 h-[2px] w-full origin-left"
                style={{ backgroundColor: 'var(--accent)' }}
              />
              <div
                id="stack-grid"
                className="grid border-y md:grid-cols-2 xl:grid-cols-4"
                style={{ borderColor: 'var(--border-hairline)' }}
              >
              {groupedSkills.map(([category, items], idx) => (
                <div
                  key={category}
                  className={`stack-quadrant group relative flex flex-col justify-between border-[var(--border-hairline)] py-8 transition-colors duration-200 hover:bg-[color-mix(in_srgb,var(--accent-soft)_28%,transparent)] md:px-6 lg:px-8 ${
                    idx > 0 ? 'border-t' : ''
                  } ${idx === 1 ? 'md:border-t-0' : ''} ${idx % 2 === 1 ? 'md:border-l' : ''} ${
                    idx >= 2 ? 'xl:border-t-0 xl:border-l' : ''
                  }`}
                >
                  <SpiderSenseBrackets radius={0} />
                  <div>
                    <span
                      className="stack-icon-badge inline-flex h-10 w-10 items-center justify-center rounded-[8px]"
                      style={{
                        backgroundColor: 'var(--accent-soft)',
                        color: 'var(--accent)',
                      }}
                    >
                      {idx === 0 && <Layers size={18} strokeWidth={1.5} />}
                      {idx === 1 && <Terminal size={18} strokeWidth={1.5} />}
                      {idx === 2 && <Database size={18} strokeWidth={1.5} />}
                      {idx >= 3 && <Workflow size={18} strokeWidth={1.5} />}
                    </span>

                    <h3
                      className="font-display mt-5 text-[20px] font-semibold"
                      style={{ color: 'var(--text-primary)' }}
                    >
                      {category}
                    </h3>
                    <p className="mt-2 text-[14px] leading-[1.6]" style={{ color: 'var(--text-secondary)' }}>
                      {STACK_NOTES[category] || 'Core tools applied across production software deliveries.'}
                    </p>
                  </div>

                  <ul
                    className="mt-6 divide-y border-t text-[13px]"
                    style={{ borderColor: 'var(--border-hairline)', color: 'var(--text-primary)' }}
                  >
                    {items.map((skill) => (
                      <li key={skill.id} className="stack-skill-item py-2 font-mono-meta">
                        {skill.name}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
            </div>
          </div>
        </section>

        {/* WORK & EDUCATION */}
        <section
          id="timeline"
          className="relative z-20 overflow-x-clip border-t py-16 sm:py-24"
          style={{ borderColor: 'var(--border-hairline)', backgroundColor: 'var(--bg-page)' }}
        >
          <SpiderCornerWeb
            corner="bottom-right"
            className="timeline-web absolute bottom-0 right-0 h-44 w-44 opacity-[0.16] sm:h-60 sm:w-60"
          />
          <div className="relative w-full px-5 sm:px-8 lg:px-14 xl:px-20">
            <div
              className="timeline-header-reveal relative flex flex-col justify-between gap-6 border-b pb-6 md:flex-row md:items-end"
              style={{ borderColor: 'var(--border-hairline)' }}
            >
              <div
                id="timeline-silk-thread"
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-px left-0 h-[1.5px] w-full origin-left"
                style={{ backgroundColor: 'var(--accent)' }}
              />
              <h2
                className="font-poster text-[52px] sm:text-[76px]"
                style={{ color: 'var(--text-primary)' }}
              >
                Work &amp; Education
              </h2>

              <div className="flex gap-6">
                {[
                  { id: 'all', label: 'All' },
                  { id: 'work', label: 'Work History' },
                  { id: 'education', label: 'Education' },
                ].map((tab) => {
                  const active = timelineTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setTimelineTab(tab.id as 'all' | 'work' | 'education')}
                      className="focus-ring relative pb-1.5 text-[14px] font-medium transition-colors duration-150"
                      style={{
                        color: active ? 'var(--text-primary)' : 'var(--text-muted)',
                      }}
                    >
                      {tab.label}
                      {active && (
                        <span
                          className="absolute inset-x-0 bottom-0 h-[2px]"
                          style={{ backgroundColor: 'var(--accent)' }}
                        />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            <div id="timeline-list" className="relative mt-10 pl-11 sm:pl-14">
              <TimelineSpiderSpine
                carriageRef={timelineSpiderCarriageRef}
                orientRef={timelineSpiderOrientRef}
                bodyTiltRef={timelineSpiderBodyRef}
              />

              <div className="divide-y border-b" style={{ borderColor: 'var(--border-hairline)' }}>
                {visibleExperiences.map((entry) => (
                  <div
                    key={entry.id}
                    className="timeline-row relative grid gap-4 py-8 md:grid-cols-12 md:gap-8"
                  >
                    <TimelineWebNode isWork={entry.type === 'work'} />

                    <div className="timeline-col-left md:col-span-4">
                      <p className="font-mono-meta text-[12px]" style={{ color: 'var(--text-muted)' }}>
                        {entry.period} · {entry.type === 'work' ? 'Work' : 'Academic'}
                      </p>
                      {entry.website_url ? (
                        <a
                          href={entry.website_url}
                          target="_blank"
                          rel="noreferrer"
                          className="mt-1.5 inline-flex items-center gap-1 text-[16px] font-medium"
                          style={{ color: 'var(--accent)' }}
                        >
                          {entry.organization}
                          <ArrowUpRight size={14} strokeWidth={1.5} />
                        </a>
                      ) : (
                        <p className="mt-1.5 text-[16px] font-medium" style={{ color: 'var(--text-primary)' }}>
                          {entry.organization}
                        </p>
                      )}
                      {entry.location && (
                        <p className="mt-0.5 text-[13px]" style={{ color: 'var(--text-muted)' }}>
                          {entry.location}
                        </p>
                      )}
                    </div>

                    <div className="timeline-col-right md:col-span-8">
                      <h3 className="font-display text-[20px] font-semibold" style={{ color: 'var(--text-primary)' }}>
                        {entry.title}
                      </h3>

                      {entry.summary && (
                        <p className="mt-2 text-[15px] leading-[1.6]" style={{ color: 'var(--text-secondary)' }}>
                          {entry.summary}
                        </p>
                      )}

                      {entry.highlights && entry.highlights.length > 0 && (
                        <ul className="mt-3 grid gap-2 sm:grid-cols-2">
                          {entry.highlights.map((hl) => (
                            <li
                              key={hl}
                              className="flex items-start gap-2 text-[13px]"
                              style={{ color: 'var(--text-muted)' }}
                            >
                              <Code2 size={13} strokeWidth={1.5} className="mt-1 shrink-0" style={{ color: 'var(--accent)' }} />
                              <span>{hl}</span>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* CONTACT */}
        <section
          id="contact"
          className="relative z-20 overflow-x-clip border-t py-16 sm:py-24"
          style={{ borderColor: 'var(--border-hairline)', backgroundColor: 'var(--bg-surface)' }}
        >
          <SpiderCornerWeb
            corner="bottom-right"
            className="contact-web absolute bottom-0 right-0 h-48 w-48 opacity-[0.22] sm:h-64 sm:w-64"
          />
          <div className="relative w-full px-5 sm:px-8 lg:px-14 xl:px-20">
            <div className="grid gap-10 lg:grid-cols-12 lg:gap-16">
              <div className="lg:col-span-5">
                <div className="contact-heading-reveal">
                  <h2
                    className="font-poster text-[52px] sm:text-[76px]"
                    style={{ color: 'var(--text-primary)' }}
                  >
                    Get In Touch
                  </h2>
                  <p className="mt-4 text-[16px] leading-[1.6]" style={{ color: 'var(--text-secondary)' }}>
                    Reach out for freelance full-stack builds, Laravel platforms, e-commerce engineering, or full-time opportunities.
                  </p>
                </div>

                <div className="mt-8 space-y-3">
                  <a
                    href={`mailto:${profile.email}`}
                    className="contact-channel-card surface-card group relative flex min-h-[48px] items-center justify-between rounded-[8px] px-4 py-3 transition-colors duration-150 hover:border-[var(--accent)]"
                    style={{ backgroundColor: 'var(--bg-page)' }}
                  >
                    <SpiderSenseBrackets radius={8} />
                    <span className="flex items-center gap-3">
                      <Mail size={16} strokeWidth={1.5} style={{ color: 'var(--accent)' }} />
                      <span className="text-[14px] font-medium" style={{ color: 'var(--text-primary)' }}>
                        {profile.email}
                      </span>
                    </span>
                    <ArrowUpRight size={15} strokeWidth={1.5} style={{ color: 'var(--text-muted)' }} />
                  </a>

                  {profile.phone && (
                    <a
                      href={`tel:${profile.phone.replace(/\s+/g, '')}`}
                      className="contact-channel-card surface-card group relative flex min-h-[48px] items-center justify-between rounded-[8px] px-4 py-3 transition-colors duration-150 hover:border-[var(--accent)]"
                      style={{ backgroundColor: 'var(--bg-page)' }}
                    >
                      <SpiderSenseBrackets radius={8} />
                      <span className="flex items-center gap-3">
                        <Phone size={16} strokeWidth={1.5} style={{ color: 'var(--accent)' }} />
                        <span className="font-mono-meta text-[14px]" style={{ color: 'var(--text-primary)' }}>
                          {profile.phone}
                        </span>
                      </span>
                      <ArrowUpRight size={15} strokeWidth={1.5} style={{ color: 'var(--text-muted)' }} />
                    </a>
                  )}

                  <div className="contact-channel-card flex flex-wrap gap-3 pt-3">
                    {socialLinks.map((link) => (
                      <a
                        key={link.id}
                        href={link.url}
                        target="_blank"
                        rel="noreferrer"
                        className="focus-ring group relative inline-flex h-10 items-center gap-2 rounded-[8px] border px-4 text-[13px] font-medium transition-colors duration-150 hover:border-[var(--accent)]"
                        style={{
                          backgroundColor: 'var(--bg-page)',
                          borderColor: 'var(--border-hairline)',
                          color: 'var(--text-primary)',
                        }}
                      >
                        <SpiderSenseBrackets radius={8} />
                        <SocialPlatformIcon platform={link.platform} size={14} />
                        <span>{link.label}</span>
                        <ArrowUpRight size={14} strokeWidth={1.5} style={{ color: 'var(--text-muted)' }} />
                      </a>
                    ))}
                    {profile.resume_url && (
                      <a
                        href={profile.resume_url}
                        target="_blank"
                        rel="noreferrer"
                        className="focus-ring inline-flex h-10 items-center gap-1.5 rounded-[8px] border px-4 text-[13px] font-medium"
                        style={{
                          backgroundColor: 'var(--bg-page)',
                          borderColor: 'var(--border-hairline)',
                          color: 'var(--text-primary)',
                        }}
                      >
                        <FileText size={14} strokeWidth={1.5} />
                        Resume PDF
                      </a>
                    )}
                  </div>
                </div>
              </div>

              <div className="lg:col-span-7">
                <form
                  onSubmit={handleContactSubmit}
                  className="contact-form-panel surface-card relative overflow-hidden rounded-[12px] p-5 sm:p-8"
                  style={{ backgroundColor: 'var(--bg-page)' }}
                >
                  <div
                    id="contact-silk-thread"
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 top-0 h-[2px] origin-left"
                    style={{ backgroundColor: 'var(--accent)' }}
                  />
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <label htmlFor="c-name" className="block text-[13px] font-medium" style={{ color: 'var(--text-secondary)' }}>
                        Your name
                      </label>
                      <input
                        id="c-name"
                        type="text"
                        required
                        value={contactForm.name}
                        onChange={(e) => setContactForm((p) => ({ ...p, name: e.target.value }))}
                        placeholder="Aarav Sharma"
                        className="focus-ring mt-1.5 h-11 w-full rounded-[8px] border px-3 text-[14px]"
                        style={{
                          backgroundColor: 'var(--bg-surface)',
                          borderColor: 'var(--border-hairline)',
                          color: 'var(--text-primary)',
                        }}
                      />
                    </div>

                    <div>
                      <label htmlFor="c-email" className="block text-[13px] font-medium" style={{ color: 'var(--text-secondary)' }}>
                        Email address
                      </label>
                      <input
                        id="c-email"
                        type="email"
                        required
                        value={contactForm.email}
                        onChange={(e) => setContactForm((p) => ({ ...p, email: e.target.value }))}
                        placeholder="you@company.com"
                        className="focus-ring mt-1.5 h-11 w-full rounded-[8px] border px-3 text-[14px]"
                        style={{
                          backgroundColor: 'var(--bg-surface)',
                          borderColor: 'var(--border-hairline)',
                          color: 'var(--text-primary)',
                        }}
                      />
                    </div>
                  </div>

                  <div className="mt-4 grid gap-4 sm:grid-cols-2">
                    <div>
                      <label htmlFor="c-type" className="block text-[13px] font-medium" style={{ color: 'var(--text-secondary)' }}>
                        Project scope
                      </label>
                      <select
                        id="c-type"
                        value={contactForm.project_type}
                        onChange={(e) => setContactForm((p) => ({ ...p, project_type: e.target.value }))}
                        className="focus-ring mt-1.5 h-11 w-full rounded-[8px] border px-3 text-[14px]"
                        style={{
                          backgroundColor: 'var(--bg-surface)',
                          borderColor: 'var(--border-hairline)',
                          color: 'var(--text-primary)',
                        }}
                      >
                        <option value="Web Application">Web Application</option>
                        <option value="E-Commerce Platform">E-Commerce Platform</option>
                        <option value="Business Automation">Business Automation</option>
                        <option value="Full-Time Role">Full-Time Role</option>
                      </select>
                    </div>

                    <div>
                      <label htmlFor="c-subject" className="block text-[13px] font-medium" style={{ color: 'var(--text-secondary)' }}>
                        Subject
                      </label>
                      <input
                        id="c-subject"
                        type="text"
                        value={contactForm.subject}
                        onChange={(e) => setContactForm((p) => ({ ...p, subject: e.target.value }))}
                        placeholder="Laravel store rebuild"
                        className="focus-ring mt-1.5 h-11 w-full rounded-[8px] border px-3 text-[14px]"
                        style={{
                          backgroundColor: 'var(--bg-surface)',
                          borderColor: 'var(--border-hairline)',
                          color: 'var(--text-primary)',
                        }}
                      />
                    </div>
                  </div>

                  <div className="mt-4">
                    <label htmlFor="c-message" className="block text-[13px] font-medium" style={{ color: 'var(--text-secondary)' }}>
                      Message
                    </label>
                    <textarea
                      id="c-message"
                      required
                      minLength={10}
                      rows={4}
                      value={contactForm.message}
                      onChange={(e) => setContactForm((p) => ({ ...p, message: e.target.value }))}
                      placeholder="Share your goals, timeline, and stack requirements"
                      className="focus-ring mt-1.5 w-full rounded-[8px] border p-3 text-[14px]"
                      style={{
                        backgroundColor: 'var(--bg-surface)',
                        borderColor: 'var(--border-hairline)',
                        color: 'var(--text-primary)',
                      }}
                    />
                  </div>

                  {contactState.error && (
                    <p
                      className="mt-3 rounded-[8px] border px-3 py-2 text-[13px]"
                      style={{
                        borderColor: 'var(--negative)',
                        color: 'var(--negative)',
                      }}
                    >
                      {contactState.error}
                    </p>
                  )}

                  {contactState.success && (
                    <p
                      className="mt-3 flex items-center gap-2 rounded-[8px] border px-3 py-2 text-[13px]"
                      style={{
                        borderColor: 'var(--positive)',
                        color: 'var(--positive)',
                      }}
                    >
                      <Check size={15} strokeWidth={1.5} />
                      {contactState.success}
                    </p>
                  )}

                  <div className="mt-6 flex justify-end">
                    <button
                      type="submit"
                      disabled={contactState.submitting}
                      className="focus-ring inline-flex h-11 items-center gap-2 rounded-[8px] px-6 text-[14px] font-medium transition-opacity duration-150 hover:opacity-90 disabled:opacity-60"
                      style={{
                        backgroundColor: 'var(--cta-bg)',
                        color: 'var(--cta-ink)',
                      }}
                    >
                      {contactState.submitting ? 'Sending...' : 'Send message'}
                      <Send size={15} strokeWidth={1.5} />
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer
        className="footer-reveal relative z-20 border-t py-8"
        style={{ borderColor: 'var(--border-hairline)', backgroundColor: 'var(--bg-page)' }}
      >
        <div className="flex w-full flex-col items-start justify-between gap-4 px-5 sm:flex-row sm:items-center sm:px-8 lg:px-14 xl:px-20">
          <div className="flex items-center gap-3 text-[13px]" style={{ color: 'var(--text-muted)' }}>
            <span>© {CURRENT_YEAR} {profile.full_name}</span>
            <span
              aria-hidden="true"
              className="h-1.5 w-1.5 rotate-45"
              style={{ backgroundColor: 'var(--accent)' }}
            />
            <span>React, TypeScript &amp; Laravel</span>
          </div>

          <div className="flex items-center gap-5 text-[13px]">
            <button
              type="button"
              onClick={() => scrollTo('#hero', 0)}
              className="focus-ring group inline-flex items-center gap-2 rounded px-1 py-0.5 transition-colors"
              style={{ color: 'var(--text-secondary)' }}
            >
              <span
                aria-hidden="true"
                className="flex flex-col items-center transition-transform duration-200 group-hover:-translate-y-0.5"
                style={{ color: 'var(--accent)' }}
              >
                <ArrowUp size={12} strokeWidth={2} />
                <span
                  className="-mt-1 h-2 w-[1.5px] origin-top transition-transform duration-200 group-hover:scale-y-125"
                  style={{ backgroundColor: 'var(--accent)' }}
                />
              </span>
              <span>Back to top</span>
            </button>
            <Link
              to="/admin"
              className="focus-ring rounded px-1 py-0.5 transition-colors"
              style={{ color: 'var(--text-secondary)' }}
            >
              Manage portfolio
            </Link>
          </div>
        </div>
      </footer>
      </div>

      <ProjectModal project={selectedProject} onClose={() => setSelectedProject(null)} />
    </div>
  );
}
