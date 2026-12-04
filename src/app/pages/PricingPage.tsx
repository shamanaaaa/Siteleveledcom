import { useI18n } from "../i18n/LocaleContext";
import { Link } from "react-router";
import { ArrowRight, Check } from "lucide-react";
import { AnimateIn } from "../components/AnimateIn";
import { AnimatedCounter } from "../components/fx/AnimatedCounter";
import { FaqAccordion } from "../components/fx/FaqAccordion";
import { PageHero } from "../components/fx/PageHero";
import { SectionHeading } from "../components/fx/SectionHeading";

const skFormat = (n: number) => n.toLocaleString("sk-SK");

const plans = [
  {
    name: "WEB",
    subtitle: "Jednoduchý web",
    audience: "Pre: Živnostníkov, freelancerov, malé firmy",
    price: 300,
    from: true,
    delivery: "Hotový do 7 dní",
    badge: "Najrýchlejší štart",
    link: null,
    features: [
      "Prezentačný web na mieru",
      "Do 5 podstránok",
      "Responzívny dizajn pre mobil aj počítač",
      "Základné SEO nastavenie",
      "Kontaktný formulár",
      "Platíte až po spustení, bez zálohy",
    ],
    cta: "Mám záujem",
  },
  {
    name: "E-SHOP",
    subtitle: "Internetový obchod",
    audience: "Pre: Firmy, ktoré chcú predávať online",
    price: 1000,
    from: true,
    delivery: "Hotový do 14 dní",
    badge: null,
    link: { to: "/tvorba-eshopu/", label: "Viac o tvorbe e-shopu" },
    features: [
      "E-shop na mieru",
      "Katalóg produktov a košík",
      "Správa produktov a objednávok",
      "Responzívny dizajn pre mobil aj počítač",
      "Platíte až po spustení, bez zálohy",
    ],
    cta: "Mám záujem",
  },
  {
    name: "SEO AUDIT",
    subtitle: "Kontrola webu",
    audience: "Pre: Weby, ktoré Google nevidí tak, ako by mal",
    price: 199,
    from: false,
    delivery: "Jednorazová cena",
    badge: null,
    features: [
      "Ručná kontrola indexovania, štruktúry a odkazov",
      "Titulky, nadpisy a texty podľa toho, čo ľudia hľadajú",
      "Písomná správa a zoznam opráv zoradený podľa dôležitosti",
    ],
    link: { to: "/seo-audit/", label: "Najprv si spustite automatickú kontrolu zadarmo" },
    cta: "Mám záujem",
  },
];

const faqs = [
  {
    q: "Ako dlho trvá vytvorenie webu?",
    a: "Jednoduchý web je hotový do 7 dní, e-shop do 14 dní od schválenia návrhu a dodania podkladov. Samotný návrh dostanete do 24 hodín.",
  },
  {
    q: "Aké sú platobné podmienky?",
    a: "Žiadnu zálohu neplatíte. Za web platíte až po jeho spustení.",
  },
  {
    q: "Je cena s DPH?",
    a: "DOMAN s.r.o. nie je platiteľom DPH, takže k cenám sa DPH nepripočítava.",
  },
  {
    q: "Kto pripraví texty?",
    a: "Texty pripravíme z vášho zadania a vy ich schválite. Fotky a logo dodáte vy.",
  },
  {
    q: "Koľko úprav je v cene?",
    a: "Úpravy do spustenia sú v cene, kým nemeníme dohodnutý rozsah.",
  },
  {
    q: "Môžem si obsah spravovať sám?",
    a: "Áno. Ak chcete texty, obrázky alebo produkty upravovať sami, pripravíme web so správou obsahu bez kódovania. Dohodneme sa na tom pri návrhu.",
  },
  {
    q: "Čo ak nie som spokojný s dizajnom?",
    a: "Dizajn vždy schvaľujete ešte pred programovaním, takže prekvapenia nehrozia. A keďže platíte až po spustení, neriskujete nič.",
  },
  {
    q: "Koľko stojí správa webu?",
    a: "Správa webu stojí od 30 € mesačne a zahŕňa aktualizácie, zálohy, monitoring a podporu. Je dobrovoľná: objednáte si ju, len ak o ňu máte záujem.",
  },
  {
    q: "Potrebujem aj hosting a doménu?",
    a: "Doménu si registrujete na svoje meno. S hostingom radi pomôžeme — odporúčame rýchle a spoľahlivé riešenia.",
  },
];

