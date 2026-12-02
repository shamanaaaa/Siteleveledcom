import { LanguageSwitch } from "./LanguageSwitch";
import { useI18n } from "../../i18n/LocaleContext";
import { useState, useEffect, type MouseEvent } from "react";
import { Link, useLocation } from "react-router";
import { Menu, X } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { Wordmark } from "./Logo";

// `hash` = section on the home page, `to` = its own route (trailing slash: the canonical URL)
const navLinks: { label: string; hash?: string; to?: string }[] = [
  { label: "Služby", to: "/sluzby/" },
  { label: "Cenník", to: "/cennik/" },
  { label: "Portfólio", hash: "portfolio" },
  { label: "Referencie", hash: "referencie" },
  { label: "FAQ", hash: "faq" },
  { label: "SEO audit", to: "/seo-audit/" },
];

export function Navbar() {
  const { t: tr, link: localLink, locale } = useI18n();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [ctaCovered, setCtaCovered] = useState(false);
  const location = useLocation();
  const proposalLink = location.pathname === "/redizajn-webu/" ? "/redizajn-webu/#formular" : localLink("/#formular");
  // On the Christmas giveaway's pages (Slovak only) the floating mobile CTA leads to the entry form
  const contest = location.pathname.startsWith("/vianoce/");

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [location]);

  // Hide the floating mobile CTA while the lead form or the footer is on screen so it
  // never covers the submit button, the footer's own CTA or the closing wordmark
  useEffect(() => {
    const targets = [
      document.getElementById("formular"),
      document.getElementById("prihlaska"),
      document.getElementById("site-footer"),
    ].filter((el): el is HTMLElement => el !== null);
    if (targets.length === 0) {
      setCtaCovered(false);
      return;
    }
    const onScreen = new Set<Element>();
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) onScreen.add(entry.target);
          else onScreen.delete(entry.target);
        }
        setCtaCovered(onScreen.size > 0);
      },
      { rootMargin: "0px 0px -15% 0px" }
    );
    targets.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [location.pathname]);

  const scrollTo = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
    }
  };

  const handleProposalClick = (event: MouseEvent<HTMLAnchorElement>) => {
    if (location.pathname === proposalLink.split("#")[0]) {
      if (location.pathname === localLink("/")) event.preventDefault();
      // Scroll again even when the URL already ends in #formular.
      scrollTo("formular");
    }
  };

  return (
    <>
      <nav className="fixed left-0 right-0 top-0 z-50">
        <div
          className={`border-b bg-[#FAFAFA]/85 backdrop-blur-xl transition-colors duration-300 ${
            scrolled ? "border-line" : "border-transparent"
          }`}
        >
          <div className="mx-auto flex h-[72px] max-w-[1300px] items-center justify-between gap-4 px-5 sm:px-6">
            <Link
              to={localLink("/")}
              aria-label={tr("SiteLeveled, úvodná stránka")}
              onClick={(e) => {
                if (location.pathname === localLink("/")) {
                  e.preventDefault();
                  window.scrollTo({ top: 0, behavior: "smooth" });
                }
              }}
              className="flex items-center"
            >
              <Wordmark />
            </Link>

            {/* Desktop Nav */}
            <div className="hidden items-center gap-7 lg:flex">
              {navLinks.map((link) => (
                <Link
                  key={link.label}
                  to={localLink(link.to ?? `/#${link.hash}`)}
                  onClick={(e) => {
                    if (link.hash && location.pathname === localLink("/")) {
                      e.preventDefault();
                      scrollTo(link.hash);
                    }
                  }}
                  className="text-[0.94rem] font-medium text-ink transition-colors duration-200 hover:text-blue-ink"
                >
                  {tr(link.label)}
                </Link>
              ))}
            </div>

            <div className="flex items-center gap-2 sm:gap-3">
              <LanguageSwitch />
              <Link
                to={proposalLink}
                onClick={handleProposalClick}
                className="hidden items-center gap-3 rounded-[14px] bg-ink px-5 py-3 text-white shadow-[0_12px_28px_-12px_rgba(17,1,40,0.6)] transition-[background-color,transform] duration-200 hover:-translate-y-px hover:bg-[#26104D] lg:inline-flex"
              >
                <span className="text-[0.8rem] font-extrabold uppercase tracking-[0.06em]">{tr("Návrh zadarmo")}</span>
                {locale !== "en" && <span className="text-[0.95rem] font-black text-mint">24 h</span>}
              </Link>

              {/* Mobile toggle */}
              <button
                className="flex h-11 w-11 items-center justify-center rounded-[14px] border border-line bg-white text-ink lg:hidden"
                aria-label={tr(mobileOpen ? "Zavrieť menu" : "Otvoriť menu")}
                aria-expanded={mobileOpen}
                onClick={() => setMobileOpen(!mobileOpen)}
              >
                {mobileOpen ? <X size={20} /> : <Menu size={20} />}
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Mobile Menu */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="fixed inset-0 z-40 overflow-y-auto bg-page px-6 pt-24 pb-10 lg:hidden"
          >
            <div className="relative flex flex-col">
              {navLinks.map((link, i) => (
                <motion.div
                  key={link.label}
                  initial={{ opacity: 0, y: 24 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.06 + i * 0.07, duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                  className="border-b border-line"
                >
                  <Link
                    to={localLink(link.to ?? `/#${link.hash}`)}
                    onClick={(e) => {
                      setMobileOpen(false);
                      if (link.hash && location.pathname === localLink("/")) {
                        e.preventDefault();
                        scrollTo(link.hash);
                      }
                    }}
                    className="flex items-baseline gap-4 py-5 text-[1.9rem] font-black tracking-[-0.02em] text-ink transition-colors hover:text-blue-ink"
                  >
                    <span className="font-mono text-[0.75rem] font-medium text-blue-ink">{"0"}{tr(i + 1)}
                    </span>
                    {tr(link.label)}
                  </Link>
                </motion.div>
              ))}
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
                className="mt-8"
              >
                <Link
                  to={proposalLink}
                  onClick={(e) => {
                    setMobileOpen(false);
                    handleProposalClick(e);
                  }}
                  className="flex items-center justify-between rounded-[20px] bg-ink px-6 py-4 text-white shadow-[0_22px_44px_-18px_rgba(17,1,40,0.6)]"
                >
                  <span className="text-[1.1rem] font-extrabold">{tr("Chcem návrh zadarmo")}</span>
                  <span className="text-[1rem] font-black text-mint">{locale === "en" ? "→" : "24 h →"}</span>
                </Link>
              </motion.div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mobile floating CTA. Part of the first paint: a real link that works before the JavaScript arrives */}
      <AnimatePresence initial={false}>
        {!ctaCovered && !mobileOpen && (
          <motion.aside
            aria-label={contest ? "Prihlásiť sa do súťaže" : tr("Chcem návrh zadarmo")}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            transition={{ duration: 0.25 }}
            className="fixed bottom-5 left-3 right-3 z-50 lg:hidden"
          >
            {contest ? (
              <Link
                to="/vianoce/#prihlaska"
                onClick={(event) => {
                  if (location.pathname !== "/vianoce/") return;
                  event.preventDefault();
                  scrollTo("prihlaska");
                }}
                className="flex w-full items-center justify-between rounded-[18px] bg-ink px-5 py-3.5 text-white shadow-[0_18px_40px_-12px_rgba(17,1,40,0.6)]"
              >
                <span className="text-[1rem] font-extrabold">Prihlásiť sa do súťaže</span>
                <span className="text-[0.95rem] font-black text-mint">🎁 →</span>
              </Link>
            ) : (
              <Link
                to={proposalLink}
                onClick={handleProposalClick}
                className="flex w-full items-center justify-between rounded-[18px] bg-ink px-5 py-3.5 text-white shadow-[0_18px_40px_-12px_rgba(17,1,40,0.6)]"
              >
                <span className="text-[1rem] font-extrabold">{tr("Chcem návrh zadarmo")}</span>
                <span className="text-[0.95rem] font-black text-mint">{locale === "en" ? "→" : "24 h →"}</span>
              </Link>
            )}
          </motion.aside>
        )}
      </AnimatePresence>
    </>
  );
}
