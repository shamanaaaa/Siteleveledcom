import { useI18n } from "../../i18n/LocaleContext";
import { Marquee } from "../fx/Marquee";

const items = [
  "Návrh do 24 hodín",
  "Web do 7 dní",
  "E-shop do 14 dní",
  "Platba až po spustení",
  "Bez záväzkov",
  "Žiadne skryté poplatky",
  "martinarydza.sk",
  "mdfoto.sk",
  "zuzu-photo.sk",
  "nosekrst.sk",
  "fotkynavyber.sk",
  "sanifix.sk",
  "zeriavynitra.sk",
  "jogaslaskou.sk",
  "springnitra.sk",
];

export function TrustStrip() {
  const { t: tr } = useI18n();
  return (
    <section aria-label={tr("Referencie v skratke")} className="mt-20 border-y border-line py-5 sm:mt-24">
      <Marquee duration={52} rowClassName="gap-9 pr-9">
        {items.map((item) => (
          <span key={item} className="flex items-center gap-9 whitespace-nowrap">
            {/* Domains stay lower case, the promises read as labels */}
            <span className={`text-[0.92rem] font-bold tracking-[0.08em] text-subtle ${item.endsWith(".sk") ? "" : "uppercase"}`}>
              {tr(item)}
            </span>
            <span aria-hidden className="h-2 w-2 rotate-45 bg-blue" />
          </span>
        ))}
      </Marquee>
    </section>
  );
}
