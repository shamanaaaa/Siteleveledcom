import { useI18n } from "../../i18n/LocaleContext";
import { AnimateIn } from "../AnimateIn";
import { FaqAccordion } from "../fx/FaqAccordion";
import { SectionHeading } from "../fx/SectionHeading";

const faqs = [
  {
    q: "Je návrh naozaj zadarmo?",
    a: "Áno, bez podmienok a bez skrytých poplatkov. Dostanete reálny návrh vašej webstránky – zdarma a bez záväzkov.",
  },
  {
    q: "Som niečím viazaný?",
    a: "Nie. Návrh vám pošleme a rozhodnutie je len na vás. Žiadny tlak, žiadne záväzky.",
  },
  {
    q: "Čo ak sa mi návrh nebude páčiť?",
    a: "Povieme si to. Radi upravíme alebo vysvetlíme naše rozhodnutia. Záleží nám na tom, aby ste boli spokojní.",
  },
  {
    q: "Ako prebieha realizácia?",
    a: "Po odsúhlasení návrhu dohodíme termín, cenu a podmienky spolupráce. Celý proces je transparentný.",
  },
  {
    q: "Koľko stojí tvorba webstránky?",
    a: "Jednoduchý web od 300 €, e-shop od 1 000 €. Presná cena závisí od rozsahu – v návrhu dostanete aj cenovú ponuku, vopred a bez prekvapení. Zálohu neplatíte, platíte až po spustení webu.",
  },
  {
    q: "Ako dlho trvá tvorba webu?",
    a: "Jednoduchý web je hotový do 7 dní, e-shop do 14 dní od schválenia návrhu a dodania podkladov.",
  },
  {
    q: "Robíte aj e-shopy a redizajn starého webu?",
    a: "Áno. Tvorba e-shopu na mieru stojí od 1 000 € a e-shop je hotový do 14 dní. Redizajn starého webu stojí rovnako ako nový web, od 300 €.",
  },
  {
    q: "Je v cene aj SEO?",
    a: "Základné SEO nastavenie je súčasťou každého webu, ktorý robíme. Ak chcete viac, SEO optimalizácia hotového webu stojí od 390 € a firemný profil na Googli 99 €.",
  },
];

export function FaqSection() {
  const { t: tr, link: localLink, locale } = useI18n();
  return (
    <section id="faq" className="scroll-mt-20 pt-28 md:pt-40">
      <div className="mx-auto grid max-w-[1240px] grid-cols-1 items-start gap-12 px-6 lg:grid-cols-[4fr_8fr] lg:gap-14">
        <div>
          <SectionHeading
            eyebrow={tr("FAQ")}
            segments={tr([
              { text: "Časté otázky,", br: true },
              { text: "jasné odpovede.", className: "text-quiet" },
            ])}
          />
          <AnimateIn delay={0.1}>
            <p className="mt-6 text-[1.1rem] leading-relaxed text-body">
              {tr("Niečo iné? Napíšte na")}{" "}
              <a href={localLink("mailto:info@siteleveled.com")} className="font-bold text-ink underline underline-offset-4">{tr("info@siteleveled.com")}</a>
              {locale === "en" ? "." : <>{" "}{tr("alebo zavolajte na")}{" "}<a href={localLink("tel:+421910803993")} className="whitespace-nowrap font-bold text-ink underline underline-offset-4">{tr("+421 910 803 993")}</a>{"."}</>}
            </p>
          </AnimateIn>
        </div>
        <AnimateIn>
          <FaqAccordion items={tr(faqs)} />
        </AnimateIn>
      </div>
    </section>
  );
}
