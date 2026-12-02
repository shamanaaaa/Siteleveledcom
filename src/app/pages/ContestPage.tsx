import { useEffect, useState } from "react";
import { Link } from "react-router";
import { Check, Facebook, Instagram } from "lucide-react";
import { AnimateIn } from "../components/AnimateIn";
import { EntryForm } from "../components/contest/EntryForm";
import { PostcardResult } from "../components/contest/PostcardResult";
import { InstagramPost, SharePost } from "../components/contest/SharePost";
import { FaqAccordion } from "../components/fx/FaqAccordion";
import { GlowCard } from "../components/fx/GlowCard";
import { MagneticButton } from "../components/fx/MagneticButton";
import { PageHero } from "../components/fx/PageHero";
import { SectionHeading } from "../components/fx/SectionHeading";
import { CONTEST_POST_URL, FACEBOOK_URL, INSTAGRAM_URL, isContestOpen } from "../lib/contest";

/*
 * Slovak only, noindex: the Christmas giveaway 2026 (see lib/contest.ts for the facts and dates).
 * The prize scope is the "Web od 300 €" package as the owner described it on 2026-11-02.
 */

const textLink = "text-blue-ink underline underline-offset-2 hover:text-ink";

const steps = [
  { title: "Sledujte SiteLeveled", text: "Na Facebooku alebo Instagrame, stačí jedno." },
  { title: "Zdieľajte súťažný príspevok", text: "Na Facebooku verejne, na Instagrame do príbehu." },
  { title: "Prihláste svoj projekt", text: "Vo formulári nižšie. Hneď potom dostanete svoju pixelovú pohľadnicu." },
  { title: "Okomentujte príspevok", text: "Na Facebooku môžete do komentára vložiť svoju pohľadnicu." },
];

const prize = [
  "Web až s 5 podstránkami a kontaktným formulárom",
  "Funguje na mobile, tablete aj počítači",
  "Základné SEO, aby vás našli vo vyhľadávaní",
  "Texty pripravíme z vášho zadania, vy ich schválite",
  "Testovacia adresa a kontrola pred spustením",
];

const faqs = [
  {
    q: "Kto sa môže zapojiť?",
    a: "Ktokoľvek od 18 rokov zo Slovenska: firma, živnostník, občianske združenie aj osobný projekt. Zapojiť sa môžu aj naši súčasní klienti. Jedna osoba môže poslať jednu prihlášku.",
  },
  {
    q: "Ako vyberiete víťaza?",
    a: "Nežrebujeme. Mário prejde všetky prihlášky, ktoré splnili podmienky, a vyberie projekt, ktorému nový web pomôže najviac. Pozerá aj na to, či je projekt reálny a či k nemu budú podklady, teda logo, fotky a informácie.",
  },
  {
    q: "Musím už mať web?",
    a: "Nie. Vyhrať môžete nový web aj redizajn webu, ktorý už máte.",
  },
  {
    q: "Čo ak potrebujem e-shop?",
    a: "Aj s e-shopom sa môžete zapojiť. Výhru vám započítame ako zľavu 300 € z ceny e-shopu, ktorý začína na 1 000 €.",
  },
  {
    q: "Sú v cene doména a webhosting?",
    a: "Nie. Ak ich ešte nemáte, vieme vám ich zabezpečiť.",
  },
  {
    q: "Dokedy musím výhru využiť?",
    a: "Výhra nemá dátum spotreby. Termín, kedy web postavíme a spustíme, dohodneme spolu.",
  },
  {
    q: "Ako sa dozviem výsledok?",
    a: "Výhercu vyhlásime v pondelok 21. decembra na Facebooku a Instagrame SiteLeveled a ozveme sa mu e-mailom. Nikdy od vás nebudeme pýtať platbu, heslá ani údaje z karty. Ak vám takú správu niekto pošle v mene SiteLeveled, je to podvod.",
  },
  {
    q: "Čo je zľava pre účastníkov?",
    a: "Každý, kto sa prihlási, má zľavu 20 % na nový web alebo redizajn, ak si ho objedná do 20. decembra. Platíte až po spustení webu. Ak si web so zľavou objednáte a potom vyhráte, namiesto zľavy vám z ceny odpočítame celú výhru 300 €.",
  },
];

