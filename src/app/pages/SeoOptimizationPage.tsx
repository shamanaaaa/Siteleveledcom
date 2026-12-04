import { Link } from "react-router";
import { ArrowRight } from "lucide-react";
import { AnimateIn } from "../components/AnimateIn";
import { FaqAccordion } from "../components/fx/FaqAccordion";
import { GlowCard } from "../components/fx/GlowCard";
import { MagneticButton } from "../components/fx/MagneticButton";
import { PageHero } from "../components/fx/PageHero";
import { SectionHeading } from "../components/fx/SectionHeading";
import { LeadFormSection } from "../components/sections/LeadFormSection";

/*
 * Slovak only: the page answers "seo optimalizácia webu", "seo optimalizácia cena" and "čo je seo".
 * What it states comes from the owner (2026-12-04): a one-off SEO optimisation from 390 € for a
 * website of up to 10 pages, the 199 € audit included and deducted if bought before; a Google
 * Business Profile set up or tidied for 99 €; no deposit, paid when the work is done; websites by
 * other companies on any system. No monthly SEO, no ads, no search positions promised.
 */

const work = [
  {
    title: "Ručná kontrola webu",
    text: "Prejdeme indexovanie, štruktúru, odkazy a rýchlosť webu. Je to rovnaká ručná kontrola ako v SEO audite za 199 €.",
  },
  {
    title: "Kľúčové slová",
    text: "Zistíme, akými slovami ľudia hľadajú to, čo ponúkate, a priradíme ich ku konkrétnym stránkam vášho webu.",
  },
  {
    title: "Titulky, popisy, nadpisy a texty",
    text: "Upravíme ich na hlavných stránkach tak, aby zodpovedali tomu, čo ľudia hľadajú, a stále sa dobre čítali.",
  },
  {
    title: "Technické SEO",
    text: "Mapa stránok, Google Search Console, štruktúrované dáta, odkazy medzi stránkami, zobrazenie na mobile a rýchlosť načítania.",
  },
];

const prices = [
  { what: "Bezplatná kontrola", price: "0 €", text: "Automatické skóre SEO, rýchlosti a prístupnosti pre až 15 podstránok. Spustíte si ju sami." },
  { what: "SEO audit", price: "199 €", text: "Ručná kontrola webu, písomná správa a zoznam opráv zoradený podľa dôležitosti. Opravy robíte vy alebo váš správca." },
  { what: "SEO optimalizácia", price: "od 390 €", text: "SEO audit a k tomu opravy zapracované priamo na webe, do 10 podstránok. Ak ste si audit už kúpili, 199 € odpočítame." },
  { what: "Firemný profil", price: "99 €", text: "Založenie alebo úprava Firemného profilu na Googli, aby vás ľudia našli aj v mapách." },
];

const steps = [
  {
    when: "Menej ako minúta",
    title: "Pošlete adresu webu",
    text: "Vo formulári vyplníte meno, e-mail, názov firmy a adresu webu. Technické znalosti nepotrebujete.",
  },
  {
    when: "Zadarmo",
    title: "Dostanete ponuku",
    text: "Pozrieme sa na web a pošleme vám, čo upravíme a koľko to bude stáť. Bez záväzkov.",
  },
  {
    when: "Po schválení",
    title: "Zapracujeme úpravy",
    text: "Pracujeme priamo na vašom webe, potrebujeme len prístup do jeho správy. Na konci dostanete zoznam všetkých zmien.",
  },
  {
    when: "Po dokončení",
    title: "Až potom platíte",
    text: "Žiadnu zálohu neplatíte. Za SEO optimalizáciu platíte až po dokončení.",
  },
];

const faqs = [
  {
    q: "Koľko stojí SEO optimalizácia webu?",
    a: "Od 390 € za web do 10 podstránok. Cena zahŕňa ručný SEO audit aj zapracovanie opráv. Ak ste si audit za 199 € už kúpili, jeho cenu odpočítame. Väčší web naceníme v ponuke.",
  },
  {
    q: "Robíte SEO aj pre web, ktorý ste nerobili vy?",
    a: "Áno. Pracujeme s webmi na WordPresse, Shoptete, Wixe aj s webmi na mieru. Potrebujeme prístup do správy webu. Čo na vašom systéme upravíme, uvidíte v ponuke.",
  },
  {
    q: "Robíte SEO aj pre e-shop?",
    a: "Áno. Ktoré kategórie a produkty upravíme a koľko to bude stáť, uvidíte v ponuke.",
  },
  {
    q: "Kedy uvidím výsledky?",
    a: "Google musí upravené stránky najprv znova prejsť, čo trvá dni až týždne. Zmena v pozíciách sa zvyčajne ukáže v priebehu týždňov až mesiacov a závisí aj od toho, ako silná je vaša konkurencia.",
  },
  {
    q: "Garantujete prvé miesto v Googli?",
    a: "Nie. O poradí výsledkov rozhoduje Google a prvé miesto vám poctivo nemôže sľúbiť nikto. Sľúbiť vieme prácu, ktorú urobíme, a zoznam každej zmeny.",
  },
  {
    q: "Platí sa SEO mesačne?",
    a: "Nie. SEO optimalizácia je jednorazová práca za jednorazovú cenu. Zálohu neplatíte, platíte až po dokončení.",
  },
  {
    q: "Robíte aj reklamu v Googli?",
    a: "Nie, platenú reklamu nespravujeme. SEO sa týka bežných výsledkov vyhľadávania, za návštevy z nich neplatíte.",
  },
  {
    q: "Je cena s DPH?",
    a: "DOMAN s.r.o. nie je platiteľom DPH, takže k cenám sa DPH nepripočítava.",
  },
];

