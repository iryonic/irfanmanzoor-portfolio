import { useTheme } from '../../context/useTheme';

interface TimelineSpiderSpineProps {
  /** Ref forwarded to the outer moving carriage scrubbed top 0% -> 100% along the web */
  carriageRef: React.RefObject<HTMLDivElement | null>;
  /** Ref forwarded to the inner directional orientation wrapper (0deg down, 180deg up) */
  orientRef: React.RefObject<HTMLDivElement | null>;
  /** Ref forwarded to the subtle velocity tilt wrapper */
  bodyTiltRef: React.RefObject<HTMLDivElement | null>;
}

const ANCHOR_SPOKES = [0, 60, 120, 180, 240, 300];

/**
 * Architectural Spider-Man silk web spine with an 8-legged articulated spider
 * that crawls down and climbs back up its web thread in response to scroll.
 */
export function TimelineSpiderSpine({
  carriageRef,
  orientRef,
  bodyTiltRef,
}: TimelineSpiderSpineProps) {
  const { theme } = useTheme();
  const isDark = theme === 'dark';

  const carapaceFill = isDark ? '#121319' : '#0F172A';
  const carapaceStroke = isDark ? 'rgba(245, 245, 247, 0.78)' : '#0F172A';
  const legStroke = isDark ? 'rgba(245, 245, 247, 0.85)' : '#0F172A';
  const accentColor = 'var(--accent)';
  const secondaryColor = isDark ? 'rgba(245, 245, 247, 0.55)' : 'var(--accent-secondary, #1D4ED8)';
  const lensFill = isDark ? '#F5F5F7' : '#FFFFFF';
  const lensStroke = isDark ? '#EF2B3C' : '#0F172A';

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute bottom-1 left-[17px] top-1 z-20 -translate-x-1/2 sm:left-[23px]"
    >
      {/* Top web anchor rosette where the vertical silk thread fastens */}
      <div className="absolute left-1/2 top-0 h-7 w-7 -translate-x-1/2 -translate-y-1/2">
        <svg viewBox="0 0 28 28" fill="none" className="h-full w-full">
          {ANCHOR_SPOKES.map((deg) => {
            const rad = (deg * Math.PI) / 180;
            return (
              <line
                key={deg}
                x1="14"
                y1="14"
                x2={(14 + Math.cos(rad) * 12.5).toFixed(1)}
                y2={(14 + Math.sin(rad) * 12.5).toFixed(1)}
                stroke={secondaryColor}
                strokeWidth="0.9"
                strokeOpacity="0.65"
              />
            );
          })}
          <polygon
            points="14,5.5 21.4,9.8 21.4,18.2 14,22.5 6.6,18.2 6.6,9.8"
            stroke={secondaryColor}
            strokeWidth="0.85"
            strokeOpacity="0.48"
            fill="none"
          />
          <circle
            cx="14"
            cy="14"
            r="3.2"
            fill="var(--bg-page)"
            stroke={accentColor}
            strokeWidth="1.4"
          />
        </svg>
      </div>

      {/* Baseline guide track + fine woven silk texture */}
      <div
        className="relative h-full w-px"
        style={{ backgroundColor: 'var(--border-hairline)' }}
      >
        <svg
          className="absolute inset-y-0 left-1/2 h-full w-[3px] -translate-x-1/2 opacity-50"
          preserveAspectRatio="none"
        >
          <line
            x1="1.5"
            y1="0"
            x2="1.5"
            y2="100%"
            stroke="var(--text-muted)"
            strokeWidth="1"
            strokeDasharray="2 6"
          />
        </svg>

        {/* Tensioned active silk line drawn out behind the descending spider */}
        <div
          className="timeline-spine-fill absolute inset-0 w-[1.5px] -translate-x-[0.25px] origin-top will-change-transform"
          style={{
            background: isDark
              ? 'linear-gradient(180deg, rgba(239, 43, 60, 0.55) 0%, #EF2B3C 100%)'
              : 'linear-gradient(180deg, #1D4ED8 0%, #D61F2C 100%)',
            boxShadow: '0 0 8px color-mix(in srgb, var(--accent) 42%, transparent)',
          }}
        />
      </div>

      {/* Bottom mooring web anchor knot */}
      <div className="absolute bottom-0 left-1/2 h-4 w-4 -translate-x-1/2 translate-y-1/2">
        <svg viewBox="0 0 18 18" fill="none" className="h-full w-full">
          <line x1="2" y1="9" x2="16" y2="9" stroke={secondaryColor} strokeWidth="0.9" strokeOpacity="0.55" />
          <polygon
            points="9,3.5 14.5,9 9,14.5 3.5,9"
            fill="var(--bg-page)"
            stroke={accentColor}
            strokeWidth="1.25"
          />
        </svg>
      </div>

      {/* Scroll-scrubbed articulated Spider rig */}
      <div
        ref={carriageRef}
        className="timeline-spider-pos absolute left-1/2 top-0 z-30 h-9 w-9 -translate-x-1/2 -translate-y-1/2 will-change-[top] sm:h-10 sm:w-10"
      >
        {/* Subtle Spider-Sense halo ring centered around the spider */}
        <div
          className="timeline-spider-aura pointer-events-none absolute inset-0 rounded-full border border-dashed opacity-30"
          style={{ borderColor: accentColor }}
        />

        {/* Rotational wrapper: 0deg = rapelling downward, 180deg = climbing back up */}
        <div
          ref={orientRef}
          className="timeline-spider-orient relative h-full w-full will-change-transform"
          style={{ transformOrigin: '50% 50%' }}
        >
          <div
            ref={bodyTiltRef}
            className="timeline-spider-body h-full w-full will-change-transform"
            style={{ transformOrigin: '50% 50%' }}
          >
            <svg viewBox="0 0 48 52" fill="none" className="h-full w-full drop-shadow-sm">
              {/* Silk spinneret droplet mooring spider to the thread above */}
              <circle cx="24" cy="4.5" r="1.4" fill={accentColor} />
              <line x1="24" y1="4.5" x2="24" y2="9.5" stroke={accentColor} strokeWidth="1.2" />

              {/* Left + Right Articulated Legs (Group A & Group B alternate stride with scroll) */}
              {/* Front Pair: L1 (Group A) & R1 (Group B) */}
              <g className="timeline-leg-a" data-joint="21 28.5">
                <path
                  d="M21 28.5 L11.5 36.5 L15 47"
                  stroke={legStroke}
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <circle cx="11.5" cy="36.5" r="1.15" fill={accentColor} />
                <circle cx="15" cy="47" r="1" fill={accentColor} />
              </g>
              <g className="timeline-leg-b" data-joint="27 28.5">
                <path
                  d="M27 28.5 L36.5 36.5 L33 47"
                  stroke={legStroke}
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <circle cx="36.5" cy="36.5" r="1.15" fill={accentColor} />
                <circle cx="33" cy="47" r="1" fill={accentColor} />
              </g>

              {/* Second Pair: L2 (Group B) & R2 (Group A) */}
              <g className="timeline-leg-b" data-joint="20 26">
                <path
                  d="M20 26 L7.5 29 L6 39"
                  stroke={legStroke}
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <circle cx="7.5" cy="29" r="1.15" fill={accentColor} />
                <circle cx="6" cy="39" r="0.95" fill={accentColor} />
              </g>
              <g className="timeline-leg-a" data-joint="28 26">
                <path
                  d="M28 26 L40.5 29 L42 39"
                  stroke={legStroke}
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <circle cx="40.5" cy="29" r="1.15" fill={accentColor} />
                <circle cx="42" cy="39" r="0.95" fill={accentColor} />
              </g>

              {/* Third Pair: L3 (Group A) & R3 (Group B) */}
              <g className="timeline-leg-a" data-joint="20 23">
                <path
                  d="M20 23 L7.5 19 L9.5 10"
                  stroke={legStroke}
                  strokeWidth="1.45"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <circle cx="7.5" cy="19" r="1.1" fill={accentColor} />
                <circle cx="9.5" cy="10" r="0.95" fill={accentColor} />
              </g>
              <g className="timeline-leg-b" data-joint="28 23">
                <path
                  d="M28 23 L40.5 19 L38.5 10"
                  stroke={legStroke}
                  strokeWidth="1.45"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <circle cx="40.5" cy="19" r="1.1" fill={accentColor} />
                <circle cx="38.5" cy="10" r="0.95" fill={accentColor} />
              </g>

              {/* Rear Pair: L4 (Group B) & R4 (Group A) trailing along silk axis */}
              <g className="timeline-leg-b" data-joint="21 20">
                <path
                  d="M21 20 L12.5 12 L16.5 4.5"
                  stroke={legStroke}
                  strokeWidth="1.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <circle cx="12.5" cy="12" r="1.1" fill={accentColor} />
              </g>
              <g className="timeline-leg-a" data-joint="27 20">
                <path
                  d="M27 20 L35.5 12 L31.5 4.5"
                  stroke={legStroke}
                  strokeWidth="1.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <circle cx="35.5" cy="12" r="1.1" fill={accentColor} />
              </g>

              {/* Sculpted angular abdomen with Spider insignia core */}
              <path
                d="M24 8.5 L30.2 14.5 L28.5 22 L24 23.6 L19.5 22 L17.8 14.5 Z"
                fill={carapaceFill}
                stroke={carapaceStroke}
                strokeWidth="1.2"
                strokeLinejoin="round"
              />
              {/* Iconic crimson back emblem mark */}
              <path
                d="M24 11.4 L26.4 15.2 L24 19.6 L21.6 15.2 Z"
                fill={accentColor}
              />

              {/* Cephalothorax head pointing toward direction of travel */}
              <path
                d="M20.2 23.2 L27.8 23.2 L29.2 29.2 L24 34.4 L18.8 29.2 Z"
                fill={carapaceFill}
                stroke={carapaceStroke}
                strokeWidth="1.2"
                strokeLinejoin="round"
              />

              {/* Expressive Spider-Man angular eye lenses */}
              <path
                d="M20.4 28.4 L22.9 30.8 L20.9 32.1 Z"
                fill={lensFill}
                stroke={lensStroke}
                strokeWidth="0.6"
                strokeLinejoin="round"
              />
              <path
                d="M27.6 28.4 L25.1 30.8 L27.1 32.1 Z"
                fill={lensFill}
                stroke={lensStroke}
                strokeWidth="0.6"
                strokeLinejoin="round"
              />
            </svg>
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * Per-milestone silk web-knot junction + Spider-Sense pulse + horizontal silk tether
 * connecting the timeline web spine directly into each milestone row.
 */
export function TimelineWebNode({ isWork }: { isWork: boolean }) {
  return (
    <>
      {/* Expanding Spider-Sense pulse ring when scroll reaches this milestone */}
      <span
        aria-hidden="true"
        className="timeline-dot-ping pointer-events-none absolute -left-[27px] top-[41px] z-10 h-5 w-5 -translate-x-1/2 -translate-y-1/2 rounded-full border sm:-left-[33px]"
        style={{ borderColor: 'var(--accent)' }}
      />

      {/* Crisp octagonal web-knot node centered squarely on the silk axis */}
      <span
        aria-hidden="true"
        className="timeline-dot pointer-events-none absolute -left-[27px] top-[41px] z-10 flex h-5 w-5 -translate-x-1/2 -translate-y-1/2 items-center justify-center sm:-left-[33px]"
      >
        <svg viewBox="0 0 20 20" fill="none" className="h-full w-full">
          <line x1="2.5" y1="10" x2="17.5" y2="10" stroke="var(--border-strong)" strokeWidth="1" />
          <line x1="10" y1="2.5" x2="10" y2="17.5" stroke="var(--border-strong)" strokeWidth="1" />
          <polygon
            points="10,4.2 15.8,10 10,15.8 4.2,10"
            fill={isWork ? 'var(--accent)' : 'var(--bg-page)'}
            stroke={isWork ? 'var(--accent)' : 'var(--accent-secondary, var(--accent))'}
            strokeWidth="1.5"
          />
        </svg>
      </span>

      {/* Horizontal silk tether connecting the node to the date column */}
      <span
        aria-hidden="true"
        className="timeline-row-tether pointer-events-none absolute -left-[17px] top-[41px] h-px w-[13px] origin-left -translate-y-1/2 sm:-left-[22px] sm:w-[17px]"
        style={{
          backgroundColor: isWork ? 'var(--accent)' : 'var(--border-strong)',
          opacity: 0.72,
        }}
      />
    </>
  );
}
