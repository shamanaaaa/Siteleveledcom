import { useI18n } from "../../i18n/LocaleContext";
import { Link } from "react-router";
import { Mail, Phone } from "lucide-react";
import { AnimateIn } from "../AnimateIn";
import { KineticHeading } from "../fx/KineticHeading";

export function BioSection() {
  const { t: tr, link: localLink, locale } = useI18n();
  return (
    <section className="pt-28 md:pt-40">
      <div className="mx-auto grid max-w-[1240px] grid-cols-1 items-center gap-14 px-6 lg:grid-cols-[5fr_7fr] lg:gap-20">
        <AnimateIn className="mx-auto w-full max-w-[26rem] lg:mx-0">
          <div className="relative pb-5 pr-5">
            <div aria-hidden className="absolute bottom-0 left-5 right-0 top-5 rounded-[28px] bg-mint" />
            <div className="relative overflow-hidden rounded-[24px] bg-panel">
              <img
                src="/profile.webp"
                width={600}
                height={899}
                alt={tr("Mário Doman")}
                loading="lazy"
                decoding="async"
                className="aspect-[4/5] w-full object-cover object-top"
              />
              <span className="absolute bottom-4 left-4 rounded-full bg-ink px-4 py-2 text-[0.72rem] font-extrabold uppercase tracking-[0.1em] text-white">
                {tr("Mário Doman · vývojár")}
              </span>
            </div>
          </div>
        </AnimateIn>

        <div>
          <AnimateIn>
            <p className="mb-5 text-[0.8rem] font-bold uppercase tracking-[0.12em] text-body">{tr("Kto za tým stojí")}</p>
          </AnimateIn>
          <KineticHeading
            as="h2"
            segments={tr([
              { text: "Za každým projektom" },
              { text: "je reálny človek.", className: "text-quiet" },
            ])}
            className="font-heading text-title font-black text-ink"
          />
          <AnimateIn delay={0.15}>
            <div className="mt-7 space-y-4 text-[1.1rem] leading-[1.7] text-body">
              <p>{tr("Webstránky a e-shopy robíme pre firmy, ktoré chcú rásť. Navrhuje a programuje ich")}{" "}
                <span className="font-bold text-ink">{tr("Mário Doman")}</span>{tr(", spoločnosť DOMAN s.r.o. vedie konateľka ")}<span className="font-bold text-ink">{tr("Mária Domanová")}</span>{"."}</p>
              <p>{tr("Sídlo máme v Cabaji-Čápore pri Nitre a pracujeme pre firmy z celého Slovenska.")}
                {/* The Nitra page is Slovak only. Underlined: a link inside a sentence must not rely on colour alone */}
                {locale === "sk" && <>{" "}<Link to="/tvorba-webstranok-nitra/" className="font-bold text-ink underline underline-offset-4 hover:text-blue-ink">Weby pre firmy z Nitry a okolia</Link>.</>}</p>
              <p>{tr("Každý projekt berieme osobne – preto ponúkame návrh zadarmo. Nechceme predávať. Chceme, aby ste videli, čo pre vás vieme spraviť.")}</p>
            </div>
            <div className="mt-9 flex flex-wrap items-center gap-x-6 gap-y-4">
              <a
                href={localLink("tel:+421910803993")}
                className="inline-flex items-center gap-2.5 rounded-full bg-ink px-6 py-3.5 text-[1rem] font-extrabold text-white transition-colors hover:bg-[#26104D]"
              >
                {locale === "en" ? <Mail size={17} className="text-mint" /> : <Phone size={17} className="text-mint" />}{tr("+421 910 803 993")}
              </a>
              <Link to={localLink("/o-nas/")} className="text-[1rem] font-bold text-ink underline underline-offset-4 hover:text-blue-ink">{tr("Viac o nás →")}</Link>
            </div>
          </AnimateIn>
        </div>
      </div>
    </section>
  );
}
