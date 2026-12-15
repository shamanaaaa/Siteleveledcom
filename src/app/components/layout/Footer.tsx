import { useI18n } from "../../i18n/LocaleContext";
import { Link, useLocation } from "react-router";
import { Linkedin, Facebook } from "lucide-react";
import { Wordmark } from "./Logo";

// Every content page is linked here: crawlers find pages through links (trailing slash = canonical URL)
const navLinks = [
  { label: "Ako to funguje", hash: "ako-to-funguje" },
  { label: "Služby", href: "/sluzby/" },
  { label: "Tvorba e-shopu", href: "/tvorba-eshopu/" },
  { label: "Redizajn webu", href: "/redizajn-webu/", skOnly: true },
  { label: "SEO optimalizácia webu", href: "/seo-optimalizacia-webu/", skOnly: true },
  { label: "Správa webu", href: "/sprava-webu/", skOnly: true },
  { label: "Oprava WordPress webu", href: "/oprava-wordpress-webu/", skOnly: true },
  { label: "Tvorba webstránok Nitra", href: "/tvorba-webstranok-nitra/", skOnly: true },
  { label: "Cenník", href: "/cennik/" },
  { label: "Portfólio", href: "/portfolio/" },
  { label: "Proces spolupráce", href: "/proces/" },
  { label: "O nás", href: "/o-nas/" },
  { label: "SEO audit zadarmo", href: "/seo-audit/" },
  { label: "Blog", href: "/blog/", skOnly: true },
  { label: "Kontakt", href: "/kontakt/" },
];

export function Footer() {
  const { t: tr, link: localLink, locale } = useI18n();
  const location = useLocation();
  const proposalLink = location.pathname === "/redizajn-webu/" ? "/redizajn-webu/#formular" : localLink("/#formular");

  const scrollTo = (id: string) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
  };

  const heading = "text-[0.75rem] font-bold uppercase tracking-[0.12em] text-body";
  const linkClass = "text-[0.94rem] text-ink transition-colors hover:text-blue-ink";

  return (
    <footer id="site-footer" className="border-t border-line bg-page">
      <div className="mx-auto max-w-[1240px] px-6 pt-20 pb-10">
        {/* Top row: brand and the one call to action */}
        <div className="flex flex-col gap-8 border-b border-line pb-14 md:flex-row md:items-end md:justify-between">
          <div className="max-w-md">
            <Link to={localLink("/")} aria-label={tr("SiteLeveled, úvodná stránka")} className="inline-flex">
              <Wordmark />
            </Link>
            <p className="mt-5 text-[2rem] font-black leading-[1.1] tracking-[-0.02em] text-ink">
              {tr("Vylevelujte")} <span className="text-quiet">{tr("svoju stránku.")}</span>
            </p>
            <p className="mt-2 text-[0.98rem] text-body">{tr("Návrh webstránky – do 24 hodín, zadarmo.")}</p>
          </div>
          <Link
            to={proposalLink}
            onClick={() => {
              if (location.pathname === proposalLink.split("#")[0]) scrollTo("formular");
            }}
            className="inline-flex items-center justify-between gap-5 self-start rounded-[18px] bg-ink px-7 py-4 text-white shadow-[0_18px_40px_-16px_rgba(17,1,40,0.55)] transition-[background-color,transform] duration-200 hover:-translate-y-px hover:bg-[#26104D] md:self-auto"
          >
            <span className="text-[1.05rem] font-extrabold">{tr("Chcem návrh zadarmo")}</span>
            <span className="text-[1rem] font-black text-mint">{locale === "en" ? "→" : "24 h →"}</span>
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-12 pt-14 sm:grid-cols-2 lg:grid-cols-[1.3fr_1.4fr_1fr_1fr]">
          {/* Company */}
          <div>
            <p className={heading}>{tr("Firma")}</p>
            <div className="mt-5 space-y-1 text-[0.9rem] leading-relaxed text-body">
              <p className="font-bold text-ink">{tr("DOMAN s.r.o.")}</p>
              <p>{tr("IČO: 47 912 383")}</p>
              <p>{tr("Ulica Funduše 1165/26")}</p>
              <p>{tr("Cabaj-Čápor 951 17")}</p>
              <p>{tr("Konateľka: Mária Domanová")}</p>
              <p>{tr("Zapísaná v OR Okresného súdu Nitra, oddiel Sro, vložka č. 37856/N")}</p>
            </div>
          </div>

          {/* Navigation */}
          <div>
            <p className={heading}>{tr("Navigácia")}</p>
            <div className="mt-5 grid grid-cols-1 gap-x-6 gap-y-2.5 sm:grid-cols-2">
              {navLinks.filter((link) => !(link.skOnly && locale === "en")).map((link) => (
                <span key={link.label}>
                  {link.hash ? (
                    <Link
                      to={localLink(`/#${link.hash}`)}
                      onClick={(e) => {
                        if (window.location.pathname === "/") {
                          e.preventDefault();
                          scrollTo(link.hash!);
                        }
                      }}
                      className={`cursor-pointer ${linkClass}`}
                    >
                      {tr(link.label)}
                    </Link>
                  ) : (
                    <Link to={localLink(link.href!)} className={linkClass}>
                      {tr(link.label)}
                    </Link>
                  )}
                </span>
              ))}
            </div>
          </div>

          {/* Čo dostanete */}
          <div>
            <p className={heading}>{tr("Čo dostanete zadarmo")}</p>
            <div className="mt-5 flex flex-col gap-2.5 text-[0.94rem] text-body">
              <span>{tr("Vizuálny návrh hlavnej stránky")}</span>
              <span>{tr("Štruktúra celého webu")}</span>
              <span>{tr("Základný koncept textov")}</span>
              <span>{tr("Odporúčania dizajnu")}</span>
              <span>{tr("Cenová ponuka realizácie")}</span>
            </div>
          </div>

          {/* Contact */}
          <div>
            <p className={heading}>{tr("Kontakt")}</p>
            <div className="mt-5 flex flex-col gap-2.5">
              <a href={localLink("mailto:info@siteleveled.com")} className={`font-bold ${linkClass}`}>{tr("info@siteleveled.com")}</a>
              {locale !== "en" && <a href={localLink("tel:+421910803993")} className={`font-bold ${linkClass}`}>{tr("+421 910 803 993")}</a>}
              <div className="mt-2 flex items-center gap-2">
                <a
                  href={localLink("https://www.linkedin.com/in/m%C3%A1rio-doman-65b08663/")}
                  className="flex h-11 w-11 items-center justify-center rounded-xl border border-line bg-white text-ink transition-colors hover:border-ink"
                  aria-label={tr("LinkedIn")}
                >
                  <Linkedin size={18} />
                </a>
                <a
                  href={localLink("https://www.facebook.com/profile.php?id=61591427407101")}
                  className="flex h-11 w-11 items-center justify-center rounded-xl border border-line bg-white text-ink transition-colors hover:border-ink"
                  aria-label={tr("Facebook")}
                >
                  <Facebook size={18} />
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="mt-16 flex flex-col items-center justify-between gap-4 border-t border-line pt-8 sm:flex-row">
          <p className="text-[0.85rem] text-subtle" suppressHydrationWarning>{"© "}{tr(new Date().getFullYear())}{tr(" siteleveled.com – DOMAN s.r.o.")}</p>
          <Link
            to={localLink("/ochrana-osobnych-udajov/")}
            className="text-[0.85rem] text-subtle underline-offset-4 transition-colors hover:text-ink hover:underline"
          >{tr("Ochrana osobných údajov")}</Link>
        </div>
      </div>
    </footer>
  );
}
