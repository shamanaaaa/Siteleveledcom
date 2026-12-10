import { useI18n } from "../../i18n/LocaleContext";
import { Facebook } from "lucide-react";
import { AnimateIn } from "../AnimateIn";
import { SectionHeading } from "../fx/SectionHeading";
import { GoogleReviews } from "./GoogleReviews";

// Recommendations from the SiteLeveled Facebook page, quoted as written
const testimonials = [
  {
    text: "Mária vrelo odporúčam každému, kto túži po svojej vysnívanej webovej stránke 😊 Tá moja je podľa mňa úplne dokonalá 😊 veď posúďte sami: zuzu-photo.sk. Mário je kreatívny, trpezlivý a hlavne veľmi šikovný. Ďakujem! 🙏🙏🙏👏",
    author: "Zuzana Kondeková",
    site: "zuzu-photo.sk",
    pull: "Mário je kreatívny, trpezlivý a hlavne veľmi šikovný",
    tone: "bg-mint text-ink",
  },
  {
    text: "Oceňujem ľudský a „polopatistický“ prístup, keďže nie som moc technický typ. Resuscitovali sme moju staršiu webku, všetko išlo hladko, skvelá komunikácia a rýchle reakcie na požiadavky. Som veľmi spokojná a môžem odporúčať ďalej 🙂",
    author: "Zuzana Khala",
    site: "jogaslaskou.sk",
    pull: "Resuscitovali sme moju staršiu webku, všetko išlo hladko",
    tone: "bg-blue text-white",
  },
  {
    text: "Určite odporúčam každému, kto hľadá niekoho šikovného a spoľahlivého 👌 Pán mi robil prerábku mojej webovej stránky a všetko prebehlo super. Výborná komunikácia, ochota a profesionálny prístup. Vždy vedel poradiť a výsledok dopadol ešte lepšie, ako som čakala ☺️",
    author: "Jaja Bieliková",
    site: "springnitra.sk",
    pull: "Vždy vedel poradiť a výsledok dopadol ešte lepšie, ako som čakala",
    tone: "bg-sun text-ink",
  },
];

/** The review as written, with its key sentence marked. Without a match (a translation that words it differently) it stays plain */
function Highlighted({ text, part, open, close }: { text: string; part: string; open: string; close: string }) {
  const at = text.indexOf(part);
  if (at < 0) return <p>{open}{text}{close}</p>;
  return (
    <p>
      {open}{text.slice(0, at)}
      <mark className="rounded-md bg-mint-soft px-1 font-bold text-ink [box-decoration-break:clone]">{part}</mark>
      {text.slice(at + part.length)}{close}
    </p>
  );
}

export function TestimonialsSection() {
  const { t: tr, link: localLink, locale } = useI18n();
  const [open, close] = locale === "en" ? ["“", "”"] : ["„", "“"];
  return (
    <section id="referencie" className="scroll-mt-20 pt-28 md:pt-36">
      <div className="mx-auto max-w-[1240px] px-6">
        <SectionHeading
          eyebrow={tr("Referencie")}
          segments={tr([
            { text: "Čo hovoria" },
            { text: "naši klienti.", className: "text-quiet" },
          ])}
          className="mb-14"
        />

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
          {testimonials.map((t, i) => (
            <AnimateIn key={t.author} delay={i * 0.08} className="h-full">
              <figure className="flex h-full flex-col rounded-card border border-line bg-white p-7 sm:p-8">
                <blockquote className="flex-1 text-[1.12rem] leading-[1.6] text-body">
                  <Highlighted text={tr(t.text)} part={tr(t.pull)} open={open} close={close} />
                </blockquote>
                <figcaption className="mt-7 flex items-center gap-3 border-t border-line-soft pt-5">
                  <span aria-hidden className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-[0.85rem] font-extrabold ${t.tone}`}>
                    {tr(t.author.split(" ").map((n) => n[0]).join(""))}
                  </span>
                  <span className="min-w-0">
                    <span className="block text-[1rem] font-extrabold text-ink">{tr(t.author)}</span>
                    <a
                      href={localLink(`https://www.${t.site}`)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[0.9rem] text-blue-ink underline underline-offset-2"
                    >
                      {tr(t.site)}
                    </a>
                  </span>
                  <span className="ml-auto inline-flex items-center gap-1.5 rounded-full bg-panel px-2.5 py-1.5 font-mono text-[0.66rem] font-bold uppercase tracking-[0.08em] text-body">
                    <Facebook aria-hidden size={12} />{tr("Facebook")}
                  </span>
                </figcaption>
              </figure>
            </AnimateIn>
          ))}
        </div>

        <GoogleReviews />
      </div>
    </section>
  );
}