const priceFactors = [
  "Počet podstránok nad 5 a množstvo obsahu",
  "Funkcie navyše, napríklad online rezervácie alebo napojenie na iné systémy",
  "Pri e-shope aj počet produktov a variantov, spôsoby platby a dopravy",
];

const payments = [
  { what: "Návrh", when: "0 €. Dostanete ho zadarmo a k ničomu vás nezaväzuje." },
  { what: "Web alebo e-shop", when: "Platíte až po spustení. Žiadnu zálohu neplatíte." },
  { what: "Texty a úpravy", when: "Texty pripravíme z vášho zadania a vy ich schválite. Úpravy do spustenia sú v cene, kým nemeníme dohodnutý rozsah." },
  { what: "Správa webu", when: "Od 30 € mesačne, ak o ňu máte záujem. Zahŕňa aktualizácie, zálohy, monitoring a podporu." },
  { what: "DPH", when: "DOMAN s.r.o. nie je platiteľom DPH, takže k cenám sa DPH nepripočítava." },
];

function PlanCard({ plan }: { plan: (typeof plans)[number] }) {
  const { t: tr, link: localLink, locale: language } = useI18n();
  // The featured plan is the dark card; the others are white
  const dark = Boolean(plan.badge);
  return (
    <div
      className={`relative flex h-full flex-col rounded-[26px] p-7 sm:p-8 ${
        dark
          ? "bg-night text-white shadow-[0_44px_90px_-30px_rgba(17,1,40,0.55)]"
          : "border border-line bg-white shadow-[0_30px_60px_-34px_rgba(17,1,40,0.25)]"
      }`}
    >
      {plan.badge && (
        <span className="absolute -top-3 left-7 rounded-full bg-sun px-3 py-1 text-[0.7rem] font-extrabold uppercase tracking-[0.1em] text-ink">
          {tr(plan.badge)}
        </span>
      )}
      <p className={`font-mono text-[0.75rem] font-bold tracking-[0.12em] ${dark ? "text-mint" : "text-blue-ink"}`}>{tr(plan.name)}</p>
      <h2 className={`mt-2.5 text-[1.75rem] font-black tracking-[-0.015em] ${dark ? "text-white" : "text-ink"}`}>{tr(plan.subtitle)}</h2>
      <p className={`mt-2 text-[0.95rem] leading-relaxed ${dark ? "text-lilac" : "text-subtle"}`}>{tr(plan.audience)}</p>

      <div className="mt-7 flex items-baseline gap-2.5">
        {plan.from && <span className={`text-[1.1rem] font-bold ${dark ? "text-lilac" : "text-subtle"}`}>{tr("od ")}</span>}
        <span className={`text-[3.5rem] font-black leading-none tracking-[-0.03em] sm:text-[4rem] ${dark ? "text-mint" : "text-ink"}`}>
          {language === "en" && "€"}<AnimatedCounter end={plan.price} format={language === "en" ? (n) => n.toLocaleString("en-US") : skFormat} duration={1.1} />
          {language !== "en" && <>{"\u00A0"}{"€"}</>}
        </span>
      </div>
      <p className={`mt-2.5 font-mono text-[0.82rem] ${dark ? "text-lilac" : "text-subtle"}`}>{tr(plan.delivery)}</p>

      <ul className={`mt-7 flex flex-1 flex-col gap-3 border-t pt-6 ${dark ? "border-night-line" : "border-line-soft"}`}>
        {plan.features.map((f, j) => (
          <li key={j} className={`flex items-start gap-3 text-[0.98rem] ${dark ? "text-[#E6E1F2]" : "text-ink-2"}`}>
            <Check size={17} strokeWidth={3} className={`mt-0.5 shrink-0 ${dark ? "text-mint" : "text-blue-ink"}`} />
            {tr(f)}
          </li>
        ))}
      </ul>

      {plan.link && (
        <Link to={localLink(plan.link.to)} className="mt-6 text-[0.95rem] font-bold text-ink underline underline-offset-4 hover:text-blue-ink">
          {tr(plan.link.label)}{" →"}</Link>
      )}

      <Link
        to={localLink("/kontakt/")}
        className={`mt-7 flex h-[54px] items-center justify-center gap-2 rounded-2xl text-[1rem] font-extrabold transition-colors duration-200 ${
          dark ? "bg-mint text-ink hover:bg-white" : "bg-ink text-white hover:bg-[#26104D]"
        }`}
      >
        {tr(plan.cta)} <ArrowRight size={16} />
      </Link>
    </div>
  );
}

