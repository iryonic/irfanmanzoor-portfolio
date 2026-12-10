import { Globe, Layers, Lock, PenTool, Link2, MapPin, ShoppingBag, Receipt } from 'lucide-react';
import type { ProjectItem } from '../../types/portfolio';

export function ProjectPreview({ project }: { project: ProjectItem }) {
  if (project.cover_image) {
    return (
      <div
        className="relative aspect-[16/10] w-full overflow-hidden rounded-[8px]"
        style={{
          backgroundColor: 'var(--bg-deep)',
          border: '1px solid var(--border-hairline)',
        }}
      >
        <img
          src={project.cover_image}
          alt={`${project.title} preview`}
          loading="lazy"
          className="h-full w-full object-cover"
        />
      </div>
    );
  }

  const domain = project.live_url
    ? project.live_url.replace(/^https?:\/\//, '').replace(/\/$/, '')
    : `${project.slug}.app`;

  const renderDomainContent = () => {
    switch (project.slug) {
      case 'al-barr-foods':
      case 'driyum':
        return (
          <div className="grid h-full grid-cols-12 gap-3 p-3 sm:p-4">
            <div className="col-span-4 flex flex-col justify-between rounded-[6px] p-2.5" style={{ backgroundColor: 'var(--bg-raised)' }}>
              <div className="flex items-center gap-1.5">
                <ShoppingBag size={14} strokeWidth={1.5} style={{ color: 'var(--accent)' }} />
                <span className="text-[11px] font-medium" style={{ color: 'var(--text-primary)' }}>
                  Catalog
                </span>
              </div>
              <div className="space-y-1.5">
                {['Products', 'Categories', 'Orders'].map((row, idx) => (
                  <div
                    key={row}
                    className="flex items-center justify-between rounded-[4px] px-2 py-1 text-[10px]"
                    style={{
                      backgroundColor: idx === 0 ? 'var(--bg-surface)' : 'transparent',
                      color: idx === 0 ? 'var(--text-primary)' : 'var(--text-muted)',
                    }}
                  >
                    <span>{row}</span>
                    <span className="font-mono-meta">{idx === 0 ? '24' : idx === 1 ? '08' : '14'}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="col-span-8 flex flex-col justify-between rounded-[6px] p-2.5" style={{ backgroundColor: 'var(--bg-surface)', border: '1px solid var(--border-hairline)' }}>
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-medium" style={{ color: 'var(--text-primary)' }}>
                  {project.title} Storefront
                </span>
                <span className="font-mono-meta text-[10px]" style={{ color: 'var(--text-muted)' }}>
                  Laravel MVC
                </span>
              </div>
              <div className="grid grid-cols-2 gap-2 py-2">
                {[1, 2].map((card) => (
                  <div
                    key={card}
                    className="rounded-[4px] p-2"
                    style={{ backgroundColor: 'var(--bg-raised)' }}
                  >
                    <div className="mb-1.5 h-8 rounded-[4px]" style={{ backgroundColor: 'var(--bg-deep)' }} />
                    <div className="h-2 w-3/4 rounded-sm" style={{ backgroundColor: 'var(--border-strong)' }} />
                    <div className="mt-1 h-2 w-1/2 rounded-sm" style={{ backgroundColor: 'var(--border-hairline)' }} />
                  </div>
                ))}
              </div>
              <div className="flex items-center justify-between text-[10px]" style={{ color: 'var(--text-muted)' }}>
                <span>Responsive grid</span>
                <span>MySQL CRUD</span>
              </div>
            </div>
          </div>
        );

      case 'dairymilk':
        return (
          <div className="flex h-full flex-col justify-between p-3 sm:p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <Receipt size={14} strokeWidth={1.5} style={{ color: 'var(--accent)' }} />
                <span className="text-[11px] font-medium" style={{ color: 'var(--text-primary)' }}>
                  Vendor Monthly Billing
                </span>
              </div>
              <span className="font-mono-meta text-[10px]" style={{ color: 'var(--positive)' }}>
                Auto-calculated
              </span>
            </div>
            <div className="my-2 space-y-1.5 rounded-[6px] p-2.5" style={{ backgroundColor: 'var(--bg-surface)', border: '1px solid var(--border-hairline)' }}>
              {[
                { name: 'Morning Route A', qty: '2.5 L/day', total: 'Month cycle' },
                { name: 'Evening Route B', qty: '1.5 L/day', total: 'Rate locked' },
                { name: 'Wholesale Ledger', qty: 'Daily sync', total: 'Settled' },
              ].map((row) => (
                <div
                  key={row.name}
                  className="flex items-center justify-between rounded-[4px] px-2 py-1 text-[10px]"
                  style={{ backgroundColor: 'var(--bg-raised)' }}
                >
                  <span style={{ color: 'var(--text-primary)' }}>{row.name}</span>
                  <span className="font-mono-meta" style={{ color: 'var(--text-secondary)' }}>
                    {row.qty}
                  </span>
                  <span className="font-mono-meta" style={{ color: 'var(--text-muted)' }}>
                    {row.total}
                  </span>
                </div>
              ))}
            </div>
            <div className="flex items-center justify-between text-[10px]" style={{ color: 'var(--text-muted)' }}>
              <span>Delivery entries</span>
              <span>Customer ledgers</span>
            </div>
          </div>
        );

      case 'zubi-tours':
      case 'dekho-ladakh':
        return (
          <div className="flex h-full flex-col justify-between p-3 sm:p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <MapPin size={14} strokeWidth={1.5} style={{ color: 'var(--accent)' }} />
                <span className="text-[11px] font-medium" style={{ color: 'var(--text-primary)' }}>
                  Destinations & Packages
                </span>
              </div>
              <span className="font-mono-meta text-[10px]" style={{ color: 'var(--text-muted)' }}>
                {project.year}
              </span>
            </div>
            <div className="grid grid-cols-3 gap-2 py-2">
              {['Kashmir Valley', 'Ladakh Pass', 'Gulmarg'].map((dest) => (
                <div
                  key={dest}
                  className="rounded-[6px] p-2"
                  style={{ backgroundColor: 'var(--bg-surface)', border: '1px solid var(--border-hairline)' }}
                >
                  <div className="mb-2 h-10 rounded-[4px]" style={{ backgroundColor: 'var(--bg-raised)' }} />
                  <p className="truncate text-[10px] font-medium" style={{ color: 'var(--text-primary)' }}>
                    {dest}
                  </p>
                  <p className="font-mono-meta text-[9px]" style={{ color: 'var(--text-muted)' }}>
                    Itinerary
                  </p>
                </div>
              ))}
            </div>
            <div className="flex items-center justify-between text-[10px]" style={{ color: 'var(--text-muted)' }}>
              <span>Responsive booking inquiry</span>
              <span>PHP + Tailwind</span>
            </div>
          </div>
        );

      case 'drawguess':
        return (
          <div className="flex h-full flex-col justify-between p-3 sm:p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <PenTool size={14} strokeWidth={1.5} style={{ color: 'var(--accent)' }} />
                <span className="text-[11px] font-medium" style={{ color: 'var(--text-primary)' }}>
                  Canvas Room
                </span>
              </div>
              <span className="font-mono-meta text-[10px]" style={{ color: 'var(--text-muted)' }}>
                Live Round
              </span>
            </div>
            <div
              className="my-2 flex flex-1 items-center justify-center rounded-[6px] border"
              style={{
                backgroundColor: 'var(--bg-surface)',
                borderColor: 'var(--border-hairline)',
              }}
            >
              <svg viewBox="0 0 180 56" className="h-14 w-40">
                <path
                  d="M16 42 C42 10, 68 48, 92 18 C114 4, 134 46, 164 20"
                  fill="none"
                  stroke="var(--accent)"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                />
                <circle cx="164" cy="20" r="3.5" fill="var(--text-primary)" />
              </svg>
            </div>
            <div className="flex items-center justify-between text-[10px]" style={{ color: 'var(--text-muted)' }}>
              <span>HTML5 Canvas strokes</span>
              <span>Word guessing</span>
            </div>
          </div>
        );

      case 'linkly':
        return (
          <div className="flex h-full flex-col justify-between p-3 sm:p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <Link2 size={14} strokeWidth={1.5} style={{ color: 'var(--accent)' }} />
                <span className="text-[11px] font-medium" style={{ color: 'var(--text-primary)' }}>
                  Link Collections
                </span>
              </div>
              <span className="font-mono-meta text-[10px]" style={{ color: 'var(--text-muted)' }}>
                Centralized
              </span>
            </div>
            <div className="my-2 space-y-1.5">
              {['/docs/laravel-api', '/work/design-tokens', '/tools/deploy-guide'].map((link) => (
                <div
                  key={link}
                  className="flex items-center justify-between rounded-[6px] px-2.5 py-1.5 text-[10px]"
                  style={{ backgroundColor: 'var(--bg-surface)', border: '1px solid var(--border-hairline)' }}
                >
                  <span className="font-mono-meta" style={{ color: 'var(--text-primary)' }}>
                    {link}
                  </span>
                  <span style={{ color: 'var(--accent)' }}>Active</span>
                </div>
              ))}
            </div>
            <div className="flex items-center justify-between text-[10px]" style={{ color: 'var(--text-muted)' }}>
              <span>Tagged groups</span>
              <span>Instant search</span>
            </div>
          </div>
        );

      default:
        return (
          <div className="flex h-full flex-col justify-between p-3 sm:p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <Layers size={14} strokeWidth={1.5} style={{ color: 'var(--accent)' }} />
                <span className="text-[11px] font-medium" style={{ color: 'var(--text-primary)' }}>
                  {project.title}
                </span>
              </div>
              <span className="font-mono-meta text-[10px]" style={{ color: 'var(--text-muted)' }}>
                {project.category}
              </span>
            </div>
            <div
              className="my-2 grid flex-1 grid-cols-3 gap-2 rounded-[6px] p-2.5"
              style={{ backgroundColor: 'var(--bg-surface)', border: '1px solid var(--border-hairline)' }}
            >
              <div className="col-span-2 flex flex-col justify-center gap-1.5">
                <div className="h-2.5 w-3/4 rounded-sm" style={{ backgroundColor: 'var(--text-primary)' }} />
                <div className="h-2 w-full rounded-sm" style={{ backgroundColor: 'var(--border-strong)' }} />
                <div className="h-2 w-2/3 rounded-sm" style={{ backgroundColor: 'var(--border-hairline)' }} />
              </div>
              <div className="rounded-[4px]" style={{ backgroundColor: 'var(--bg-raised)' }} />
            </div>
            <div className="flex items-center justify-between text-[10px]" style={{ color: 'var(--text-muted)' }}>
              <span>{project.role}</span>
              <span>{project.year}</span>
            </div>
          </div>
        );
    }
  };

  return (
    <div
      className="flex aspect-[16/10] w-full flex-col overflow-hidden rounded-[8px]"
      style={{
        backgroundColor: 'var(--bg-deep)',
        border: '1px solid var(--border-hairline)',
      }}
    >
      {/* Minimal browser bar */}
      <div
        className="flex h-7 items-center justify-between border-b px-3"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--border-hairline)',
        }}
      >
        <div className="flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full" style={{ backgroundColor: 'var(--border-strong)' }} />
          <span className="h-2 w-2 rounded-full" style={{ backgroundColor: 'var(--border-strong)' }} />
          <span className="h-2 w-2 rounded-full" style={{ backgroundColor: 'var(--border-strong)' }} />
        </div>
        <div
          className="flex items-center gap-1 rounded-[4px] px-2 py-0.5 font-mono-meta text-[10px]"
          style={{
            backgroundColor: 'var(--bg-raised)',
            color: 'var(--text-muted)',
          }}
        >
          {project.live_url ? <Lock size={9} strokeWidth={1.5} /> : <Globe size={9} strokeWidth={1.5} />}
          <span>{domain}</span>
        </div>
        <span className="w-8" />
      </div>

      <div className="flex-1 overflow-hidden">{renderDomainContent()}</div>
    </div>
  );
}
