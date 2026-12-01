import { ArrowRight } from "lucide-react";
import { useI18n } from "../../i18n/LocaleContext";

/** The large dark "free proposal" button with its yellow badge. A real #formular link, so it works before the JavaScript arrives */
export function ProposalCta({ className = "" }: { className?: string }) {
  const { t: tr, link: localLink, locale } = useI18n();
  return (
    <div className={`relative inline-flex max-w-full ${className}`}>
      <span className="absolute -top-3 right-5 z-10 rounded-full bg-sun px-3 py-1 text-[0.66rem] font-extrabold uppercase tracking-[0.1em] text-ink sm:right-7 sm:text-[0.7rem]">
        {tr("Bez záväzkov")}
      </span>
      <a
        href={localLink("#formular")}
        className="group inline-flex max-w-full items-center gap-4 rounded-[20px] bg-ink px-6 py-[1.15rem] text-white shadow-[0_28px_56px_-18px_rgba(17,1,40,0.6)] transition-[background-color,transform] duration-200 hover:-translate-y-px hover:bg-[#26104D] sm:gap-5 sm:rounded-[22px] sm:px-10 sm:py-[1.35rem]"
      >
        <span className="text-[1.15rem] font-extrabold tracking-[-0.01em] sm:text-[1.4rem]">{tr("Chcem návrh zadarmo")}</span>
        <ArrowRight aria-hidden className="hidden h-5 w-5 text-mint transition-transform duration-200 group-hover:translate-x-1 sm:block" />
        <span aria-hidden className="h-8 w-px bg-white/25" />
        <span className="inline-flex items-baseline gap-2 whitespace-nowrap">
          <span className="hidden text-[0.9rem] text-lilac sm:inline">{locale === "en" ? "proposal" : "návrh"}</span>
          <span className="text-[1.6rem] font-black text-mint sm:text-[2rem]">{locale === "en" ? "€0" : "0 €"}</span>
        </span>
      </a>
    </div>
  );
}
