import type { ReactNode } from "react";
import { Link } from "react-router";
import { PageHero } from "../components/fx/PageHero";
import { FACEBOOK_URL } from "../lib/contest";

/*
 * Slovak only, noindex: the official rules of the Christmas giveaway 2026, which Meta requires for a
 * promotion run on Facebook or Instagram (a release of Meta and a statement that it isn't involved).
 * Owner decisions from 2026-12-01: prize = new website or redesign worth 300 € (the "Web od 300 €"
 * package), no domain or hosting, e-shop counts it as a 300 € discount, no redemption deadline,
 * current clients may enter, 20 % off for every entrant who orders by 20 December.
 */

const link = "text-blue-ink underline underline-offset-2 hover:text-ink";

function Rule({ n, title, children }: { n: number; title: string; children: ReactNode }) {
  return (
    <section className="border-t border-line py-8">
      <h2 className="mb-4 font-heading text-[1.25rem] font-bold text-ink">
        {n}. {title}
      </h2>
      <div className="space-y-3 text-[1rem] leading-relaxed text-body">{children}</div>
    </section>
  );
}

export function ContestRulesPage() {
  return (
    <>
      <PageHero
        title="Pravidlá vianočnej súťaže"
        segments={[{ text: "Pravidlá súťaže." }, { text: "Jasne a vopred.", className: "text-quiet" }]}
        sub="Pravidlá súťaže o nový web alebo redizajn webu v hodnote 300 €, ktorú SiteLeveled organizuje na Facebooku a Instagrame od decembra 2026."
      />

      <div className="mx-auto max-w-3xl px-6 pb-32">
        <Rule n={1} title="Organizátor">
          <p>
            Organizátorom súťaže je DOMAN s.r.o., Ulica Funduše 1165/26, 951 17 Cabaj-Čápor, IČO 47 912 383, zapísaná v Obchodnom registri Okresného súdu Nitra, oddiel Sro, vložka č. 37856/N, ktorá prevádzkuje značku SiteLeveled a web siteleveled.com. Kontakt: <a href="mailto:info@siteleveled.com" className={link}>info@siteleveled.com</a>, <a href="tel:+421910803993" className={link}>0910 803 993</a>.
          </p>
        </Rule>

        <Rule n={2} title="Trvanie súťaže">
          <p>
            Súťaž trvá od zverejnenia súťažného príspevku na <a href={FACEBOOK_URL} target="_blank" rel="noopener noreferrer" className={link}>facebookovej stránke SiteLeveled</a> do nedele 20. decembra 2026, 23:59. Prihlášky odoslané neskôr do súťaže nezaradíme. Výhercu vyhlásime v pondelok 21. decembra 2026.
          </p>
        </Rule>

        <Rule n={3} title="Kto sa môže zapojiť">
          <p>
            Zapojiť sa môže každá fyzická osoba od 18 rokov s bydliskom na Slovensku, za seba alebo za svoju firmu, živnosť, občianske združenie či osobný projekt. Zapojiť sa môžu aj súčasní klienti SiteLeveled.
          </p>
          <p>Zapojiť sa nemôžu zamestnanci organizátora a ich blízke osoby. Jedna osoba môže poslať jednu prihlášku.</p>
        </Rule>

        <Rule n={4} title="Ako sa zapojiť">
          <p>Do súťaže je zaradený každý, kto počas trvania súťaže:</p>
          <ol className="list-decimal space-y-2 pl-5">
            <li>sleduje stránku SiteLeveled na Facebooku alebo Instagrame,</li>
            <li>verejne zdieľa súťažný príspevok (na Instagrame do príbehu),</li>
            <li>vyplní prihlášku na <Link to="/vianoce/" className={link}>siteleveled.com/vianoce</Link> a</li>
            <li>okomentuje súťažný príspevok; na Facebooku môže do komentára vložiť pohľadnicu, ktorú dostane po odoslaní prihlášky.</li>
          </ol>
          <p>
            Splnenie podmienok overujeme u projektov, ktoré postúpia do užšieho výberu, podľa profilu uvedeného v prihláške. Ak zdieľanie nevidíme, napríklad pre nastavenie súkromia, môžeme požiadať o snímku obrazovky.
          </p>
        </Rule>

        <Rule n={5} title="Výhra">
          <p>
            Výhrou je tvorba nového webu alebo redizajn súčasného webu v hodnote 300 € v rozsahu nášho balíka Web od 300 €: web až s 5 podstránkami, kontaktný formulár, zobrazenie na mobile, tablete aj počítači a základné SEO. Texty pripravíme zo zadania výhercu a výherca ich schváli. Logo a fotky dodá výherca.
          </p>
          <p>Výhra nezahŕňa doménu ani webhosting. Ak ich výherca nemá, vieme mu ich zabezpečiť.</p>
          <p>
            Ak výherca potrebuje e-shop alebo väčší rozsah webu, výhru mu započítame ako zľavu 300 € z ceny. Výhra nemá dátum spotreby; termín tvorby a spustenia webu dohodneme s výhercom. Výhru nie je možné vyplatiť v peniazoch.
          </p>
        </Rule>

        <Rule n={6} title="Výber výhercu">
          <p>
            Výhercu vyberie organizátor spomedzi prihlášok, ktoré splnili podmienky. Nejde o žrebovanie. Pri výbere posudzujeme, ktorému projektu nový web najviac pomôže, ako zaujímavý a reálny je projekt a či k nemu výherca dodá potrebné podklady. Rozhodnutie organizátora je konečné.
          </p>
        </Rule>

        <Rule n={7} title="Vyhlásenie výhercu">
          <p>
            Výhercu vyhlásime 21. decembra 2026 na Facebooku a Instagrame SiteLeveled, kde uvedieme jeho meno alebo názov projektu, a kontaktujeme ho e-mailom z prihlášky. Ak sa výherca neozve do 7 dní, organizátor môže vybrať iný projekt.
          </p>
          <p>
            Organizátor nikdy nepýta platbu, heslá ani údaje z platobnej karty. Správy, ktoré o ne žiadajú v mene SiteLeveled, sú podvod.
          </p>
          <p>
            Víťazný projekt uverejníme ako referenciu na siteleveled.com a dostane budovu v pixelovom meste klientov na úvodnej stránke. Výhra je podmienená súhlasom výhercu s týmto uverejnením.
          </p>
        </Rule>

        <Rule n={8} title="Zľava pre účastníkov">
          <p>
            Každý, kto počas súťaže pošle prihlášku, má zľavu 20 % na tvorbu nového webu alebo redizajn webu, ak si ho u nás objedná do 20. decembra 2026. Ak si web so zľavou objedná a potom vyhrá, namiesto zľavy mu z ceny odpočítame celú výhru 300 €.
          </p>
        </Rule>

        <Rule n={9} title="Osobné údaje">
          <p>
            Údaje z prihlášky (meno, e-mail, profil na sociálnej sieti, údaje o projekte a adresa webu) spracúvame na zorganizovanie súťaže, overenie podmienok, vyhlásenie a kontaktovanie výhercu a na odpoveď účastníkom. Prihlášky uchovávame rovnako ako ostatné dopyty, 12 mesiacov od poslednej komunikácie. Podrobnosti a vaše práva nájdete v <Link to="/ochrana-osobnych-udajov/" className={link}>ochrane osobných údajov</Link>.
          </p>
        </Rule>

        <Rule n={10} title="Facebook a Instagram">
          <p>
            Súťaž nie je sponzorovaná, podporovaná ani spravovaná spoločnosťou Meta Platforms (Facebook, Instagram) a nie je s ňou nijako spojená. Účastníci berú na vedomie, že informácie poskytujú organizátorovi, nie spoločnosti Meta, a zbavujú spoločnosť Meta akejkoľvek zodpovednosti súvisiacej so súťažou.
          </p>
        </Rule>

        <Rule n={11} title="Záverečné ustanovenia">
          <p>
            Organizátor môže zo súťaže vylúčiť účastníka, ktorý porušuje tieto pravidlá alebo koná nečestne, napríklad cez falošné profily. Zmeny pravidiel organizátor zverejní na tejto stránke. Odoslaním prihlášky účastník súhlasí s týmito pravidlami.
          </p>
          <p className="text-subtle">Pravidlá platia od 1. decembra 2026.</p>
        </Rule>
      </div>
    </>
  );
}