// Underlined, because a link inside a sentence must not rely on colour alone (tests/browser.mjs)
const textLink = "text-blue-ink underline underline-offset-2 hover:text-ink";

export function SeoOptimizationPage() {
  return (
    <>
      <PageHero
        title="SEO optimalizácia webu"
        segments={[
          // Non-breaking spaces keep each line whole, so it can't change lines when the web font arrives
          { text: "Aby vás", br: true },
          { text: "našli na Googli.", className: "text-quiet" },
        ]}
        sub="Upravíme váš web tak, aby mu Google rozumel a ukázal ho ľuďom, ktorí hľadajú to, čo ponúkate. Jednorazovo od 390 €, bez mesačných poplatkov a bez zálohy."
      >
        <MagneticButton href="#formular" size="lg">Chcem ponuku</MagneticButton>
        <MagneticButton to="/seo-audit/" variant="ghost" size="lg">Skontrolovať web zadarmo</MagneticButton>
      </PageHero>

      {/* What SEO is: people search "seo optimalizácia čo to je" */}
      <section className="pb-24 pt-4">
        <div className="mx-auto max-w-3xl px-6">
          <SectionHeading
            eyebrow="Čo je SEO"
            segments={[{ text: "Čo je SEO" }, { text: "optimalizácia.", className: "text-quiet" }]}
            className="mb-8"
          />
          <AnimateIn>
            <div className="space-y-5 text-[1rem] leading-relaxed text-body">
              <p>
                SEO, teda optimalizácia pre vyhľadávače, sú úpravy webu, vďaka ktorým Google pochopí, čo ponúkate, pre koho a kde. Potom vás vie ukázať ľuďom, ktorí to hľadajú.
              </p>
              <p>
                Nie je to reklama: za návštevy z bežných výsledkov vyhľadávania neplatíte. Prejaví sa postupne, zvyčajne v priebehu týždňov až mesiacov.
              </p>
              <p>
                Základné SEO nastavenie je súčasťou každého webu, ktorý robíme. Táto stránka je pre vás, ak už web máte a Google ho neukazuje tak, ako by ste chceli.
              </p>
            </div>
          </AnimateIn>
        </div>
      </section>

      {/* What the optimisation covers */}
      <section className="bg-page py-24">
        <div className="mx-auto max-w-7xl px-6">
          <SectionHeading
            eyebrow="Čo urobíme"
            segments={[{ text: "Čo zahŕňa" }, { text: "SEO optimalizácia.", className: "text-quiet" }]}
            className="mb-12"
          />
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {work.map((item, i) => (
              <AnimateIn key={item.title} delay={i * 0.08} className="h-full">
                <GlowCard className="h-full p-6 md:p-8">
                  <h3 className="mb-2 font-heading text-[1.1rem] font-bold text-ink">{item.title}</h3>
                  <p className="text-[0.9rem] leading-relaxed text-subtle">{item.text}</p>
                </GlowCard>
              </AnimateIn>
            ))}
          </div>
          <p className="mt-10 max-w-3xl text-[1rem] leading-relaxed text-body">
            Úpravy zapracujeme priamo na vašom webe a na konci dostanete zoznam všetkého, čo sme zmenili.
          </p>
        </div>
      </section>

      {/* Google Business Profile: "google profil firmy", "google moja firma" */}
      <section className="py-24">
        <div className="mx-auto max-w-3xl px-6">
          <SectionHeading
            eyebrow="Lokálne SEO"
            segments={[{ text: "Firemný profil" }, { text: "na Googli.", className: "text-quiet" }]}
            className="mb-8"
          />
          <AnimateIn>
            <div className="space-y-5 text-[1rem] leading-relaxed text-body">
              <p>
                Keď niekto hľadá firmu ako vy vo svojom meste, Google často ukáže mapu a pod ňou niekoľko firiem. Údaje do nej berie z Firemného profilu na Googli, ktorý ste možno poznali pod názvom Google Moja firma.
              </p>
              <p>
                Za 99 € vám profil založíme alebo upravíme: kategórie, služby, otváracie hodiny, popis, fotky a rovnaké kontaktné údaje ako na webe. Overenie firmy robí Google priamo s vami.
              </p>
            </div>
          </AnimateIn>
        </div>
      </section>

      {/* Price */}
      <section className="bg-page py-24">
        <div className="mx-auto max-w-4xl px-6">
          <SectionHeading
            eyebrow="Cena"
            segments={[{ text: "Koľko stojí" }, { text: "SEO optimalizácia?", className: "text-quiet" }]}
            className="mb-10"
          />
          <dl className="flex flex-col gap-2.5">
            {prices.map((row, i) => (
              <AnimateIn key={row.what} delay={i * 0.05} className="grid grid-cols-1 gap-x-6 gap-y-1.5 rounded-2xl border border-line bg-white px-5 py-5 sm:grid-cols-[11rem_6rem_minmax(0,1fr)] sm:px-6">
                <dt className="font-mono text-[0.75rem] font-bold uppercase tracking-[0.1em] text-blue-ink sm:pt-1.5">{row.what}</dt>
                <dd className="text-[1.25rem] font-black text-ink">{row.price}</dd>
                <dd className="text-[1rem] leading-relaxed text-ink-2">{row.text}</dd>
              </AnimateIn>
            ))}
          </dl>
          <AnimateIn>
            <p className="mt-8 text-[1rem] leading-relaxed text-body">
              Väčší web naceníme v ponuke, vopred a bez prekvapení. Zálohu neplatíte, platíte až po dokončení. DOMAN s.r.o. nie je platiteľom DPH, takže k cenám sa DPH nepripočítava. Ostatné ceny nájdete v{" "}
              <Link to="/cennik/" className={textLink}>cenníku tvorby webu</Link>.
            </p>
          </AnimateIn>
        </div>
      </section>

      {/* Steps */}
      <section className="py-24">
        <div className="mx-auto max-w-7xl px-6">
          <SectionHeading
            eyebrow="Postup"
            segments={[{ text: "Ako prebieha" }, { text: "SEO optimalizácia.", className: "text-quiet" }]}
            className="mb-12"
          />
          <ol className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map((step, i) => (
              <li key={step.title}>
                <AnimateIn delay={i * 0.08} className="h-full">
                  <GlowCard className="h-full p-6">
                    <p className="mb-3 text-[0.8rem] font-semibold text-teal">{step.when}</p>
                    <h3 className="mb-2 font-heading text-[1.05rem] font-bold text-ink">{step.title}</h3>
                    <p className="text-[0.875rem] leading-relaxed text-subtle">{step.text}</p>
                  </GlowCard>
                </AnimateIn>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Honest limits, and the two other ways in */}
      <section className="bg-page py-24">
        <div className="mx-auto max-w-3xl px-6">
          <SectionHeading
            eyebrow="Bez sľubov"
            segments={[{ text: "Čo vám" }, { text: "nesľúbime.", className: "text-quiet" }]}
            className="mb-8"
          />
          <AnimateIn>
            <div className="space-y-5 text-[1rem] leading-relaxed text-body">
              <p>
                Prvé miesto v Googli. O poradí výsledkov rozhoduje Google a poctivo ho nemôže sľúbiť nikto. Sľúbiť vieme prácu, ktorú urobíme, a zoznam každej zmeny.
              </p>
              <p>
                Neviete, v akom stave je váš web? Najprv si ho skontrolujte naším nástrojom{" "}
                <Link to="/seo-audit/" className={textLink}>SEO audit zadarmo</Link>. Ak je web starý a opravy by sa neoplatili, zvážte{" "}
                <Link to="/redizajn-webu/" className={textLink}>redizajn webu</Link>: nový web má SEO nastavené od začiatku.
              </p>
            </div>
          </AnimateIn>
        </div>
      </section>

      {/* FAQ */}
      <section className="py-24">
        <div className="mx-auto max-w-3xl px-6">
          <SectionHeading
            eyebrow="FAQ"
            segments={[{ text: "Časté otázky" }, { text: "o SEO optimalizácii.", className: "text-quiet" }]}
            className="mb-12"
          />
          <AnimateIn>
            <FaqAccordion items={faqs} />
          </AnimateIn>
          <p className="mt-10 text-center text-[0.95rem]">
            <Link to="/sprava-webu/" className="inline-flex items-center gap-2 text-blue-ink transition-colors hover:text-ink">
              Chcete, aby sme sa o web starali aj potom? Správa webu <ArrowRight size={16} />
            </Link>
          </p>
        </div>
      </section>

      <LeadFormSection
        interest="SEO optimalizácia webu"
        form="seo"
        intro={{
          eyebrow: "Ponuka zadarmo",
          title: "Chcete ponuku na SEO?",
          text: "Pošlite adresu webu. Pozrieme sa naň a pošleme vám, čo by sme upravili a koľko to bude stáť.",
          promises: ["Ozveme sa do 24 hodín v pracovný deň", "Žiadny spam, žiadne záväzky", "Platíte až po dokončení"],
          submit: "Odoslať a získať ponuku",
        }}
      />
    </>
  );
}
