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
 * Slovak only: the page answers "oprava wordpress webu", "oprava webu wordpress" and "wordpress pomoc"
 * (Google autocomplete, 2026-12-15). Prices come from the owner (2026-12-15): a repair from 50 €,
 * cleaning a hacked website from 199 €, paid after the repair. The first look is free and the price
 * is agreed before any work.
 */

const problems = [
  {
    title: "Web hlási chybu alebo je prázdny",
    text: "Po aktualizácii si plugin, šablóna a WordPress niekedy prestanú rozumieť a web sa nezobrazí. Nájdeme, čo to spôsobilo.",
  },
  {
    title: "Vzhľad sa rozsypal",
    text: "Zmizlo menu, texty sa na mobile prekrývajú alebo stránka vyzerá inak ako predtým.",
  },
  {
    title: "Formulár neposiela správy",
    text: "Zákazník formulár odošle, ale e-mail k vám nepríde. Často je to nastavením pošty na webe alebo na hostingu.",
  },
  {
    title: "Neviete sa prihlásiť",
    text: "Stratené heslo, starý e-mail alebo účet bývalého správcu. Ak máte prístup k hostingu, prihlásenie sa zvyčajne dá obnoviť.",
  },
  {
    title: "Web je pomalý",
    text: "Môžu za to veľké obrázky, priveľa pluginov alebo hosting. Zistíme, čo web brzdí a čo sa oplatí zmeniť.",
  },
  {
    title: "Web roky nikto neaktualizoval",
    text: "Zastarané verzie sú častá cesta, ktorou sa na web dostanú útočníci. Web najprv zálohujeme, potom aktualizujeme a skontrolujeme.",
  },
];

const prices = [
  { what: "Prvá kontrola", price: "zadarmo", text: "Pozrieme sa na web a povieme vám, čo sme zistili." },
  { what: "Oprava", price: "od 50 €", text: "Presnú cenu vám povieme vopred. Do opravy sa pustíme až po vašom súhlase." },
  { what: "Napadnutý web", price: "od 199 €", text: "Vyčistenie webu po útoku. Presná cena závisí od rozsahu škôd a povieme vám ju vopred." },
  { what: "Nový web", price: "od 300 €", text: "Keď sa oprava neoplatí. Žiadnu zálohu neplatíte, platíte až po spustení." },
];

const steps = [
  {
    when: "Pár minút",
    title: "Napíšete, čo nefunguje",
    text: "Do formulára dáte adresu webu a pár slovami opíšete problém. Heslá doň nepíšte.",
  },
  {
    when: "Zadarmo",
    title: "Pozrieme sa na web",
    text: "Ozveme sa do 24 hodín v pracovný deň. Ak treba vidieť dovnútra webu, vypýtame si prístup.",
  },
  {
    when: "Pred opravou",
    title: "Dohodneme cenu",
    text: "Dostanete cenu a termín opravy. Bez vášho súhlasu na webe nič nemeníme.",
  },
  {
    when: "Po súhlase",
    title: "Opravíme, potom platíte",
    text: "Web najprv zálohujeme, potom opravíme. Povieme vám, čo sme zmenili, a platíte až po oprave.",
  },
];

const faqs = [
  {
    q: "Koľko stojí oprava WordPress webu?",
    a: "Oprava stojí od 50 €, vyčistenie napadnutého webu od 199 €. Na web sa najprv zadarmo pozrieme a presnú cenu vám povieme vopred. DOMAN s.r.o. nie je platiteľom DPH, takže k cene sa DPH nepripočítava.",
  },
  {
    q: "Kedy sa platí?",
    a: "Až po oprave. Zálohu neplatíte.",
  },
  {
    q: "Ako dlho oprava trvá?",
    a: "Závisí od chyby. Termín vám povieme spolu s cenou, ešte pred začiatkom opravy.",
  },
  {
    q: "Opravíte aj web, ktorý robil niekto iný?",
    a: "Áno. Nemusíme byť tí, kto váš web robil. Najprv sa pozrieme, v akom je stave, a potom vám pošleme ponuku.",
  },
  {
    q: "Človek, ktorý mi web robil, sa neozýva. Čo teraz?",
    a: "Na opravu treba prístup do WordPressu alebo k hostingu. Ak nemáte ani jeden, zistite, komu platíte za hosting a doménu. Ak sú vedené na vás, poskytovateľ vám prístup obnoví.",
  },
  {
    q: "Web mi napadli. Čo mám robiť?",
    a: "Ozvite sa najprv svojmu hostingu. Opýtajte sa, či vie web dočasne vypnúť a či má zálohu spred útoku. Potom nám napíšte adresu webu. Vyčistenie stojí od 199 €. Ak by bol rozumnejší nový web, povieme vám to.",
  },
  {
    q: "Musím si po oprave platiť správu webu?",
    a: "Nie. Oprava je jednorazová. Ak však web potom nikto neaktualizuje, podobný problém sa môže vrátiť. Správa webu stojí 30 € mesačne a je bez viazanosti.",
  },
];

// Underlined, because a link inside a sentence must not rely on colour alone (tests/browser.mjs)
const textLink = "text-blue-ink underline underline-offset-2 hover:text-ink";

