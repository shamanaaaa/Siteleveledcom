import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router";
import { X } from "lucide-react";
import { useI18n } from "../../i18n/LocaleContext";
import { counterpart, preferredLocale, routeMatch, type Locale } from "../../i18n/routes";

export const LANGUAGE_KEY = "siteleveled-language";
export const DISMISS_KEY = "siteleveled-language-dismissed";
function remember(locale: Locale) {
  try { localStorage.setItem(LANGUAGE_KEY, locale); } catch { /* The link still works. */ }
}
/** `dark` for the city dialog, which keeps the night panel colours */
export function LanguageSwitch({ dark = false }: { dark?: boolean }) {
  const { locale } = useI18n();
  const location = useLocation();
  const equivalent = Boolean(routeMatch(location.pathname));
  return <nav aria-label={locale === "en" ? "Language" : "Jazyk"} className="flex shrink-0 items-center gap-1 text-xs">
    {(["sk", "en"] as const).map(target => <Link
      key={target}
      lang={target}
      hrefLang={target}
      to={counterpart(location.pathname, target, location.search, location.hash)}
      onClick={() => remember(target)}
      aria-current={locale === target ? "page" : undefined}
      aria-label={!equivalent && target === "en" ? "EN home – English homepage" : target === "en" ? "EN – English" : "SK – Slovenčina"}
      className={`rounded-lg px-2 py-2 font-mono text-[0.75rem] font-bold focus-visible:outline-2 focus-visible:outline-blue ${locale === target ? (dark ? "bg-white text-ink" : "bg-ink text-white") : dark ? "text-lilac hover:text-white" : "text-subtle hover:text-ink"}`}
    >{!equivalent && target === "en" ? "EN home" : target.toUpperCase()}</Link>)}
  </nav>;
}
export function LanguageSuggestion() {
  const { locale } = useI18n();
  const location = useLocation();
  const [suggested, setSuggested] = useState<Locale | null>(null);
  const [dismissed, setDismissed] = useState(false);
  useEffect(() => {
    let saved: string | null = null;
    let hidden = false;
    try { saved = localStorage.getItem(LANGUAGE_KEY); } catch { /* Optional storage. */ }
    try { hidden = sessionStorage.getItem(DISMISS_KEY) === "1"; } catch { /* Optional storage. */ }
    let languages: readonly string[] = [];
    try { languages = navigator.languages?.length ? navigator.languages : [navigator.language]; } catch { /* International fallback. */ }
    const target = preferredLocale(languages, saved);
    setSuggested(!hidden && target !== locale ? target : null);
  }, [locale, location.pathname]);
  if (!suggested || dismissed) return null;
  const isEnglish = suggested === "en";
  const dismiss = () => {
    setDismissed(true);
    try { sessionStorage.setItem(DISMISS_KEY, "1"); } catch { /* State still dismisses it. */ }
  };
  return <aside lang={suggested} aria-label={isEnglish ? "Language suggestion" : "Odporúčaný jazyk"} className="fixed bottom-24 left-4 right-4 z-50 mx-auto flex max-w-lg items-center gap-3 rounded-2xl border border-line bg-white p-4 text-sm text-ink shadow-[0_24px_48px_-20px_rgba(17,1,40,0.35)] lg:bottom-6">
    <Link lang={suggested} hrefLang={suggested} to={counterpart(location.pathname, suggested, location.search, location.hash)} onClick={() => { remember(suggested); setSuggested(null); }} className="flex-1 underline underline-offset-4">
      {isEnglish ? "Prefer English? Visit the English version." : "Uprednostňujete slovenčinu? Prejsť na slovenskú verziu."}
    </Link>
    <button type="button" onClick={dismiss} aria-label={isEnglish ? "Dismiss language suggestion" : "Zavrieť odporúčanie jazyka"} className="p-2"><X size={18} /></button>
  </aside>;
}
