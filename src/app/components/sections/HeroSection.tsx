import { useI18n } from "../../i18n/LocaleContext";
import { useEffect, useState } from "react";
import { useReducedMotion } from "../../lib/useReducedMotion";
import { KineticHeading } from "../fx/KineticHeading";
import { ProposalCta } from "../fx/ProposalCta";

// Three example briefs the terminal cycles through. Illustrations of the process, not real orders
const briefs = [
  { business: "Jogové štúdio", kind: "web na mieru", pages: "Lekcie · Eventy · Galéria · FAQ", time: "7 dní", price: "od 300 €" },
  { business: "Estetické štúdio", kind: "web na mieru", pages: "Služby · Značky · Rezervácia", time: "7 dní", price: "od 300 €" },
  { business: "Predajňa kozmetiky", kind: "e-shop na mieru", pages: "Produkty · Košík · Objednávky", time: "14 dní", price: "od 1 000 €" },
];

const parts = ["vizuálny návrh", "štruktúra webu", "koncept textov", "odporúčania", "cenová ponuka"];

const BRIEF_MS = 4800;

/** Dark terminal under the hero: a proposal "being built". Decorative; every fact in it is also in the page text */
function BriefPanel() {
  const { t: tr } = useI18n();
  const reducedMotion = useReducedMotion();
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (reducedMotion) return;
    const id = setInterval(() => setIndex((i) => (i + 1) % briefs.length), BRIEF_MS);
    return () => clearInterval(id);
  }, [reducedMotion]);

  const brief = tr(briefs[index]);
  const rows: [string, string, string?][] = [
    [tr("typ"), brief.kind],
    [tr("stránky"), brief.pages],
    [tr("termín"), brief.time],
    [tr("cena"), brief.price, "text-mint"],
    [tr("záloha"), tr("0 €")],
  ];

  return (
    <div aria-hidden className="relative z-10 mx-auto -mt-40 max-w-[920px] px-3 sm:-mt-44 sm:px-6">
      <div className="overflow-hidden rounded-[22px] bg-night text-white shadow-[0_44px_90px_-28px_rgba(17,1,40,0.55)] sm:rounded-[24px]">
        <div className="flex items-center justify-between gap-3 border-b border-night-line px-4 py-3.5 sm:px-6">
          <span className="flex gap-2">
            <span className="h-2.5 w-2.5 rounded-full bg-[#3A2A5E]" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#3A2A5E]" />
            <span className="h-2.5 w-2.5 rounded-full bg-[#3A2A5E]" />
          </span>
          <span className="font-mono text-[0.72rem] text-lilac sm:text-[0.78rem]">{tr("vas_web.navrh()")}</span>
          <span className="font-mono text-[0.72rem] text-lilac sm:text-[0.78rem]">{"0"}{index + 1}{" / 03"}</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-[1.1fr_1fr]">
          <div className="px-5 py-6 font-mono sm:px-7 sm:py-7">
            <p className="text-[0.85rem] text-lilac-dim sm:text-[0.95rem]">
              {tr("› novy_navrh")} <span className="text-white">{"\""}{brief.business}{"\""}</span>
            </p>
            <dl className="mt-5 grid grid-cols-[5.5rem_minmax(0,1fr)] gap-y-2.5 text-[0.8rem] sm:text-[0.88rem]">
              {rows.map(([label, value, tone]) => (
                <div key={label} className="contents">
                  <dt className="text-lilac-dim">{label}</dt>
                  <dd className={tone ?? "text-white"}>{value}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-5 text-[0.85rem] text-lilac-dim sm:text-[0.95rem]">
              {tr("› odoslať do 24 h")}
              <span className="caret ml-1.5 inline-block h-[1.05em] w-2 translate-y-[0.15em] bg-mint" />
            </p>
          </div>
          <div className="border-t border-night-line px-5 py-6 sm:border-l sm:border-t-0 sm:px-7 sm:py-7">
            <p className="font-mono text-[0.68rem] uppercase tracking-[0.14em] text-lilac-dim">{tr("Pripravujeme návrh")}</p>
            <div className="mt-4 flex flex-col gap-3.5">
              {parts.map((part, i) => (
                <div key={part} className="grid grid-cols-[8.5rem_minmax(0,1fr)_1rem] items-center gap-3 font-mono text-[0.78rem]">
                  <span className="truncate text-[#E6E1F2]">{tr(part)}</span>
                  <span className="block h-2 overflow-hidden rounded bg-night-2">
                    {/* key restarts the fill for every new brief */}
                    <span
                      key={index}
                      className={`bar-fill block h-full w-full rounded ${i === 0 ? "bg-mint" : "bg-[#6A57B8]"}`}
                      style={{ animationDelay: `${i * 0.35}s` }}
                    />
                  </span>
                  <svg viewBox="0 0 24 24" className="h-4 w-4 text-mint" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M5 12.5l4.5 4.5L19 7.5" />
                  </svg>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function HeroSection() {
  const { t: tr, link: localLink } = useI18n();

  return (
    <>
      <section className="px-2 pt-[72px]">
        {/* The copy doesn't fade in: from opacity 0 it delays the largest paint (LCP) by about a second */}
        <div className="mesh rounded-[26px] px-5 pb-56 pt-14 text-center sm:rounded-[32px] sm:pb-64 sm:pt-24 lg:pt-28">
          <div className="inline-flex max-w-full items-center gap-2.5 rounded-full bg-white/55 px-4 py-2 text-[0.68rem] font-bold uppercase tracking-[0.1em] text-ink sm:text-[0.8rem]">
            <span aria-hidden className="h-2 w-2 shrink-0 rounded-full bg-blue" />
            {tr("Web od 300 € za 7 dní · E-shop od 1 000 € · Bez zálohy")}
          </div>

          <KineticHeading
            as="h1"
            inView={false}
            delay={0.15}
            segments={tr([
              { text: "Tvorba webstránok na mieru.", br: true },
              // Non-breaking spaces: otherwise a word jumps a line when the web font replaces the fallback
              { text: "Návrh zadarmo do 24 hodín." },
            ])}
            className="mx-auto mt-7 max-w-[70rem] font-heading text-display font-black text-ink"
          />

          <p className="mx-auto mt-7 max-w-xl text-[1.1rem] leading-relaxed text-ink-2 sm:text-[1.35rem]">
            {tr("Vyplňte krátky formulár. My sa postaráme o zvyšok.")}
          </p>

          <ProposalCta className="mt-12" />

          <a href={localLink("#referencie")} className="mt-7 flex items-center justify-center gap-3 text-[0.95rem] text-ink-2 hover:text-ink">
            <span aria-hidden className="flex">
              {[
                ["ZK", "bg-mint text-ink"],
                ["ZK", "bg-blue text-white"],
                ["JB", "bg-sun text-ink"],
              ].map(([initials, tone], i) => (
                <span key={i} className={`-ml-2 flex h-8 w-8 items-center justify-center rounded-full border-2 border-white text-[0.66rem] font-extrabold first:ml-0 ${tone}`}>
                  {initials}
                </span>
              ))}
            </span>
            <span>{tr("Klienti nás ")}<span className="font-bold underline underline-offset-4">{tr("odporúčajú na Facebooku")}</span></span>
          </a>
        </div>
      </section>
      <BriefPanel />
    </>
  );
}