export function WordPressRepairPage() {
  return (
    <>
      <PageHero
        title="Oprava WordPress webu"
        segments={[
          // Non-breaking spaces keep each line whole, so it can't change lines when the web font arrives
          { text: "Web nefunguje?", br: true },
          { text: "Pozrieme sa naň.", className: "text-quiet" },
        ]}
        sub="Hlási chybu, rozsypal sa po aktualizácii alebo neposiela správy z formulára? Prvá kontrola je zadarmo, oprava stojí od 50 € a platíte až po nej."
      >
        <MagneticButton href="#formular" size="lg">Opísať problém</MagneticButton>
        <MagneticButton href="tel:+421910803993" variant="ghost" size="lg">Zavolať 0910 803 993</MagneticButton>
      </PageHero>

      {/* What breaks */}
      <section className="bg-page py-24">
        <div className="mx-auto max-w-7xl px-6">
          <SectionHeading
            eyebrow="Čo opravujeme"
            segments={[{ text: "S čím sa na nás" }, { text: "môžete obrátiť.", className: "text-quiet" }]}
            className="mb-12"
          />
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {problems.map((item, i) => (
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

      {/* Hacked websites */}
      <section className="py-24">
        <div className="mx-auto max-w-3xl px-6">
          <SectionHeading
            eyebrow="Napadnutý web"
            segments={[{ text: "Web vám" }, { text: "niekto napadol?", className: "text-quiet" }]}
            className="mb-8"
          />
          <AnimateIn>
            <div className="space-y-5 text-[1rem] leading-relaxed text-body">
              <p>
                Spoznáte to napríklad tak, že web presmeruje návštevníkov inam, objavia sa na ňom cudzie stránky alebo pred ním varuje prehliadač.
              </p>
              <p>
                Od 199 € z webu odstránime škodlivý kód, skontrolujeme používateľské účty, zmeníme heslá a aktualizujeme WordPress aj pluginy. Že web už nikdy nikto nenapadne, vám poctivo nemôže sľúbiť nikto. Pravidelné aktualizácie však riziko výrazne znižujú.
              </p>
            </div>
          </AnimateIn>
        </div>
      </section>

      {/* Steps */}
      <section className="bg-page py-24">
        <div className="mx-auto max-w-7xl px-6">
          <SectionHeading
            eyebrow="Postup"
            segments={[{ text: "Ako prebieha" }, { text: "oprava webu.", className: "text-quiet" }]}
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

      {/* Price */}
      <section className="py-24">
        <div className="mx-auto max-w-4xl px-6">
          <SectionHeading
            eyebrow="Cena"
            segments={[{ text: "Koľko stojí" }, { text: "oprava webu?", className: "text-quiet" }]}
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
        </div>
      </section>

      {/* Repair or replace */}
      <section className="bg-page py-24">
        <div className="mx-auto max-w-3xl px-6">
          <SectionHeading
            eyebrow="Úprimne"
            segments={[{ text: "Kedy sa oprava" }, { text: "neoplatí.", className: "text-quiet" }]}
            className="mb-8"
          />
          <AnimateIn>
            <div className="space-y-5 text-[1rem] leading-relaxed text-body">
              <p>
                Ak je web starý a oprava by stála skoro toľko čo nový, povieme vám to. Nový web na mieru začína na 300 €. Nestojí na pluginoch, takže ho nemôže pokaziť ich aktualizácia.
              </p>
              <p>
                Na stránke <Link to="/redizajn-webu/" className={textLink}>redizajn webu</Link> nájdete dva weby, ktoré predtým bežali na WordPresse a nahradili sme ich novými.
              </p>
              <p>
                Ak sa oprava oplatí a nechcete, aby sa problém vrátil, môžeme sa o web starať aj ďalej. <Link to="/sprava-webu/" className={textLink}>Správa webu</Link> za 30 € mesačne zahŕňa zálohy, aktualizácie, sledovanie dostupnosti a drobné úpravy.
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
            segments={[{ text: "Časté otázky" }, { text: "o oprave webu.", className: "text-quiet" }]}
            className="mb-12"
          />
          <AnimateIn>
            <FaqAccordion items={faqs} />
          </AnimateIn>
          <p className="mt-10 text-center text-[0.95rem]">
            <Link to="/seo-audit/" className="inline-flex items-center gap-2 text-blue-ink transition-colors hover:text-ink">
              Web funguje, len je pomalý? Skontrolujte si ho zadarmo <ArrowRight size={16} />
            </Link>
          </p>
        </div>
      </section>

      <LeadFormSection
        interest="Oprava WordPress webu"
        form="oprava"
        intro={{
          eyebrow: "Prvá kontrola zadarmo",
          title: "Čo sa na webe pokazilo?",
          text: "Pošlite adresu webu a pár slov o tom, čo nefunguje. Pozrieme sa naň a ozveme sa vám.",
          promises: ["Ozveme sa do 24 hodín v pracovný deň", "Cenu opravy poznáte vopred", "Platíte až po oprave"],
          question: { label: "Čo nefunguje?", placeholder: "Napr. po aktualizácii zmizlo menu. Heslá sem nepíšte." },
          submit: "Odoslať",
        }}
      />
    </>
  );
}
