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
 * Slovak only: the page answers "správa webu", "správa webu cena", "správa webu wordpress" and
 * "údržba webu". What it states comes from the owner (2026-12-04): 30 € a month for backups,
 * updates, uptime monitoring and small edits of up to 30 minutes a month, a reply within 2 working
 * days; online stores from 60 € a month; hosting, domain and SSL not included; WordPress and
 * websites by other companies too; no commitment, cancelled by the month, and the client gets the
 * website's files when they cancel. No hourly rate is published: bigger edits are quoted first.
 */

// Edits come first: changes to the site are what owners struggle with most (SiteGround survey, 2026)
const included = [
  {
    title: "Drobné úpravy do 30 minút mesačne",
    text: "Zmena textu, ceny, otváracích hodín alebo fotky. Stačí napísať, čo treba zmeniť.",
  },
  {
    title: "Zálohy",
    text: "Web pravidelne zálohujeme, aby sa dal po chybe alebo útoku obnoviť.",
  },
  {
    title: "Aktualizácie",
    text: "Pri WordPresse jadro, pluginy a šablónu, pri webe na mieru knižnice, z ktorých je postavený. Zastarané verzie sú častá cesta, ktorou sa na web dostanú útočníci.",
  },
  {
    title: "Sledovanie dostupnosti",
    text: "Web sledujeme automaticky. Keď prestane fungovať, dostaneme upozornenie a riešime to.",
  },
  {
    title: "Odpoveď do 2 pracovných dní",
    text: "Na každú správu odpovieme najneskôr do 2 pracovných dní.",
  },
  {
    title: "Priamo s vývojárom",
    text: "Píšete alebo voláte priamo Máriovi, ktorý sa o váš web stará. Žiadna linka podpory.",
  },
];

const prices = [
  { what: "Správa webu", price: "30 € / mesiac", text: "Drobné úpravy do 30 minút mesačne, zálohy, aktualizácie a sledovanie dostupnosti." },
  { what: "Správa e-shopu", price: "od 60 € / mesiac", text: "E-shop má viac častí, ktoré musia fungovať: košík, objednávky, platby a dopravu. Presnú cenu dostanete v ponuke." },
  { what: "Väčšie úpravy", price: "podľa ponuky", text: "Úpravy nad 30 minút mesačne vám vopred naceníme a urobíme ich až po vašom súhlase." },
  { what: "Hosting a doména", price: "nie sú v cene", text: "Hosting, doménu a SSL certifikát platíte priamo poskytovateľovi. S výberom radi poradíme." },
];

const steps = [
  {
    when: "Menej ako minúta",
    title: "Pošlete adresu webu",
    text: "Vo formulári vyplníte meno, e-mail, názov firmy a adresu webu.",
  },
  {
    when: "Zadarmo",
    title: "Pozrieme sa na web",
    text: "Pri webe od inej firmy najprv skontrolujeme, v akom je stave, a pošleme vám ponuku.",
  },
  {
    when: "Po dohode",
    title: "Nastavíme zálohy a sledovanie",
    text: "Potrebujeme prístup k webu a hostingu. Potom sa o web staráme my.",
  },
  {
    when: "Každý mesiac",
    title: "Vy píšete, my meníme",
    text: "Pošlete nám, čo treba zmeniť, a o zvyšok sa staráme sami. Platíte mesačne a bez viazanosti.",
  },
];

