import { useI18n } from "../../i18n/LocaleContext";
import { Link } from "react-router";
import { AnimateIn } from "../AnimateIn";
import { SectionHeading } from "../fx/SectionHeading";

// The links give the service pages a link from the home page body, with the words people search for
const benefits: { title: string; text: string; link?: { to: string; label: string; skOnly?: boolean } }[] = [
  {
    title: "Individuálny prístup",
    text: "Každý návrh robíme na mieru – žiadne šablóny.",
    link: { to: "/redizajn-webu/", label: "Redizajn starého webu", skOnly: true },
  },
  {
    title: "Rýchlosť",
    text: "Návrh do 24 hodín, web do 7 dní, e-shop do 14 dní.",
    link: { to: "/tvorba-eshopu/", label: "Tvorba e-shopu" },
  },
  {
    title: "Transparentné ceny",
    text: "Web od 300 €, e-shop od 1 000 €. Žiadna záloha – platíte až po spustení.",
    link: { to: "/cennik/", label: "Cenník tvorby webu" },
  },
  { title: "Komunikácia", text: "Vždy viete, kde sa projekt nachádza." },
  {
    title: "Skúsenosti",
    text: "Weby, katalógy produktov aj webové aplikácie. Ukážky nájdete v portfóliu.",
    link: { to: "/portfolio/", label: "Portfólio projektov" },
  },
];

// Proposal, seven working days, launch
const days = ["D1", "D2", "D3", "D4", "D5", "D6", "D7"];

export function WhySection() {
  const { t: tr, link: localLink, locale } = useI18n();
  return (
    <section className="pt-28 md:pt-36">
      <div className="mx-auto max-w-[1240px] px-4 sm:px-6">
        <div className="rounded-[28px] border border-line bg-white px-5 py-12 sm:px-10 sm:py-14 lg:p-16">
          <SectionHeading
            eyebrow={tr("Prečo práve SiteLeveled")}
            segments={tr([
              { text: "Sedem dní." },
              { text: "Od schváleného návrhu po spustený web.", className: "text-quiet" },
            ])}
          />

          <AnimateIn className="mt-12">
            <div aria-hidden>
            <div className="flex h-2 overflow-hidden rounded bg-line-soft">
              <span className="block w-[11.11%] bg-blue" />
              <span className="block w-[88.89%] bg-ink" />
            </div>
            <div className="mt-3 grid grid-cols-9 text-center font-mono text-[0.68rem] text-subtle sm:text-[0.75rem]">
              <span className="font-bold text-blue-ink">{tr("návrh")}</span>
              {days.map((day) => <span key={day}>{day}</span>)}
              <span className="font-bold text-ink">{"online"}</span>
            </div>
            </div>
          </AnimateIn>
          <p className="mt-4 text-[0.9rem] text-subtle">{tr("Termín beží od schválenia návrhu a dodania podkladov. E-shop je hotový do 14 dní.")}</p>

          <div className="mt-12 grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-5">
            {benefits.map((benefit, i) => (
              <AnimateIn key={benefit.title} delay={i * 0.06}>
                <h3 className="text-[1.2rem] font-extrabold text-ink">{tr(benefit.title)}</h3>
                <p className="mt-2.5 text-[0.98rem] leading-relaxed text-subtle">{tr(benefit.text)}</p>
                {/* Slovak-only pages have no English twin */}
                {benefit.link && (!benefit.link.skOnly || locale === "sk") && (
                  <Link to={localLink(benefit.link.to)} className="mt-2.5 inline-block text-[0.95rem] font-bold text-ink underline underline-offset-4 hover:text-blue-ink">
                    {tr(benefit.link.label)}{" →"}
                  </Link>
                )}
              </AnimateIn>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
