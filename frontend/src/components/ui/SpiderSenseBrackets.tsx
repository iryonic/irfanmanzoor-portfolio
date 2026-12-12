interface SpiderSenseBracketsProps {
  /** Corner radius matching parent card radius (0, 8, or 12px) */
  radius?: 0 | 8 | 12;
}

const BRACKET_RADIUS_CLASSES = {
  0: { tl: 'rounded-none', br: 'rounded-none' },
  8: { tl: 'rounded-tl-[8px]', br: 'rounded-br-[8px]' },
  12: { tl: 'rounded-tl-[12px]', br: 'rounded-br-[12px]' },
} as const;

/**
 * Minimal architectural Spider-Sense corner registration L-brackets revealed on group hover.
 * Uses dual suit accent tokens cleanly across both Dark Symbiote & Light Classic themes.
 */
export function SpiderSenseBrackets({ radius = 12 }: SpiderSenseBracketsProps) {
  const { tl, br } = BRACKET_RADIUS_CLASSES[radius];
  return (
    <>
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute -left-px -top-px h-3 w-3 ${tl} border-l-2 border-t-2 opacity-0 transition-opacity duration-200 group-hover:opacity-100`}
        style={{ borderColor: 'var(--accent)' }}
      />
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute -bottom-px -right-px h-3 w-3 ${br} border-b-2 border-r-2 opacity-0 transition-opacity duration-200 group-hover:opacity-100`}
        style={{ borderColor: 'var(--accent-secondary, var(--accent))' }}
      />
    </>
  );
}
