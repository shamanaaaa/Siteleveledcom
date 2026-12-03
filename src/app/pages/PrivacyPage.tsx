import { useI18n } from "../i18n/LocaleContext";
import type { ReactNode } from "react";
import { Check } from "lucide-react";
import { GlowCard } from "../components/fx/GlowCard";
import { PageHero } from "../components/fx/PageHero";

// Every statement here describes what the code and the server actually do (forms → e-mail only,
// SEO audit results deleted after 30 days, no cookies, visit statistics in Umami: index.html,
// src/app/lib/analytics.ts and the 2-year clean-up in docs/umami-setup.md; Cloudflare Turnstile loads
// only once a visitor starts on a form: src/app/lib/turnstile.ts). Change the text when that changes.

const summary = [
  "Údaje z formulárov použijeme len na odpoveď na váš dopyt a prípravu ponuky.",
  "Nepoužívame cookies ani reklamné nástroje. Návštevnosť meriame bez cookies na vlastnom serveri.",
  "Údaje nepredávame a nikomu ich nedávame na marketing.",
  "Dopyt, z ktorého nebola spolupráca, vymažeme do 12 mesiacov.",
];

const activities: { title: string; data: string; purpose: string; basis: string }[] = [
  {
    title: "Formulár „Návrh zadarmo“ na úvodnej stránke",
    data: "meno, e-mail, názov firmy alebo projektu a adresa vášho súčasného webu (nepovinné)",
    purpose: "pripraviť návrh vášho webu s cenovou ponukou a ozvať sa vám",
    basis: "opatrenia pred uzavretím zmluvy na vašu žiadosť (čl. 6 ods. 1 písm. b) GDPR)",
  },
  {
    title: "Kontaktný formulár",
    data: "meno, firma alebo projekt, e-mail, telefón (nepovinné), služba, o ktorú máte záujem, a text správy",
    purpose: "odpovedať na váš dopyt",
    basis: "opatrenia pred uzavretím zmluvy na vašu žiadosť (čl. 6 ods. 1 písm. b) GDPR)",
  },
  {
    // The Christmas giveaway 2026 (/vianoce/, its rules at /vianoce/pravidla/)
    title: "Vianočná súťaž",
    data: "meno, e-mail, profil na Facebooku alebo Instagrame, názov a popis projektu, adresa súčasného webu (nepovinné) a to, prečo by mal vyhrať práve váš projekt",
    purpose: "zorganizovať súťaž, overiť splnenie podmienok, vybrať, vyhlásiť a kontaktovať výhercu a odpovedať účastníkom. Meno alebo názov projektu výhercu zverejníme",
    basis: "účasť v súťaži podľa pravidiel, ktoré prijímate odoslaním prihlášky (čl. 6 ods. 1 písm. b) GDPR)",
  },
  {
    title: "Ochrana formulárov pred robotmi",
    data: "IP adresa a technické údaje o prehliadači a spojení, ktoré pri overení vyhodnotí Cloudflare; my dostaneme len výsledok overenia",
    purpose: "rozlíšiť ľudí od robotov, aby cez formuláre nechodil spam. Overenie sa spustí, až keď začnete vypĺňať formulár",
    basis: "oprávnený záujem chrániť formuláre pred zneužitím (čl. 6 ods. 1 písm. f) GDPR)",
  },
  {
    title: "E-mail a telefón",
    data: "vaša e-mailová adresa alebo telefónne číslo a to, čo nám sami napíšete alebo poviete",
    purpose: "komunikovať s vami o vašom projekte alebo otázke",
    basis:
      "opatrenia pred uzavretím zmluvy (čl. 6 ods. 1 písm. b) GDPR), pri iných otázkach náš oprávnený záujem odpovedať vám (písm. f)",
  },
  {
    title: "SEO audit zadarmo",
    data: "adresa webu, ktorý kontrolujete, výsledky kontroly a vaša IP adresa",
    purpose:
      "vykonať audit, ktorý ste si vyžiadali; IP adresu používame len na obmedzenie počtu auditov za deň, aby nástroj nikto nezneužil",
    basis:
      "poskytnutie vyžiadanej služby (čl. 6 ods. 1 písm. b) GDPR), pri IP adrese oprávnený záujem chrániť nástroj (písm. f)",
  },
  {
    title: "Štatistika návštevnosti",
    data: "ktorú stránku ste otvorili a odkiaľ ste na ňu prišli (napríklad z vyhľadávača), typ prehliadača, operačného systému a zariadenia, veľkosť obrazovky, jazyk prehliadača, približná poloha (krajina, kraj a mesto) určená z IP adresy a rýchlosť načítania stránky; pri odoslanom formulári aj to, o ktorý formulár išlo a v akom jazyku",
    purpose:
      "zistiť, ktoré stránky ľudia čítajú, odkiaľ prichádzajú a ako rýchlo sa web načítava, aby sme ho mohli zlepšovať. IP adresu neukladáme: spolu s typom prehliadača z nej vypočítame označenie návštevníka, ktoré sa každý mesiac mení, takže návštevy z rôznych mesiacov nevieme spojiť. Štatistiku nespájame s údajmi z formulárov a nenahrávame, čo na stránke robíte (pohyb myši, kliknutia ani text, ktorý píšete)",
    basis: "oprávnený záujem na meraní a zlepšovaní webu (čl. 6 ods. 1 písm. f) GDPR)",
  },
  {
    title: "Klienti",
    data: "kontaktné a fakturačné údaje a komunikácia k projektu",
    purpose: "plnenie zmluvy a vedenie účtovníctva",
    basis: "plnenie zmluvy (čl. 6 ods. 1 písm. b) GDPR) a zákonná povinnosť (písm. c)",
  },
  {
    title: "Technické záznamy servera",
    data: "IP adresa, dátum a čas, požadovaná stránka a typ prehliadača",
    purpose: "bezpečná prevádzka webu a riešenie chýb",
    basis: "oprávnený záujem na bezpečnej prevádzke (čl. 6 ods. 1 písm. f) GDPR)",
  },
];