const faqs = [
  {
    q: "Koľko stojí správa webu?",
    a: "Správa webu stojí 30 € mesačne, správa e-shopu od 60 € mesačne. DOMAN s.r.o. nie je platiteľom DPH, takže k cenám sa DPH nepripočítava.",
  },
  {
    q: "Je v cene hosting a doména?",
    a: "Nie. Hosting, doménu a SSL certifikát platíte priamo poskytovateľovi. Doména je registrovaná na vás. S výberom hostingu radi poradíme.",
  },
  {
    q: "Koľko úprav je v cene?",
    a: "Drobné úpravy do 30 minút mesačne, napríklad zmena textu, ceny, otváracích hodín alebo fotky. Väčšie úpravy vám vopred naceníme.",
  },
  {
    q: "Ako rýchlo odpovedáte?",
    a: "Na každú správu odpovieme najneskôr do 2 pracovných dní.",
  },
  {
    q: "Spravujete aj WordPress?",
    a: "Áno. Pri WordPresse aktualizujeme jadro, pluginy a šablónu a web pravidelne zálohujeme.",
  },
  {
    q: "Prevezmete web od inej firmy?",
    a: "Áno. Najprv sa na web pozrieme a skontrolujeme, v akom je stave. Potom vám pošleme ponuku na správu.",
  },
  {
    q: "Som viazaný zmluvou?",
    a: "Nie. Správa je bez viazanosti a môžete ju zrušiť k ľubovoľnému mesiacu.",
  },
  {
    q: "Čo bude s webom, keď správu zrušíte?",
    a: "Web zostáva váš. Ak správu zrušíte, dostanete súbory webu, aby sa oň mohol starať niekto iný.",
  },
];

// Underlined, because a link inside a sentence must not rely on colour alone (tests/browser.mjs)
const textLink = "text-blue-ink underline underline-offset-2 hover:text-ink";

