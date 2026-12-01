import type { ReactNode } from "react";
import { KineticHeading, KineticSegment } from "./KineticHeading";

interface PageHeroProps {
  /** The page's h1, worded the way people search ("Cenník tvorby webstránok"); shown in the pill above the slogan */
  title: string;
  /** The big slogan under it */
  segments: KineticSegment[];
  sub?: string;
  /** Under the intro, for a call to action */
  children?: ReactNode;
  /** Extra space under the panel's text, for content that overlaps its lower edge */
  overlap?: boolean;
}

// No fade on the h1 and intro: the intro is usually the page's largest text, and fading it from
// opacity 0 delays LCP by about a second on phones. The slogan's reveal only moves the words
export function PageHero({ title, segments, sub, children, overlap = false }: PageHeroProps) {
  return (
    <section className={`px-2 pt-[72px] ${overlap ? "" : "pb-6 md:pb-10"}`}>
      <div className={`mesh rounded-[26px] px-5 pt-16 text-center sm:rounded-[32px] md:pt-24 ${overlap ? "pb-56 md:pb-64" : "pb-16 md:pb-24"}`}>
        <div className="mx-auto max-w-5xl">
          <h1 className="mb-7 inline-flex max-w-full items-center gap-2.5 rounded-full bg-white/55 px-4 py-2 text-[0.72rem] font-bold uppercase tracking-[0.1em] text-ink sm:text-[0.8rem]">
            <span aria-hidden className="h-2 w-2 shrink-0 rounded-full bg-blue" />
            {title}
          </h1>
          <KineticHeading
            as="p"
            inView={false}
            delay={0.1}
            segments={segments}
            className="mx-auto mb-6 max-w-[62rem] font-heading text-display-2 font-black text-ink"
          />
          {sub && <p className="mx-auto max-w-2xl text-[1.1rem] leading-relaxed text-ink-2 sm:text-[1.25rem]">{sub}</p>}
          {children && <div className="mt-10 flex flex-wrap justify-center gap-4">{children}</div>}
        </div>
      </div>
    </section>
  );
}