const retention = [
  ["Dopyt, z ktorého nebola spolupráca", "12 mesiacov od poslednej komunikácie, potom ho vymažeme"],
  ["Prihláška do súťaže", "rovnako ako dopyt: 12 mesiacov od poslednej komunikácie, potom ju vymažeme"],
  ["Klienti", "počas spolupráce; účtovné doklady 10 rokov podľa zákona č. 431/2002 Z. z. o účtovníctve"],
  ["SEO audit", "výsledky 30 dní, potom sa automaticky vymažú; IP adresa pre denný limit zostáva len v pamäti servera, najviac 24 hodín"],
  ["Štatistika návštevnosti", "2 roky, potom ju automaticky vymažeme"],
  ["Zálohy servera", "denné zálohy celého servera uchováva Contabo 10 dní, naše týždenné zálohy najviac 3 týždne; údaje vymazané zo servera (napríklad výsledky SEO auditov alebo technické záznamy) v nich preto môžu zostať ešte najviac 3 týždne"],
  ["Technické záznamy servera", "prístupové záznamy 15 dní, chybové a systémové záznamy najviac 5 týždňov"],
];

const rights = [
  "prístup k údajom, ktoré o vás máme (čl. 15 GDPR)",
  "oprava nesprávnych údajov (čl. 16)",
  "vymazanie údajov (čl. 17)",
  "obmedzenie spracúvania (čl. 18)",
  "prenosnosť údajov (čl. 20)",
  "námietka proti spracúvaniu na základe oprávneného záujmu (čl. 21)",
];

function Section({ title, children }: { title: string; children: ReactNode }) {
  const { t: tr } = useI18n();
  return (
    <section className="border-t border-line py-10">
      <h2 className="mb-5 font-heading text-[1.35rem] font-bold text-ink">{tr(title)}</h2>
      <div className="space-y-4 text-[0.95rem] leading-relaxed text-body">{tr(children)}</div>
    </section>
  );
}

const link = "text-blue-ink underline underline-offset-2 hover:text-ink";