export function PricingPage() {
  const { t: tr, link: localLink, locale: language } = useI18n();
  const rowLabel = "font-mono text-[0.75rem] font-bold uppercase tracking-[0.1em] text-blue-ink";
  return (
    <>
      <PageHero
        overlap
        title={tr("Cenník tvorby webstránok a e-shopov")}
        segments={tr([
          { text: "Investícia," },
          { text: "nie náklad.", className: "text-quiet" },
        ])}
        sub={tr("Web od 300 € za 7 dní, e-shop od 1 000 € za 14 dní. Žiadna záloha – platíte až po spustení. Každý web je na mieru, presnú cenu dostanete spolu s návrhom.")}
      />

      {/* Pricing cards, overlapping the hero panel */}
      <section className="relative z-10 -mt-44 md:-mt-52">
        <div className="mx-auto max-w-[1240px] px-4 sm:px-6">
          <div className="grid grid-cols-1 items-stretch gap-5 md:grid-cols-3">
            {plans.map((plan, i) => (
              <AnimateIn key={plan.name} delay={i * 0.08} className="h-full">
                <PlanCard plan={plan} />
              </AnimateIn>
            ))}
          </div>

          {/* Add-on */}
          <AnimateIn delay={0.2} className="mt-5">
            <div className="flex flex-wrap items-center gap-x-8 gap-y-3 rounded-[22px] border border-line bg-white px-6 py-6 sm:px-8">
              <span className={rowLabel}>{tr("Správa webu")}</span>
              <h2 className="text-[1.25rem] font-extrabold text-ink">{tr("Mesačná správa webu")}</h2>
              <p className="text-[1rem] text-subtle">{tr("Aktualizácie, zálohy, monitoring, podpora")}</p>
              <p className="ml-auto text-ink">
                <span className="text-[0.95rem] text-subtle">{tr("od")}</span>{" "}
                <span className="text-[1.8rem] font-black tracking-[-0.02em]">
                  {language === "en" && "€"}<AnimatedCounter end={30} duration={0.9} />
                </span>{" "}
                <span className="text-[0.95rem] text-subtle">{tr("€/mesiac")}</span>
              </p>
            </div>
          </AnimateIn>
        </div>
      </section>

      {/* What the price depends on */}
      <section className="pt-28 md:pt-36">
        <div className="mx-auto max-w-[1240px] px-6">
          <SectionHeading
            eyebrow={tr("Cena")}
            segments={tr([{ text: "Koľko stojí" }, { text: "webstránka?", className: "text-quiet" }])}
          />
          <AnimateIn>
            <p className="mt-7 max-w-3xl text-[1.1rem] leading-relaxed text-body">{tr("Za 300 € dostanete web do 5 podstránok s kontaktným formulárom, zobrazením na mobile aj počítači a základným SEO nastavením. E-shop začína na 1 000 €. „Od“ znamená najnižšiu cenu: väčší rozsah naceníme v návrhu, ktorý dostanete zadarmo do 24 hodín. Web je hotový do 7 dní a e-shop do 14 dní od schválenia návrhu a dodania podkladov.")}</p>
          </AnimateIn>

          <div className="mt-16 grid grid-cols-1 gap-8 lg:grid-cols-[3fr_9fr] lg:gap-10">
            <AnimateIn>
              <p className="font-mono text-[0.8rem] font-bold text-body">{"01"}</p>
              <h3 className="mt-2.5 text-[1.6rem] font-black tracking-[-0.015em] text-ink">{tr("Čo ovplyvňuje cenu")}</h3>
            </AnimateIn>
            <ul className="flex flex-col gap-2.5">
              {priceFactors.map((factor, i) => (
                <li key={factor}>
                  <AnimateIn delay={i * 0.05} className="flex items-baseline gap-5 rounded-2xl border border-line bg-white px-5 py-5 sm:px-6">
                    <span className={rowLabel}>{"0"}{i + 1}</span>
                    <span className="text-[1.1rem] font-extrabold leading-snug text-ink">{tr(factor)}</span>
                  </AnimateIn>
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-14 grid grid-cols-1 gap-8 lg:grid-cols-[3fr_9fr] lg:gap-10">
            <AnimateIn>
              <p className="font-mono text-[0.8rem] font-bold text-body">{"02"}</p>
              <h3 className="mt-2.5 text-[1.6rem] font-black tracking-[-0.015em] text-ink">{tr("Čo a kedy platíte")}</h3>
            </AnimateIn>
            <dl className="flex flex-col gap-2.5">
              {payments.map((payment, i) => (
                <AnimateIn key={payment.what} delay={i * 0.05} className="grid grid-cols-1 gap-x-6 gap-y-1.5 rounded-2xl border border-line bg-white px-5 py-5 sm:grid-cols-[11rem_minmax(0,1fr)] sm:px-6">
                  <dt className={`${rowLabel} pt-1`}>{tr(payment.what)}</dt>
                  <dd className="text-[1.05rem] leading-relaxed text-ink-2">{tr(payment.when)}</dd>
                </AnimateIn>
              ))}
            </dl>
          </div>

          {/* The article and the SEO and maintenance pages are Slovak only */}
          {language === "sk" && (
            <div className="mt-12 max-w-3xl space-y-4 text-[1.05rem] leading-relaxed text-body">
              <p>
                Podrobne o tom, čo je v cene, čo ju zvyšuje a s čím počítať každý rok, píšeme v článku{" "}
                <Link to="/blog/kolko-stoji-webstranka/" className="font-bold text-ink underline underline-offset-4 hover:text-blue-ink">Koľko stojí webstránka a od čoho závisí cena</Link>.
              </p>
              <p>
                SEO optimalizácia hotového webu stojí od 390 € a firemný profil na Googli 99 €. Viac na stránke{" "}
                <Link to="/seo-optimalizacia-webu/" className="font-bold text-ink underline underline-offset-4 hover:text-blue-ink">SEO optimalizácia webu</Link>.
                {" "}Čo zahŕňa mesačná správa a koľko stojí správa e-shopu, nájdete na stránke{" "}
                <Link to="/sprava-webu/" className="font-bold text-ink underline underline-offset-4 hover:text-blue-ink">Správa webu</Link>.
              </p>
            </div>
          )}
        </div>
      </section>

      {/* Not sure block */}
      <section className="pt-24 md:pt-28">
        <div className="mx-auto max-w-[1240px] px-4 sm:px-6">
          <AnimateIn>
            <div className="flex flex-col items-start justify-between gap-8 rounded-[28px] bg-night px-6 py-10 text-white sm:px-12 sm:py-12 lg:flex-row lg:items-center">
              <div>
                <p className="text-[clamp(1.6rem,1.1rem+1.4vw,2.4rem)] font-black leading-[1.15] tracking-[-0.02em]">{tr("Nie ste si istí, čo potrebujete?")}</p>
                <p className="mt-3 text-[1.05rem] text-lilac">{tr("Zavolajte na")}{" "}
                  <a href={localLink("tel:+421910803993")} className="font-bold text-white underline underline-offset-4 hover:text-mint">{tr("+421 910 803 993")}</a>{" "}{tr("alebo si nechajte pripraviť návrh zadarmo.")}</p>
              </div>
              <Link
                to={localLink("/#formular")}
                className="inline-flex h-[58px] shrink-0 items-center gap-2.5 rounded-2xl bg-mint px-7 text-[1.05rem] font-extrabold text-ink transition-colors hover:bg-white"
              >
                {tr("Chcem návrh zadarmo")} <ArrowRight size={18} />
              </Link>
            </div>
          </AnimateIn>
        </div>
      </section>

      {/* FAQ */}
      <section className="pb-24 pt-28 md:pb-32 md:pt-36">
        <div className="mx-auto grid max-w-[1240px] grid-cols-1 items-start gap-12 px-6 lg:grid-cols-[4fr_8fr] lg:gap-14">
          <SectionHeading
            eyebrow={tr("FAQ")}
            segments={tr([{ text: "Časté" }, { text: "otázky.", className: "text-quiet" }])}
          />
          <AnimateIn>
            <FaqAccordion items={tr(faqs)} />
          </AnimateIn>
        </div>
      </section>
    </>
  );
}
