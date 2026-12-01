import { useI18n } from "../../i18n/LocaleContext";
import { useState } from "react";
import { Link } from "react-router";
import { ArrowRight, ExternalLink } from "lucide-react";
import { SectionHeading } from "../fx/SectionHeading";
import { IMAGE_SIZES, imageSrcSet, localizedImage, projectPreviewDimensions } from "../../lib/images";

interface Project {
  name: string;
  url: string;
  image: string;
  category: string;
  built: string;
  /** A recommendation the client left on the SiteLeveled Facebook page */
  review?: { text: string; author: string };
}

const projects: Project[] = [
  {
    name: "martinarydza.sk",
    url: "https://www.martinarydza.sk",
    image: "/martinarydza-preview.webp",
    category: "Finančná sprostredkovateľka, Bratislava",
    built: "Osobný web s hypotekárnou kalkulačkou, blogom, e-bookom zadarmo, referenciami klientov a kontaktným formulárom.",
  },
  {
    name: "springnitra.sk",
    url: "https://www.springnitra.sk",
    image: "/springnitra-preview.webp",
    category: "Estetické štúdio, Nitra",
    built: "Prerábka webu salónu: služby, značky, stránka o Fusion Plasma a online rezervácia termínov.",
    review: { text: "Vždy vedel poradiť a výsledok dopadol ešte lepšie, ako som čakala.", author: "Jaja Bieliková" },
  },
  {
    name: "jogaslaskou.sk",
    url: "https://www.jogaslaskou.sk",
    image: "/jogaslaskou-preview.webp",
    category: "Jogové štúdio, Pezinok",
    built: "Staršia webka dostala nový život: lekcie, eventy a pobyty, galéria a časté otázky.",
    review: {
      text: "Resuscitovali sme moju staršiu webku, všetko išlo hladko, skvelá komunikácia a rýchle reakcie na požiadavky.",
      author: "Zuzana Khala",
    },
  },
  {
    name: "zuzu-photo.sk",
    url: "https://www.zuzu-photo.sk",
    image: "/zuzu-photo-preview.webp",
    category: "Fotografka",
    built: "Jednostránkové portfólio s galériou, kontaktom a napojením na sociálne siete.",
    review: { text: "Mário je kreatívny, trpezlivý a hlavne veľmi šikovný.", author: "Zuzana Kondeková" },
  },
  {
    name: "sanifix.sk",
    url: "https://sanifix.sk",
    image: "/sanifix-preview.webp",
    category: "Katalóg a servis kúpeľňového vybavenia",
    built: "Katalóg s akciami značiek, nezáväzný dopyt na produkt, online nahlásenie servisu a administrácia servisných zákaziek.",
  },
  {
    name: "zeriavynitra.sk",
    url: "https://www.zeriavynitra.sk",
    image: "/zeriavynitra-preview.webp",
    category: "Žeriavnícke práce, Nitra",
    built: "Technický nákres žeriavu, prehľad techniky, spolupráca v piatich krokoch a formulár na nezáväzný dopyt.",
  },
  {
    name: "mdfoto.sk",
    url: "https://www.mdfoto.sk",
    image: "/mdfoto-preview.webp",
    category: "Fotografické štúdio, Nitra",
    built: "Tmavý elegantný web s rýchlou galériou a výraznými tlačidlami na rezerváciu fotenia.",
  },
  {
    name: "nosekrst.sk",
    url: "https://www.nosekrst.sk",
    image: "/nosekrst-preview.webp",
    category: "Preprava ťažkej techniky",
    built: "Firemná prezentácia, ktorá buduje dôveru u priemyselných klientov a uľahčuje prvý kontakt.",
  },
  {
    name: "fotkynavyber.sk",
    url: "https://www.fotkynavyber.sk",
    image: "/fotkynavyber-preview.webp",
    category: "Webová aplikácia pre fotografov",
    built: "Online galérie, výber fotiek, automatické e-maily a export do CSV v jednom dashboarde.",
  },
];

