/** The level-up chevrons from the favicon, drawn in the light theme's ink and blue */
export function LogoMark({ size = 26, light = false }: { size?: number; light?: boolean }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true" className="shrink-0">
      <g fill="none" strokeWidth="9">
        <polyline points="9,52 32,30 55,52" stroke={light ? "#FFFFFF" : "#110128"} />
        <polyline points="9,34 32,12 55,34" stroke={light ? "#85FFEB" : "#3D5FF5"} />
      </g>
    </svg>
  );
}

/** Brand name, never translated */
export function Wordmark({ className = "" }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2.5 ${className}`}>
      <LogoMark />
      <span className="text-[1rem] font-black tracking-[0.14em] text-ink">
        SITE<span className="text-blue-ink">LEVELED</span>
      </span>
    </span>
  );
}
