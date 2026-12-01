import { useI18n } from "../../i18n/LocaleContext";
import type { ReactNode } from "react";
import { AnimateIn } from "../AnimateIn";
import { SectionHeading } from "../fx/SectionHeading";
import { LogoMark } from "../layout/Logo";

/** Small UI mock at the top of each step card. Decorative: the card text says the same */
function Mock({ children, center = false }: { children: ReactNode; center?: boolean }) {
  return (
    <div
      aria-hidden
      className={`flex h-[184px] flex-col gap-2 rounded-2xl bg-panel p-[18px] ${center ? "items-center justify-center" : ""}`}
    >
      {children}
    </div>
  );
}

const field = "rounded-lg border border-[#E4E4E9] bg-white px-2.5 py-[0.4rem] text-[0.75rem]";
const chip = "rounded-full border border-[#E4E4E9] bg-white px-2.5 py-[0.2rem] font-mono text-[0.68rem] text-body";

function FormMock() {
  const { t: tr } = useI18n();
  return (
    <Mock>
      <div className={`${field} text-subtle`}>{tr("Meno")}</div>
      <div className={`${field} text-subtle`}>{tr("Email")}</div>
      <div className={`${field} border-blue text-ink`}>
        {tr("Firma a čomu sa venujete")}
        <span className="caret ml-1 inline-block h-3 w-0.5 translate-y-0.5 bg-blue" />
      </div>
      <div className="mt-0.5 self-end rounded-full bg-ink px-3 py-1.5 text-[0.7rem] font-bold text-white">{tr("Odoslať")}{" →"}</div>
    </Mock>
  );
}

function InboxMock() {
  const { t: tr } = useI18n();
  return (
    <Mock>
      <div className="flex items-center gap-2.5 rounded-xl border border-[#E4E4E9] bg-white px-3 py-2.5">
        <span className="flex h-[30px] w-[30px] shrink-0 items-center justify-center rounded-full bg-ink">
          <LogoMark size={16} light />
        </span>
        <span className="min-w-0">
          <span className="block text-[0.8rem] font-extrabold leading-tight text-ink">{tr("Návrh vašej webstránky")}</span>
          <span className="block truncate font-mono text-[0.68rem] text-subtle">{tr("SiteLeveled · nová správa")}</span>
        </span>
      </div>
      <div className="mt-1 flex flex-wrap gap-1.5">
        <span className="rounded-full bg-blue-soft px-2.5 py-[0.2rem] font-mono text-[0.68rem] text-blue-ink">{tr("návrh")}</span>
        <span className={chip}>{tr("štruktúra")}</span>
        <span className={chip}>{tr("texty")}</span>
        <span className={chip}>{tr("ponuka")}</span>
      </div>
      <div className="mt-auto flex items-center gap-2.5">
        <span className="font-mono text-[0.68rem] text-body">{tr("24 h")}</span>
        <span className="h-1.5 flex-1 overflow-hidden rounded bg-[#E4E4E9]">
          <span className="block h-full w-[88%] rounded bg-blue" />
        </span>
      </div>
    </Mock>
  );
}

function DecideMock() {
  const { t: tr } = useI18n();
  return (
    <Mock center>
      <div className="text-[0.85rem] font-extrabold text-ink">{tr("Páči sa vám návrh?")}</div>
      <div className="flex flex-wrap justify-center gap-2">
        <span className="rounded-full bg-ink px-3.5 py-2 text-[0.75rem] font-bold text-white">{tr("Áno, poďme na to")}</span>
        <span className="rounded-full border border-line-strong bg-white px-3.5 py-[0.45rem] text-[0.75rem] font-bold text-ink">{tr("Nie, ďakujem")}</span>
      </div>
      <div className="font-mono text-[0.68rem] text-body">{tr("obe odpovede sú v poriadku")}</div>
    </Mock>
  );
}

function LaunchMock() {
  const { t: tr } = useI18n();
  return (
    <Mock>
      <div className="overflow-hidden rounded-[10px] border border-[#E4E4E9] bg-white">
        <div className="flex items-center gap-1.5 border-b border-[#EFEFF2] px-2.5 py-2">
          <span className="h-1.5 w-1.5 rounded-full bg-line-strong" />
          <span className="h-1.5 w-1.5 rounded-full bg-line-strong" />
          <span className="ml-1.5 font-mono text-[0.64rem] text-subtle">{tr("vasafirma.sk")}</span>
          <span className="ml-auto rounded-full bg-mint-soft px-2 py-0.5 font-mono text-[0.62rem] font-bold text-teal">{"● online"}</span>
        </div>
        <div className="p-2.5">
          <div className="h-2 w-[70%] rounded-sm bg-ink" />
          <div className="mt-1.5 h-1.5 w-[88%] rounded-sm bg-[#E4E4E9]" />
          <div className="mt-1 h-1.5 w-[60%] rounded-sm bg-[#E4E4E9]" />
        </div>
      </div>
      <div className="flex items-center justify-between rounded-[10px] border border-[#E4E4E9] bg-white px-2.5 py-2">
        <span className="text-[0.75rem] font-bold text-ink">{tr("Faktúra")}</span>
        <span className="font-mono text-[0.68rem] text-blue-ink">{tr("až po spustení")}</span>
      </div>
    </Mock>
  );
}

const steps = [
  { mock: FormMock, label: "menej ako minúta", title: "Vyplníte formulár", text: "Krátky formulár o vás a vašom projekte. Žiadne technické znalosti nie sú potrebné." },
  { mock: InboxMock, label: "do 24 hodín", title: "Do 24h dostanete návrh", text: "Náš tím pripraví reálny vizuálny návrh vašej webstránky – šitý na mieru vášmu biznisu." },
  { mock: DecideMock, label: "bez záväzkov", title: "Rozhodnete sa", text: "Návrh sa vám páči? Spolupracujeme. Nepáči? Žiadny problém. Rozhodnutie je len na vás." },
  { mock: LaunchMock, label: "7 / 14 dní", title: "Spustíme, potom platíte", text: "Web do 7 dní, e-shop do 14 dní od schválenia návrhu a dodania podkladov. Zálohu neplatíte." },
];

export function HowItWorksSection() {
  const { t: tr } = useI18n();
  return (
    <section id="ako-to-funguje" className="scroll-mt-20 pt-28 md:pt-36">
      <div className="mx-auto max-w-[1240px] px-6">
        <SectionHeading
          eyebrow={tr("Ako to funguje")}
          segments={tr([
            { text: "Žiadne šablóny." },
            { text: "Najprv uvidíte návrh svojho webu, až potom sa rozhodnete.", className: "text-quiet" },
          ])}
          className="mb-14 md:mb-16"
        />

        <ol className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((step, i) => (
            <li key={step.title} className="h-full">
              <AnimateIn delay={i * 0.08} className="flex h-full flex-col rounded-card border border-line bg-white p-6 pb-8">
                <step.mock />
                <p className="mt-6 font-mono text-[0.75rem] font-medium text-blue-ink">
                  {"0"}{i + 1}{" · "}{tr(step.label)}
                </p>
                <h3 className="mt-2 text-[1.4rem] font-extrabold leading-snug tracking-[-0.01em] text-ink">{tr(step.title)}</h3>
                <p className="mt-3 text-[1rem] leading-relaxed text-subtle">{tr(step.text)}</p>
              </AnimateIn>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
