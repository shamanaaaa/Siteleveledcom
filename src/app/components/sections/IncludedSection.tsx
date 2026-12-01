import { useI18n } from "../../i18n/LocaleContext";
import { useEffect, useRef, useState } from "react";
import { useInView } from "motion/react";
import { Check, Pause, Play } from "lucide-react";
import { useReducedMotion } from "../../lib/useReducedMotion";
import { AnimateIn } from "../AnimateIn";
import { LogoMark } from "../layout/Logo";

// The five parts of the free proposal, one "slide" each
const parts = [
  { short: "Vizuálny návrh", strong: "Vizuálny návrh", soft: "hlavnej stránky", sub: "Takto bude vyzerať úvod vášho webu. Nie skica, ale reálny návrh." },
  { short: "Štruktúra", strong: "Štruktúra", soft: "celého webu", sub: "Všetky podstránky a to, čo na nich bude." },
  { short: "Texty", strong: "Koncept", soft: "textov", sub: "Nadpisy a texty pripravíme z vášho zadania, vy ich schválite." },
  { short: "Odporúčania", strong: "Odporúčania", soft: "pre dizajn a funkcie", sub: "Čo sa oplatí pridať pre váš typ firmy." },
  { short: "Ponuka", strong: "Cenová", soft: "ponuka", sub: "Presná cena vopred, bez prekvapení. Zálohu neplatíte." },
];

const AUTOPLAY_MS = 4200;

const bar = (width: string, tone = "bg-[#E4E4E9]", height = "h-2") => <span className={`block ${height} rounded ${tone}`} style={{ width }} />;

function HomepageVisual() {
  const { t: tr } = useI18n();
  return (
    <div className="w-full max-w-[680px] overflow-hidden rounded-[18px] border border-[#E4E4E9] bg-white shadow-[0_24px_48px_-28px_rgba(17,1,40,0.3)]">
      <div className="flex items-center gap-1.5 border-b border-[#EFEFF2] px-3.5 py-2.5">
        <span className="h-2 w-2 rounded-full bg-line-strong" />
        <span className="h-2 w-2 rounded-full bg-line-strong" />
        <span className="h-2 w-2 rounded-full bg-line-strong" />
        <span className="ml-2.5 rounded-full bg-panel px-3 py-0.5 font-mono text-[0.7rem] text-subtle">{tr("vasafirma.sk")}</span>
      </div>
      <div className="flex items-center gap-3 px-5 pt-4 sm:px-7">
        <span className="h-2.5 w-14 rounded-sm bg-ink" />
        <span className="ml-auto hidden h-[7px] w-9 rounded-sm bg-line-strong sm:block" />
        <span className="hidden h-[7px] w-9 rounded-sm bg-line-strong sm:block" />
        <span className="h-[22px] w-16 rounded-full bg-blue max-sm:ml-auto" />
      </div>
      <div className="grid grid-cols-1 items-center gap-6 px-5 pb-7 pt-6 sm:grid-cols-[1.15fr_1fr] sm:px-7">
        <div className="flex flex-col gap-2">
          {bar("92%", "bg-ink", "h-4")}
          {bar("68%", "bg-ink", "h-4")}
          <span className="h-2" />
          {bar("96%")}
          {bar("80%")}
          <span className="mt-3 flex gap-2">
            <span className="h-[30px] w-24 rounded-full bg-ink" />
            <span className="h-[30px] w-20 rounded-full border border-line-strong" />
          </span>
        </div>
        <div className="h-32 rounded-[14px] bg-gradient-to-br from-[#C3CEFB] to-[#B9F6EC] sm:h-[170px]" />
      </div>
    </div>
  );
}