export function PrivacyPage() {
  const { t: tr, link: localLink, locale: language } = useI18n();
  return (
    <>
      <PageHero
        title={tr("Ochrana osobných údajov")}
        segments={tr([{ text: "Len to, čo potrebujeme." }, { text: "Nič navyše.", className: "text-quiet" }])}
        sub={tr("Ako DOMAN s.r.o., prevádzkovateľ siteleveled.com, spracúva osobné údaje, keď navštívite web, napíšete nám, použijete SEO audit alebo sa zapojíte do súťaže. Aktualizované 1. decembra 2026.")}
      />

      <div className="mx-auto max-w-3xl px-6 pb-32">
        <GlowCard className="mb-6 p-6 sm:p-8">
          <p className="mb-4 text-[0.75rem] uppercase tracking-wider text-blue-ink">{tr("V skratke")}</p>
          <ul className="space-y-3">
            {summary.map((item) => (
              <li key={item} className="flex items-start gap-3 text-[0.95rem] text-ink-2">
                <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-mint-soft">
                  <Check size={12} className="text-teal" />
                </span>
                {tr(item)}
              </li>
            ))}
          </ul>
        </GlowCard>

        <Section title={tr("Kto spracúva vaše údaje")}>
          <p>{tr("Prevádzkovateľom je ")}<strong className="font-semibold text-ink">{tr("DOMAN s.r.o.")}</strong>{tr(", Ulica Funduše 1165/26, 951 17 Cabaj-Čápor, IČO 47 912 383, zapísaná v Obchodnom registri Okresného súdu Nitra, oddiel Sro, vložka č. 37856/N, ktorú zastupuje konateľka Mária Domanová.")}</p>
          <p>{tr("S otázkami o osobných údajoch sa obráťte na")}{" "}
            <a href={localLink("mailto:info@siteleveled.com")} className={link}>{tr("info@siteleveled.com")}</a>
            {language !== "en" && <>{" "}{"alebo na"}{" "}<a href={localLink("tel:+421910803993")} className={link}>{"+421 910 803 993"}</a></>}{tr(". Zodpovednú osobu sme nevymenovali, pretože nám to právne predpisy neukladajú.")}</p>
        </Section>

        <Section title={tr("Aké údaje spracúvame a prečo")}>
          <div className="space-y-4">
            {activities.map((a) => (
              <GlowCard key={a.title} className="p-5 sm:p-6">
                <h3 className="mb-3 font-heading text-[1.05rem] font-bold text-ink">{tr(a.title)}</h3>
                <dl className="space-y-2 text-[0.9rem]">
                  {[
                    ["Údaje", a.data],
                    ["Účel", a.purpose],
                    ["Právny základ", a.basis],
                  ].map(([term, value]) => (
                    <div key={term} className="sm:flex sm:gap-3">
                      <dt className="shrink-0 text-subtle sm:w-32">{tr(term)}</dt>
                      <dd className="text-ink-2">{tr(value)}</dd>
                    </div>
                  ))}
                </dl>
              </GlowCard>
            ))}
          </div>
          <p>{tr("Povinné polia formulárov potrebujeme, aby sme vám mohli odpovedať. Bez nich dopyt nevybavíme. Ostatné polia vypĺňate dobrovoľne. Z formulárov si na webe nič neukladáme: správa nám príde e-mailom a vám potvrdenie o jej prijatí.")}</p>
        </Section>

        <Section title={tr("Ako dlho údaje uchovávame")}>
          <dl className="divide-y divide-line rounded-card border border-line">
            {retention.map(([what, howLong]) => (
              <div key={what} className="gap-4 px-5 py-4 sm:flex">
                <dt className="shrink-0 font-semibold text-ink sm:w-56">{tr(what)}</dt>
                <dd>{tr(howLong)}</dd>
              </div>
            ))}
          </dl>
        </Section>

        <Section title={tr("Kto má k údajom prístup")}>
          <p>{tr("Údaje vidí len náš tím. Nepredávame ich a nikomu ich nedávame na marketing. Pri prevádzke nám pomáhajú títo sprostredkovatelia, ktorí s údajmi pracujú len podľa našich pokynov:")}</p>
          <ul className="list-disc space-y-2 pl-5">
            <li>
              <strong className="font-semibold text-ink">{tr("Contabo GmbH")}</strong>{tr(" (Nemecko) prevádzkuje server v Európskej únii, na ktorom beží tento web, SEO audit aj štatistika návštevnosti, a robí jeho denné zálohy.")}</li>
            <li>
              <strong className="font-semibold text-ink">{tr("Google Ireland Limited")}</strong>{tr(" (Írsko) poskytuje e-mailovú službu, cez ktorú odosielame správy z formulárov aj potvrdenia o ich prijatí a prijímame bežné e-maily, a úložisko (Google Drive) pre zálohy servera.")}</li>
            <li>
              <strong className="font-semibold text-ink">{tr("Cloudflare, Inc.")}</strong>{tr(" (USA) prevádzkuje overenie Turnstile, ktoré pri vypĺňaní formulára zisťuje, či ho posiela človek. Na to pracuje podľa našich pokynov; tie isté údaje používa aj na zlepšovanie svojej ochrany pred robotmi a za to zodpovedá sama.")}</li>
          </ul>
          <p>{tr("Orgánom verejnej moci poskytneme údaje len vtedy, keď nám to ukladá zákon.")}</p>
        </Section>

        <Section title={tr("Prenos mimo Európskej únie")}>
          <p>{tr("Google môže e-maily a zálohy spracúvať aj v USA a Cloudflare tam môže spracúvať údaje z overenia formulárov. Takýto prenos chráni rámec ochrany údajov medzi EÚ a USA (EU-US Data Privacy Framework), v ktorom sú obe spoločnosti certifikované, a štandardné zmluvné doložky schválené Európskou komisiou. Iné prenosy mimo EÚ nerobíme.")}</p>
        </Section>

        <Section title={tr("Cookies a úložisko v prehliadači")}>
          <p>{tr("Nepoužívame cookies ani reklamné nástroje, preto u nás neuvidíte lištu so súhlasom s cookies. Návštevnosť meriame nástrojom Umami, ktorý beží na našom serveri (stats.siteleveled.com) a do vášho prehliadača nič neukladá. Písma, obrázky aj tento nástroj načítavame z vlastného servera, takže kým nezačnete vypĺňať formulár, nič sa o vás nedozvedia tretie strany.")}</p>
          <p>{tr("Keď začnete vypĺňať formulár, prehliadač načíta z challenges.cloudflare.com overenie Cloudflare Turnstile, ktoré zistí, či formulár vypĺňa človek. Zvyčajne prebehne bez vášho zásahu, len niekedy požiada o kliknutie. Cloudflare pritom môže vo vašom prehliadači uložiť údaje potrebné na toto bezpečnostné overenie, nie na sledovanie ani reklamu. Ak overenie zablokujete, formulár sa neodošle; napíšte nám vtedy na info@siteleveled.com.")}</p>
          <p>{tr("Ak má váš prehliadač zapnutú funkciu „Do Not Track“ (Nesledovať), vašu návštevu do štatistiky nezapočítame. Nezapočítame ju ani vtedy, keď stats.siteleveled.com zablokujete v prehliadači alebo v blokovači reklám. Web funguje aj tak.")}</p>
          <p>{tr("SEO audit si v úložisku vášho prehliadača (localStorage) pamätá označenie vášho posledného auditu, aby ste sa k výsledkom mohli vrátiť. Zostáva len vo vašom zariadení. Vymaže ho tlačidlo „Nový audit“ alebo vymazanie údajov stránky v prehliadači.")}</p>
            <p className="mt-4">
              {language === "en"
                ? "When you choose SK or EN, localStorage remembers your explicit language choice under siteleveled-language until you clear this site's data or choose another language. Dismissing the language suggestion stores siteleveled-language-dismissed in sessionStorage for the current browser tab session. These settings stay on your device and are not sent to a location service. If storage is unavailable, the pages and language links still work. Form submissions include the inquiry language so we can send the matching confirmation email."
                : "Keď zvolíte SK alebo EN, localStorage si pod kľúčom siteleveled-language pamätá váš výslovný výber jazyka, kým nevymažete údaje stránky alebo nezvolíte iný jazyk. Zavretie jazykového odporúčania si sessionStorage pamätá pod kľúčom siteleveled-language-dismissed počas relácie aktuálnej karty. Nastavenia zostávajú vo vašom zariadení a neposielajú sa službe určujúcej polohu. Ak úložisko nie je dostupné, stránky aj jazykové odkazy fungujú ďalej. Formulár posiela aj jazyk dopytu, aby sme vám poslali potvrdenie v príslušnom jazyku."}
            </p>
          <p>{tr("Odkazy na Facebook, LinkedIn a weby našich klientov sú obyčajné odkazy. Kým na ne nekliknete, tieto služby o vašej návšteve nič nevedia; po kliknutí platia ich pravidlá ochrany súkromia.")}</p>
        </Section>

        <Section title={tr("Vaše práva")}>
          <p>{tr("Máte právo na:")}</p>
          <ul className="list-disc space-y-2 pl-5">
            {rights.map((r) => (
              <li key={r}>{tr(r)}</li>
            ))}
          </ul>
          <p>{tr("Stačí napísať na")}{" "}
            <a href={localLink("mailto:info@siteleveled.com")} className={link}>{tr("info@siteleveled.com")}</a>{tr(". Odpovieme bez zbytočného odkladu, najneskôr do jedného mesiaca. Automatizované rozhodovanie ani profilovanie nepoužívame.")}</p>
          <p>{tr("Ak si myslíte, že s vašimi údajmi zaobchádzame v rozpore so zákonom, môžete podať sťažnosť Úradu na ochranu osobných údajov Slovenskej republiky, Hraničná 12, 820 07 Bratislava 27,")}{" "}
            <a href={localLink("https://dataprotection.gov.sk")} target="_blank" rel="noopener noreferrer" className={link}>{tr("dataprotection.gov.sk")}</a>{"."}</p>
        </Section>

        <Section title={tr("Zmeny")}>
          <p>{tr("Údaje spracúvame podľa nariadenia (EÚ) 2016/679 (GDPR) a zákona č. 18/2018 Z. z. o ochrane osobných údajov. Keď začneme údaje spracúvať inak, napríklad pridáme nový nástroj, tento text upravíme a zmeníme dátum účinnosti na začiatku stránky.")}</p>
        </Section>
      </div>
    </>
  );
}
