import { ArrowUpRight, CheckCircle2, Code2, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useEffect } from 'react';
import type { ProjectItem } from '../../types/portfolio';
import { ProjectPreview } from './ProjectPreview';

interface ProjectModalProps {
  project: ProjectItem | null;
  onClose: () => void;
}

export function ProjectModal({ project, onClose }: ProjectModalProps) {
  useEffect(() => {
    if (!project) return;
    const prevOverflow = document.documentElement.style.overflow;
    document.documentElement.style.overflow = 'hidden';

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.documentElement.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [project, onClose]);

  return (
    <AnimatePresence>
      {project && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          onClick={onClose}
          data-lenis-prevent=""
          className="fixed inset-0 z-50 flex items-end justify-center overflow-y-auto overscroll-contain p-0 touch-pan-y sm:items-center sm:p-6"
          style={{
            backgroundColor: 'rgba(8, 8, 10, 0.72)',
            backdropFilter: 'blur(6px)',
            WebkitOverflowScrolling: 'touch',
          }}
        >
          <motion.div
            initial={{ opacity: 0, y: 16, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.98 }}
            transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            data-lenis-prevent=""
            className="surface-card relative max-h-[90svh] w-full max-w-3xl overflow-y-auto overscroll-contain rounded-t-[20px] p-5 touch-pan-y sm:rounded-[20px] sm:p-6"
            style={{
              boxShadow: 'var(--shadow-md)',
              WebkitOverflowScrolling: 'touch',
            }}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="flex flex-wrap items-center gap-2 font-mono-meta text-[12px]" style={{ color: 'var(--text-muted)' }}>
                  <span>{project.category}</span>
                  <span>·</span>
                  <span>{project.year}</span>
                  <span>·</span>
                  <span>{project.role}</span>
                </div>
                <h3
                  className="mt-1.5 text-[24px] font-medium leading-[1.2] tracking-[-0.02em] sm:text-[28px]"
                  style={{ color: 'var(--text-primary)' }}
                >
                  {project.title}
                </h3>
                <p className="mt-1 text-[15px]" style={{ color: 'var(--text-secondary)' }}>
                  {project.tagline}
                </p>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close project details"
                className="focus-ring inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border transition-colors duration-150"
                style={{
                  backgroundColor: 'var(--bg-raised)',
                  borderColor: 'var(--border-hairline)',
                  color: 'var(--text-primary)',
                }}
              >
                <X size={16} strokeWidth={1.5} />
              </button>
            </div>

            {/* Outer 20px modal, inner 12px preview container */}
            <div className="mt-5 rounded-[12px] p-2" style={{ backgroundColor: 'var(--bg-raised)' }}>
              <ProjectPreview project={project} />
            </div>

            <div className="mt-6 space-y-5">
              <div>
                <h4 className="text-[13px] font-medium" style={{ color: 'var(--text-muted)' }}>
                  Overview
                </h4>
                <p className="mt-1.5 text-[15px] leading-[1.6]" style={{ color: 'var(--text-secondary)' }}>
                  {project.summary}
                </p>
              </div>

              {(project.challenge || project.solution) && (
                <div className="grid gap-4 sm:grid-cols-2">
                  {project.challenge && (
                    <div
                      className="rounded-[12px] p-4"
                      style={{
                        backgroundColor: 'var(--bg-page)',
                        border: '1px solid var(--border-hairline)',
                      }}
                    >
                      <h4 className="text-[13px] font-medium" style={{ color: 'var(--text-primary)' }}>
                        Challenge
                      </h4>
                      <p className="mt-1.5 text-[14px] leading-[1.55]" style={{ color: 'var(--text-secondary)' }}>
                        {project.challenge}
                      </p>
                    </div>
                  )}
                  {project.solution && (
                    <div
                      className="rounded-[12px] p-4"
                      style={{
                        backgroundColor: 'var(--bg-page)',
                        border: '1px solid var(--border-hairline)',
                      }}
                    >
                      <h4 className="text-[13px] font-medium" style={{ color: 'var(--text-primary)' }}>
                        Architecture & delivery
                      </h4>
                      <p className="mt-1.5 text-[14px] leading-[1.55]" style={{ color: 'var(--text-secondary)' }}>
                        {project.solution}
                      </p>
                    </div>
                  )}
                </div>
              )}

              {project.highlights && project.highlights.length > 0 && (
                <div>
                  <h4 className="text-[13px] font-medium" style={{ color: 'var(--text-muted)' }}>
                    Key deliverables
                  </h4>
                  <ul className="mt-2 space-y-2">
                    {project.highlights.map((item) => (
                      <li
                        key={item}
                        className="flex items-start gap-2.5 text-[14px] leading-[1.5]"
                        style={{ color: 'var(--text-secondary)' }}
                      >
                        <CheckCircle2
                          size={16}
                          strokeWidth={1.5}
                          className="mt-0.5 shrink-0"
                          style={{ color: 'var(--accent)' }}
                        />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {project.tech_stack && project.tech_stack.length > 0 && (
                <div>
                  <h4 className="text-[13px] font-medium" style={{ color: 'var(--text-muted)' }}>
                    Stack
                  </h4>
                  <p className="font-mono-meta mt-1.5 text-[13px]" style={{ color: 'var(--text-primary)' }}>
                    {project.tech_stack.join(' / ')}
                  </p>
                </div>
              )}
            </div>

            <div
              className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t pt-4"
              style={{ borderColor: 'var(--border-hairline)' }}
            >
              <div className="flex flex-wrap items-center gap-2.5">
                {project.live_url && (
                  <a
                    href={project.live_url}
                    target="_blank"
                    rel="noreferrer"
                    className="focus-ring inline-flex h-10 items-center gap-1.5 rounded-lg px-4 text-[14px] font-medium transition-opacity duration-150 hover:opacity-90"
                    style={{
                      backgroundColor: 'var(--text-primary)',
                      color: 'var(--bg-page)',
                    }}
                  >
                    Visit live site
                    <ArrowUpRight size={15} strokeWidth={1.5} />
                  </a>
                )}
                {project.github_url && (
                  <a
                    href={project.github_url}
                    target="_blank"
                    rel="noreferrer"
                    className="focus-ring inline-flex h-10 items-center gap-1.5 rounded-lg border px-4 text-[14px] font-medium"
                    style={{
                      backgroundColor: 'var(--bg-raised)',
                      borderColor: 'var(--border-hairline)',
                      color: 'var(--text-primary)',
                    }}
                  >
                    <Code2 size={15} strokeWidth={1.5} />
                    Source repository
                  </a>
                )}
              </div>

              <button
                type="button"
                onClick={onClose}
                className="focus-ring inline-flex h-10 items-center rounded-lg border px-4 text-[14px] font-medium"
                style={{
                  backgroundColor: 'var(--bg-surface)',
                  borderColor: 'var(--border-hairline)',
                  color: 'var(--text-secondary)',
                }}
              >
                Close
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