function SitemapVisual() {
  const { t: tr } = useI18n();
  const pages = [
    ["Služby", "detail služby"],
    ["O nás", "referencie"],
    ["Cenník", "časté otázky"],
    ["Kontakt", "formulár · mapa"],
  ];
  return (
    <div className="flex w-full max-w-[700px] flex-col items-center">
      <span className="rounded-xl bg-ink px-7 py-3 text-[1rem] font-extrabold text-white">{tr("Domov")}</span>
      <span className="h-6 w-0.5 bg-line-strong" />
      <span className="h-0.5 w-3/4 bg-line-strong" />
      <div className="grid w-full grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
        {pages.map(([name, sub]) => (
          <div key={name} className="flex flex-col items-center">
            <span className="h-6 w-0.5 bg-line-strong" />
            <span className="w-full rounded-xl border border-[#DADAE2] bg-white px-2 py-3 text-center text-[0.95rem] font-extrabold text-ink">{tr(name)}</span>
            <span className="h-3.5 w-0.5 bg-line" />
            <span className="w-[88%] rounded-[10px] border border-dashed border-line-strong bg-white p-2 text-center font-mono text-[0.68rem] text-subtle">{tr(sub)}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function CopyVisual() {
  const { t: tr } = useI18n();
  const tag = (label: string, tone = "bg-blue-soft text-blue-ink") => (
    <span className={`w-11 shrink-0 rounded-md py-0.5 text-center font-mono text-[0.68rem] font-bold ${tone}`}>{label}</span>
  );
  return (
    <div className="flex w-full max-w-[680px] flex-col gap-4 rounded-[18px] border border-[#E4E4E9] bg-white p-6 sm:p-7">
      <div className="flex items-baseline gap-3.5">{tag("H1")}<span className="text-[1.25rem] font-black leading-tight tracking-[-0.015em] text-ink sm:text-[1.5rem]">{tr("Čo robíte, pre koho a kde. V jednej vete.")}</span></div>
      <div className="flex items-baseline gap-3.5">{tag("H2")}<span className="text-[1.05rem] font-extrabold text-ink">{tr("Vaše služby a prečo práve vy")}</span></div>
      <div className="flex items-center gap-3.5">
        {tag("P", "bg-panel text-body")}
        <span className="flex flex-1 flex-col gap-1.5">{bar("100%")}{bar("86%")}{bar("60%")}</span>
      </div>
      <div className="flex items-center gap-3.5">{tag("CTA", "bg-panel text-body")}<span className="rounded-full bg-ink px-4 py-2 text-[0.8rem] font-bold text-white">{tr("Kontaktujte nás")}</span></div>
      <p className="border-t border-dashed border-[#E4E4E9] pt-3.5 font-mono text-[0.72rem] text-subtle">{tr("texty pripravíme z vášho zadania · vy ich schválite")}</p>
    </div>
  );
}

function AdviceVisual() {
  const { t: tr } = useI18n();
  const ideas = ["Online rezervácia", "Galéria prác", "Google mapa", "Kontaktný formulár", "Časté otázky", "Rýchle načítanie"];
  return (
    <div className="w-full max-w-[720px]">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-3">
        {ideas.map((idea) => (
          <div key={idea} className="flex items-center gap-3 rounded-[14px] border border-[#E4E4E9] bg-white p-4 text-[0.95rem] font-bold text-ink">
            <span className="flex h-[26px] w-[26px] shrink-0 items-center justify-center rounded-full bg-blue-soft text-blue-ink">
              <Check size={14} strokeWidth={3} />
            </span>
            {tr(idea)}
          </div>
        ))}
      </div>
      <p className="mt-4 text-center font-mono text-[0.72rem] text-subtle">{tr("odporúčania podľa typu vašej firmy · vyberáte vy")}</p>
    </div>
  );
}

function QuoteVisual() {
  const { t: tr, locale } = useI18n();
  const rows = [
    ["Web na mieru, do 5 podstránok", "od 300 €"],
    ["Termín", "7 dní"],
    ["Záloha", "0 €"],
    ["Platba", "po spustení"],
    ["DPH", "nepripočítava sa"],
  ];
  return (
    <div className="w-full max-w-[540px] rounded-[18px] border border-[#E4E4E9] bg-white p-6 shadow-[0_24px_48px_-30px_rgba(17,1,40,0.3)] sm:p-7">
      <p className="font-mono text-[0.7rem] uppercase tracking-[0.14em] text-body">{tr("Cenová ponuka")}</p>
      <dl className="mt-3">
        {rows.map(([label, value]) => (
          <div key={label} className="flex justify-between gap-4 border-b border-dashed border-[#E4E4E9] py-2.5 text-[0.95rem] last:border-0">
            <dt className="text-ink-2">{tr(label)}</dt>
            <dd className="text-right font-extrabold text-ink">{tr(value)}</dd>
          </div>
        ))}
      </dl>
      <div className="mt-2.5 flex items-baseline justify-between rounded-xl bg-ink px-4 py-3.5 text-white">
        <span className="text-[0.95rem] font-bold">{tr("Návrh")}</span>
        <span className="text-[1.6rem] font-black text-mint">{locale === "en" ? "€0" : "0 €"}</span>
      </div>
    </div>
  );
}

const visuals = [HomepageVisual, SitemapVisual, CopyVisual, AdviceVisual, QuoteVisual];

export function IncludedSection() {
  const { t: tr } = useI18n();
  const [active, setActive] = useState(0);
  const [playing, setPlaying] = useState(true);
  const reducedMotion = useReducedMotion();
  const playerRef = useRef<HTMLDivElement>(null);
  const inView = useInView(playerRef, { margin: "-20% 0px" });
  const autoplay = playing && !reducedMotion;

  // Walks through the parts on its own while visible, until someone takes over
  useEffect(() => {
    if (!autoplay || !inView) return;
    const id = setInterval(() => setActive((a) => (a + 1) % parts.length), AUTOPLAY_MS);
    return () => clearInterval(id);
  }, [autoplay, inView]);

  const go = (step: number) => {
    setPlaying(false);
    setActive((a) => (a + step + parts.length) % parts.length);
  };
  const part = tr(parts[active]);
  const Visual = visuals[active];

  return (
    <section className="pt-28 md:pt-36">
      <div className="mx-auto max-w-[1240px] px-6">
        <AnimateIn>
          <p className="mb-5 text-[0.8rem] font-bold uppercase tracking-[0.12em] text-body">{tr("Návrh zadarmo")}</p>
          <h2 className="font-heading text-title font-black text-ink">
            {tr("Nie je to skica. Je to")}
            <br />
            <span className="mt-2 inline-block rounded-2xl bg-ink px-4 pb-1 text-white">{tr("reálny návrh.")}</span>
          </h2>
          <p className="mt-7 max-w-xl text-[1.15rem] leading-relaxed text-body">
            {tr("Z návrhu môžete rovno stavať. Dostanete ho do 24 hodín, zadarmo a bez záväzkov. Prejdite si, čo v ňom nájdete.")}
          </p>
        </AnimateIn>

        <div ref={playerRef} className="mt-14 overflow-hidden rounded-card border border-line bg-white shadow-[0_30px_60px_-32px_rgba(17,1,40,0.22)]">
          <div className="flex items-center justify-between gap-4 border-b border-line-soft px-5 py-4 sm:px-6">
            <p className="flex min-w-0 items-center gap-2.5 text-[0.9rem] font-bold text-ink">
              <LogoMark size={18} />
              <span className="truncate">{tr("Návrh pre vašu firmu")}{" · "}{part.short}</span>
            </p>
            <span aria-hidden className="hidden items-center gap-1.5 sm:flex">
              {parts.map((_, i) => (
                <span key={i} className={`block h-1.5 rounded-full transition-all duration-300 ${i === active ? "w-6 bg-ink" : "w-1.5 bg-line-strong"}`} />
              ))}
            </span>
            <span className="shrink-0 font-mono text-[0.8rem] text-subtle">{active + 1}{" / "}{parts.length}</span>
          </div>

          <div className="min-h-[34rem] bg-[#F7F7F9] px-5 pb-12 pt-10 sm:min-h-[38rem] sm:px-16 sm:pt-14" aria-live={autoplay ? "off" : "polite"}>
            <h3 id="navrh-cast" className="text-[clamp(2rem,1.2rem+2.6vw,3.4rem)] font-black leading-[1.05] tracking-[-0.022em] text-ink">
              {part.strong} <span className="text-blue-ink">{part.soft}</span>
            </h3>
            <p className="mt-3.5 text-[1.1rem] leading-relaxed text-subtle sm:text-[1.3rem]">{part.sub}</p>
            <div className="mt-10 flex justify-center">
              <Visual />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-4 border-t border-line-soft px-4 py-4 sm:px-5">
            <button
              type="button"
              onClick={() => setPlaying((p) => !p)}
              aria-label={tr(autoplay ? "Pozastaviť prehrávanie" : "Spustiť prehrávanie")}
              aria-pressed={!autoplay}
              disabled={reducedMotion}
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-ink text-white disabled:opacity-40"
            >
              {autoplay ? <Pause size={15} fill="currentColor" /> : <Play size={15} fill="currentColor" />}
            </button>
            <div className="min-w-0 flex-[1_1_14rem]">
              <div className="h-1.5 overflow-hidden rounded bg-[#E8E8EC]">
                <div className="h-full rounded bg-ink transition-[width] duration-500" style={{ width: `${((active + 1) / parts.length) * 100}%` }} />
              </div>
              <div className="mt-2 hidden justify-between text-[0.75rem] font-semibold text-subtle md:flex">
                {parts.map((p, i) => (
                  <button key={p.short} type="button" onClick={() => { setPlaying(false); setActive(i); }} className={`hover:text-ink ${i === active ? "text-ink" : ""}`}>
                    {tr(p.short)}
                  </button>
                ))}
              </div>
            </div>
            <div className="ml-auto flex gap-2">
              <button type="button" onClick={() => go(-1)} className="h-11 rounded-full border border-line-strong bg-white px-5 text-[0.85rem] font-extrabold uppercase tracking-[0.04em] text-ink hover:border-ink">
                {tr("Späť")}
              </button>
              <button type="button" onClick={() => go(1)} className="h-11 rounded-full bg-ink px-6 text-[0.85rem] font-extrabold uppercase tracking-[0.04em] text-white hover:bg-[#26104D]">
                {tr("Ďalej")}
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
