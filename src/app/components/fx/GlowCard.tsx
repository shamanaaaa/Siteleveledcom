import { HTMLAttributes, ReactNode } from "react";

interface GlowCardProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
  className?: string;
  /** Kept for older call sites; the light card has no cursor glow */
  glow?: string;
}

/** Universal card shell: white, hairline border, large radius. `group/glow` lets children react to hover */
export function GlowCard({ children, className = "", glow: _glow, ...rest }: GlowCardProps) {
  return (
    <div
      className={`group/glow relative overflow-hidden rounded-card border border-line bg-white transition-[border-color,box-shadow] duration-300 hover:border-line-strong hover:shadow-[0_24px_48px_-32px_rgba(17,1,40,0.3)] ${className}`}
      {...rest}
    >
      <div className="relative h-full">{children}</div>
    </div>
  );
}