function ProjectCard({ project, index, active }: { project: Project; index: number; active: boolean }) {
  const { t: tr, link: localLink, locale: language } = useI18n();
  const [open, close] = language === "en" ? ["“", "”"] : ["„", "“"];
  return (
    // Phones show every card; from lg the list on the left picks the one shown here
    <article
      id={`projekt-${index + 1}`}
      className={`rounded-card bg-night p-3 text-white shadow-[0_44px_90px_-36px_rgba(17,1,40,0.5)] sm:p-[18px] ${active ? "" : "lg:hidden"}`}
    >
      <div className="flex items-center justify-between gap-3 px-1.5 pb-3.5 pt-1 font-mono text-[0.72rem] sm:text-[0.78rem]">
        <span className="min-w-0 truncate text-lilac">{tr(project.category)}</span>
        <span className="shrink-0 text-mint">{tr("● naživo")}</span>
      </div>
      <a
        href={localLink(project.url)}
        target="_blank"
        rel="noopener noreferrer"
        tabIndex={-1}
        aria-hidden
        className="block overflow-hidden rounded-[14px] bg-white"
      >
        <span className="flex items-center gap-1.5 bg-panel px-3 py-2.5">
          <span className="h-2 w-2 rounded-full bg-line-strong" />
          <span className="h-2 w-2 rounded-full bg-line-strong" />
          <span className="h-2 w-2 rounded-full bg-line-strong" />
          <span className="ml-2 truncate rounded-full bg-white px-3 py-0.5 font-mono text-[0.68rem] text-subtle">{project.url.replace(/^https:\/\//, "")}</span>
        </span>
        <img
          src={localizedImage(project.image, language)}
          srcSet={imageSrcSet(localizedImage(project.image, language), 1200)}
          sizes={IMAGE_SIZES}
          {...projectPreviewDimensions(project.image, language)}
          alt={language === "en" ? `Preview of ${project.name}` : `Ukážka webu ${project.name}`}
          loading="lazy"
          decoding="async"
          className="block h-auto w-full"
        />
      </a>
      <div className="px-2 pb-2 pt-6 sm:px-3">
        <h3 className="text-[1.6rem] font-black leading-none tracking-[-0.02em] text-white sm:text-[2rem]">{tr(project.name)}</h3>
        <p className="mt-3.5 text-[1rem] leading-relaxed text-[#E6E1F2] sm:text-[1.06rem]">{tr(project.built)}</p>
        {project.review && (
          <blockquote className="mt-4 text-[1rem] leading-relaxed text-mint sm:text-[1.06rem]">
            {open}{tr(project.review.text)}{close}
            <footer className="mt-1.5 text-[0.88rem] text-lilac-dim">{tr(project.review.author)}{tr(", odporúčanie na Facebooku")}</footer>
          </blockquote>
        )}
        <a
          href={localLink(project.url)}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-6 inline-flex min-h-[46px] items-center gap-2 rounded-full bg-white px-5 text-[0.9rem] font-extrabold text-ink transition-colors hover:bg-mint"
        >
          {tr("Pozrieť web naživo")}<ExternalLink size={15} />
        </a>
      </div>
    </article>
  );
}

export function PortfolioSection() {
  const { t: tr, link: localLink } = useI18n();
  const [active, setActive] = useState(0);

  return (
    <section id="portfolio" className="scroll-mt-20 pt-28 md:pt-36">
      <div className="mx-auto max-w-[1240px] px-4 sm:px-6">
        <SectionHeading
          eyebrow={tr("Portfólio")}
          segments={tr([
            { text: "Jeden web za druhým." },
            { text: "Každý je skutočný a môžete si ho hneď otvoriť.", className: "text-quiet" },
          ])}
          className="mb-12 px-2 sm:px-0 md:mb-16"
        />

        <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-[5fr_7fr]">
          <div className="hidden flex-col gap-2.5 lg:flex">
            {projects.map((project, i) => {
              const on = i === active;
              return (
                <button
                  key={project.name}
                  type="button"
                  aria-controls={`projekt-${i + 1}`}
                  aria-current={on ? "true" : undefined}
                  onClick={() => setActive(i)}
                  className={`flex w-full items-center gap-4 rounded-2xl border bg-white px-5 py-4 text-left transition-[border-color,box-shadow] duration-200 ${
                    on ? "border-ink shadow-[0_14px_32px_-20px_rgba(17,1,40,0.45)]" : "border-line hover:border-line-strong"
                  }`}
                >
                  <span className={`w-6 shrink-0 font-mono text-[0.8rem] font-bold ${on ? "text-blue-ink" : "text-subtle"}`}>{"0"}{i + 1}</span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[1.1rem] font-extrabold tracking-[-0.01em] text-ink">{tr(project.name)}</span>
                    <span className="mt-0.5 block truncate text-[0.88rem] text-subtle">{tr(project.category)}</span>
                  </span>
                  <ArrowRight aria-hidden size={18} className={on ? "text-ink" : "text-line-strong"} />
                </button>
              );
            })}
            <Link to={localLink("/portfolio/")} className="mt-3 self-start text-[1rem] font-bold text-ink underline underline-offset-4 hover:text-blue-ink">{tr("Všetky projekty aj s popisom riešenia →")}</Link>
          </div>

          <div className="flex flex-col gap-6 lg:sticky lg:top-24">
            {projects.map((project, i) => (
              <ProjectCard key={project.name} project={project} index={i} active={i === active} />
            ))}
          </div>
        </div>

        <p className="mt-10 text-center lg:hidden">
          <Link to={localLink("/portfolio/")} className="text-[1rem] font-bold text-ink underline underline-offset-4">{tr("Všetky projekty aj s popisom riešenia →")}</Link>
        </p>
      </div>
    </section>
  );
}
