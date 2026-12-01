import { AnimateIn } from "../AnimateIn";
import { KineticHeading, KineticSegment } from "./KineticHeading";

interface SectionHeadingProps {
  eyebrow?: string;
  /** First segment in black weight; give the rest className "text-quiet" for the regular half */
  segments: KineticSegment[];
  sub?: string;
  align?: "left" | "center";
  className?: string;
}

export function SectionHeading({
  eyebrow,
  segments,
  sub,
  align = "left",
  className = "",
}: SectionHeadingProps) {
  const alignClasses = align === "center" ? "items-center text-center" : "items-start text-left";

  return (
    <div className={`flex flex-col ${alignClasses} ${className}`}>
      {eyebrow && (
        <AnimateIn>
          <span className="mb-5 inline-block text-[0.8rem] font-bold uppercase tracking-[0.12em] text-body">
            {eyebrow}
          </span>
        </AnimateIn>
      )}
      <KineticHeading
        as="h2"
        segments={segments}
        className={`max-w-[60rem] font-heading text-title font-black text-ink ${align === "center" ? "mx-auto" : ""}`}
      />
      {sub && (
        <AnimateIn delay={0.15}>
          <p className={`mt-6 max-w-2xl text-[1.15rem] leading-relaxed text-body ${align === "center" ? "mx-auto" : ""}`}>
            {sub}
          </p>
        </AnimateIn>
      )}
    </div>
  );
}