export function MaintenancePage() {
  return (
    <>
      <PageHero
        title="Správa webu"
        segments={[
          // Non-breaking spaces keep each line whole, so it can't change lines when the web font arrives
          { text: "Vy napíšete.", br: true },
          { text: "My to zmeníme.", className: "text-quiet" },
        ]}
        sub="Nový text, cena alebo fotka na webe bez toho, aby ste sa doň museli prihlasovať. Drobné úpravy do 30 minút mesačne, zálohy, aktualizácie a sledovanie dostupnosti za 30 € mesačne. Aj pre WordPress a weby od iných firiem."
      >
        <MagneticButton href="#formular" size="lg">Chcem ponuku na správu</MagneticButton>
      </PageHero>

      {/* What is included */}
      <section className="bg-page py-24">
        <div className="mx-auto max-w-7xl px-6">
          <SectionHeading
            eyebrow="Čo je v cene"
            segments={[{ text: "Čo zahŕňa" }, { text: "správa webu.", className: "text-quiet" }]}
            className="mb-12"
          />
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {included.map((item, i) => (
              <AnimateIn key={item.title} delay={i * 0.06} className="h-full">
                <GlowCard className="h-full p-6 md:p-8">
                  <h3 className="mb-2 font-heading text-[1.1rem] font-bold text-ink">{item.title}</h3>
                  <p className="text-[0.9rem] leading-relaxed text-subtle">{item.text}</p>
                </GlowCard>
              </AnimateIn>
            ))}
          </div>
        </div>
      </section>

      {/* Price */}
      <section className="py-24">
        <div className="mx-auto max-w-4xl px-6">
          <SectionHeading
            eyebrow="Cena"
            segments={[{ text: "Koľko stojí" }, { text: "správa webu?", className: "text-quiet" }]}
            className="mb-10"
          />
          <dl className="flex flex-col gap-2.5">
            {prices.map((row, i) => (
              <AnimateIn key={row.what} delay={i * 0.05} className="grid grid-cols-1 gap-x-6 gap-y-1.5 rounded-2xl border border-line bg-white px-5 py-5 sm:grid-cols-[10rem_9rem_minmax(0,1fr)] sm:px-6">
                <dt className="font-mono text-[0.75rem] font-bold uppercase tracking-[0.1em] text-blue-ink sm:pt-1.5">{row.what}</dt>
                <dd className="text-[1.1rem] font-black text-ink">{row.price}</dd>
                <dd className="text-[1rem] leading-relaxed text-ink-2">{row.text}</dd>
              </AnimateIn>
            ))}
          </dl>
          <AnimateIn>
            <p className="mt-8 text-[1rem] leading-relaxed text-body">
              Bez viazanosti, správu zrušíte k ľubovoľnému mesiacu. DOMAN s.r.o. nie je platiteľom DPH, takže k cenám sa DPH nepripočítava. Ostatné ceny nájdete v{" "}
              <Link to="/cennik/" className={textLink}>cenníku tvorby webu</Link>.
            </p>
          </AnimateIn>
        </div>
      </section>

      {/* WordPress and websites by other companies */}
      <section className="bg-page py-24">
        <div className="mx-auto max-w-3xl px-6">
          <SectionHeading
            eyebrow="Aj cudzie weby"
            segments={[{ text: "WordPress a weby" }, { text: "od iných firiem.", className: "text-quiet" }]}
            className="mb-8"
          />
          <AnimateIn>
            <div className="space-y-5 text-[1rem] leading-relaxed text-body">
              <p>
                Nemusíme byť tí, kto váš web robil. Spravujeme aj weby na WordPresse a weby od iných firiem. Najprv sa na web pozrieme, skontrolujeme, v akom je stave, a pošleme vám ponuku.
              </p>
              <p>
                Ak správu niekedy zrušíte, dostanete súbory webu. Web zostáva váš a môže sa oň starať ktokoľvek iný.
              </p>
              <p>
                Chcete vedieť, ako je na tom váš web dnes? Skontrolujte si ho zadarmo naším nástrojom{" "}
                <Link to="/seo-audit/" className={textLink}>SEO audit</Link>: o pár minút uvidíte skóre SEO, rýchlosti a prístupnosti.
              </p>
            </div>
          </AnimateIn>
        </div>
      </section>

      {/* When you don't need it */}
      <section className="py-24">
        <div className="mx-auto max-w-3xl px-6">
          <SectionHeading
            eyebrow="Úprimne"
            segments={[{ text: "Kedy správu" }, { text: "nepotrebujete.", className: "text-quiet" }]}
            className="mb-8"
          />
          <AnimateIn>
            <p className="text-[1rem] leading-relaxed text-body">
              Ak web meníte len zriedka a hosting ho zálohuje, správu si objednávať nemusíte. Keď budete niečo potrebovať, ozvite sa a úpravu vám vopred naceníme. Ak sa na webe niečo pokazilo, stačí jednorazová{" "}
              <Link to="/oprava-wordpress-webu/" className={textLink}>oprava WordPress webu</Link>.
            </p>
          </AnimateIn>
        </div>
      </section>

      {/* Steps */}
      <section className="bg-page py-24">
        <div className="mx-auto max-w-7xl px-6">
          <SectionHeading
            eyebrow="Postup"
            segments={[{ text: "Ako začať" }, { text: "so správou webu.", className: "text-quiet" }]}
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

      {/* FAQ */}
      <section className="py-24">
        <div className="mx-auto max-w-3xl px-6">
          <SectionHeading
            eyebrow="FAQ"
            segments={[{ text: "Časté otázky" }, { text: "o správe webu.", className: "text-quiet" }]}
            className="mb-12"
          />
          <AnimateIn>
            <FaqAccordion items={faqs} />
          </AnimateIn>
          <p className="mt-10 text-center text-[0.95rem]">
            <Link to="/seo-optimalizacia-webu/" className="inline-flex items-center gap-2 text-blue-ink transition-colors hover:text-ink">
              Google vás nevie nájsť? SEO optimalizácia webu <ArrowRight size={16} />
            </Link>
          </p>
        </div>
      </section>

      <LeadFormSection
        interest="Správa webu"
        form="sprava"
        intro={{
          eyebrow: "Ponuka zadarmo",
          title: "Chcete, aby sme sa o web starali?",
          text: "Pošlite adresu webu. Pozrieme sa naň a ozveme sa s ponukou na správu.",
          promises: ["Ozveme sa do 24 hodín v pracovný deň", "Bez viazanosti, zrušíte k mesiacu", "Pri zrušení dostanete súbory webu"],
          submit: "Odoslať a získať ponuku",
        }}
      />
    </>
  );
}
