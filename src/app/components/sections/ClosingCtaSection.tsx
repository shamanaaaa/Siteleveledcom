import { useI18n } from "../../i18n/LocaleContext";
import { AnimateIn } from "../AnimateIn";
import { KineticHeading } from "../fx/KineticHeading";
import { ProposalCta } from "../fx/ProposalCta";

export function ClosingCtaSection() {
  const { t: tr } = useI18n();
  return (
    <section className="px-2 pb-16 pt-28 md:pb-20 md:pt-40">
      <div className="mesh rounded-[26px] px-5 py-20 text-center sm:rounded-[32px] md:py-28">
        <KineticHeading
          as="h2"
          segments={tr([
            { text: "Získajte návrh vašej webstránky", br: true },
            { text: "do 24 hodín – bez rizika." },
          ])}
          className="mx-auto max-w-[76rem] font-heading text-[clamp(2.3rem,1.1rem+3.6vw,4.25rem)] font-black leading-[1.05] tracking-[-0.024em] text-ink"
        />
        <AnimateIn delay={0.15}>
          <p className="mx-auto mt-6 max-w-xl text-[1.1rem] leading-relaxed text-ink-2 sm:text-[1.3rem]">{tr("Zálohu neplatíte. Platíte až po spustení webu.")}</p>
          <ProposalCta className="mt-12" />
        </AnimateIn>
      </div>
    </section>
  );
}