function Profiles() {
  return (
    <div className="mt-8 flex flex-wrap justify-center gap-3">
      <a
        href={FACEBOOK_URL}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-2 rounded-full border border-line-strong bg-white px-5 py-2.5 text-[0.95rem] font-bold text-ink transition-colors hover:border-ink"
      >
        <Facebook size={16} /> SiteLeveled na Facebooku
      </a>
      {INSTAGRAM_URL && (
        <a
          href={INSTAGRAM_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 rounded-full border border-line-strong bg-white px-5 py-2.5 text-[0.95rem] font-bold text-ink transition-colors hover:border-ink"
        >
          <Instagram size={16} /> SiteLeveled na Instagrame
        </a>
      )}
    </div>
  );
}

export function ContestPage() {
  // The pre-rendered page is built open; after the deadline the browser switches it to closed
  const [open, setOpen] = useState(true);
  // The confirmation email links /vianoce/?nazov=…&popis=…#pohladnica: the entrant's postcard again
  const [saved, setSaved] = useState<{ name: string; about: string } | null>(null);
  useEffect(() => {
    setOpen(isContestOpen());
    const params = new URLSearchParams(location.search);
    const name = params.get("nazov");
    if (name) setSaved({ name: name.slice(0, 40), about: (params.get("popis") ?? "").slice(0, 70) });
  }, []);
  useEffect(() => {
    if (saved) document.getElementById("pohladnica")?.scrollIntoView();
  }, [saved]);

  return (
    <>
      <PageHero
        title="Vianočná súťaž"
        segments={[
          { text: "Vyhrajte nový web.", br: true },
          { text: "Do 20. decembra.", className: "text-quiet" },
        ]}
        sub="Nový web alebo redizajn súčasného webu v hodnote 300 €. Víťaza nevyberá žreb, ale Mário, podľa toho, komu nový web pomôže najviac."
      >
        {open && <MagneticButton href="#prihlaska" size="lg">Prihlásiť projekt</MagneticButton>}
      </PageHero>

      {saved && (
        <section id="pohladnica" className="scroll-mt-20 pb-16 pt-4">
          <div className="mx-auto max-w-[1240px] px-4 sm:px-6">
            <div className="rounded-[28px] border border-line bg-white px-5 py-10 sm:px-10 sm:py-14 lg:p-16">
              <PostcardResult
                name={saved.name}
                about={saved.about}
                platform=""
                intro={
                  <>
                    <p className="mb-5 text-[0.8rem] font-bold uppercase tracking-[0.12em] text-body">Vianočná súťaž</p>
                    <h2 className="font-heading text-title font-black text-ink">Vaša pohľadnica</h2>
                    <p className="mt-4 text-[1.05rem] leading-relaxed text-body">
                      Uložte si ju a vložte do komentára pod súťažný príspevok na Facebooku. Na Instagrame ju môžete pridať do príbehu.
                    </p>
                  </>
                }
              />
            </div>
          </div>
        </section>
      )}

      {/* How to take part */}
      <section className="pb-20 pt-4">
        <div className="mx-auto max-w-7xl px-6">
          <SectionHeading
            eyebrow="Podmienky"
            segments={[{ text: "Ako sa zapojiť:" }, { text: "štyri kroky.", className: "text-quiet" }]}
            className="mb-12"
          />
          <ol className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map((step, i) => (
              <li key={step.title}>
                <AnimateIn delay={i * 0.08} className="h-full">
                  <GlowCard className="h-full p-6">
                    <p className="mb-3 font-pixel text-[1.4rem] leading-none text-blue-ink">{`0${i + 1}`}</p>
                    <h3 className="mb-2 font-heading text-[1.1rem] font-bold text-ink">{step.title}</h3>
                    <p className="text-[0.9rem] leading-relaxed text-subtle">{step.text}</p>
                  </GlowCard>
                </AnimateIn>
              </li>
            ))}
          </ol>
          <p className="mt-8 text-center text-[0.95rem] text-body">
            Súťažný príspevok nájdete pripnutý navrchu stránky SiteLeveled. Prihlásiť sa dá do nedele 20. decembra do 23:59, výsledky budú v pondelok 21. decembra.
          </p>
          <Profiles />
          <div className="mt-6 flex flex-col items-center gap-3 text-center">
            <div className="flex flex-wrap justify-center gap-3">
              <SharePost />
              <InstagramPost />
            </div>
            <p className="max-w-2xl text-[0.85rem] text-subtle">
              {CONTEST_POST_URL
                ? "Na počítači sa otvorí okno Facebooku na zdieľanie. Na mobile sa otvorí príspevok v aplikácii: na Facebooku ho zdieľate tlačidlom Zdieľať, na Instagrame ikonou lietadielka do príbehu."
                : "Otvorí sa stránka SiteLeveled. Pripnutý súťažný príspevok na Facebooku zdieľate tlačidlom Zdieľať, na Instagrame ikonou lietadielka do príbehu."}
            </p>
          </div>
        </div>
      </section>

      {/* Entry form */}
      <section id="prihlaska" className="scroll-mt-20 pb-24">
        <div className="mx-auto max-w-[1240px] px-4 sm:px-6">
          <div className="rounded-[28px] border border-line bg-white px-5 py-10 sm:px-10 sm:py-14 lg:p-16">
            {open ? (
              <>
                <p className="mb-5 text-[0.8rem] font-bold uppercase tracking-[0.12em] text-body">Prihláška</p>
                <h2 className="mb-10 font-heading text-title font-black text-ink">
                  Prihláste svoj projekt. <span className="text-quiet">Zaberie to pár minút.</span>
                </h2>
                <EntryForm />
              </>
            ) : (
              <div className="mx-auto max-w-2xl py-6 text-center">
                <h2 className="font-heading text-title font-black text-ink">Súťaž sa skončila.</h2>
                <p className="mt-5 text-[1.1rem] leading-relaxed text-body">
                  Ďakujeme všetkým, ktorí sa prihlásili. Výhercu vyhlasujeme v pondelok 21. decembra na Facebooku a Instagrame SiteLeveled.
                </p>
                <p className="mt-8">
                  <MagneticButton href="/#formular">Chcem návrh webu zadarmo</MagneticButton>
                </p>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* The prize */}
      <section className="bg-page py-24">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-12 px-6 lg:grid-cols-2">
          <div>
            <SectionHeading
              eyebrow="Výhra"
              segments={[{ text: "Čo vyhráte:" }, { text: "web v hodnote 300 €.", className: "text-quiet" }]}
              className="mb-8"
            />
            <AnimateIn>
              <ul className="space-y-3">
                {prize.map((item) => (
                  <li key={item} className="flex items-start gap-3 text-[1rem] leading-relaxed text-body">
                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-mint-soft">
                      <Check size={12} className="text-teal" />
                    </span>
                    {item}
                  </li>
                ))}
              </ul>
            </AnimateIn>
          </div>
          <AnimateIn delay={0.1} className="space-y-5 text-[1rem] leading-relaxed text-body lg:pt-16">
            <p>
              Je to náš balík <Link to="/cennik/" className={textLink}>Web od 300 €</Link>. Logo a fotky dodáte vy. Doména a webhosting v cene nie sú, ale ak ich nemáte, vieme ich zabezpečiť.
            </p>
            <p>Ak potrebujete e-shop, výhru vám započítame ako zľavu 300 €. Výhra nemá dátum spotreby, termín dohodneme spolu.</p>
            <p>
              Víťazný projekt navyše dostane vlastnú budovu v našom pixelovom meste klientov na <Link to="/" className={textLink}>úvodnej stránke</Link>, presne na pozemku, kde teraz stojí darček.
            </p>
          </AnimateIn>
        </div>
      </section>

      {/* FAQ */}
      <section className="py-24">
        <div className="mx-auto max-w-3xl px-6">
          <SectionHeading
            eyebrow="FAQ"
            segments={[{ text: "Časté otázky" }, { text: "o súťaži.", className: "text-quiet" }]}
            className="mb-12"
          />
          <AnimateIn>
            <FaqAccordion items={faqs} />
          </AnimateIn>
          <p className="mt-10 text-[0.9rem] leading-relaxed text-subtle">
            Všetky podmienky nájdete v <Link to="/vianoce/pravidla/" className={textLink}>pravidlách súťaže</Link>. Súťaž nie je sponzorovaná, podporovaná ani spravovaná spoločnosťou Meta (Facebook, Instagram) a nie je s ňou nijako spojená.
          </p>
        </div>
      </section>
    </>
  );
}
