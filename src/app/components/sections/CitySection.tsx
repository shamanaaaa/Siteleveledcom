import { useI18n } from "../../i18n/LocaleContext";
import { AnimateIn } from "../AnimateIn";
import { SectionHeading } from "../fx/SectionHeading";
import { PixelCity } from "../city/PixelCity";

/** The pixel city of clients (each building opens its project; /mesto/<id>/ links open one directly) */
export function CitySection() {
  const { t: tr } = useI18n();
  return (
    <section className="pt-28 md:pt-36">
      <div className="mx-auto max-w-[1240px] px-4 sm:px-6">
        <SectionHeading
          eyebrow={tr("SiteLeveled City")}
          segments={tr([
            { text: "Každý klient je budova." },
            { text: "Kliknite na ňu a pozrite si projekt.", className: "text-quiet" },
          ])}
          className="px-2 sm:px-0"
        />
        <div className="mt-12 grid grid-cols-1 items-end gap-10 lg:grid-cols-[4fr_8fr]">
          <AnimateIn className="px-2 sm:px-0 lg:pb-6">
            <p className="text-[1.1rem] leading-relaxed text-body">
              {tr("Mesto rastie s každým spusteným webom. Svoju budovu si klient môže poslať ďalej ako odkaz.")}
            </p>
          </AnimateIn>
          <AnimateIn delay={0.1}>
            <div className="rounded-card bg-night p-4 shadow-[0_44px_90px_-36px_rgba(17,1,40,0.5)] sm:p-6">
              <PixelCity />
            </div>
          </AnimateIn>
        </div>
      </div>
    </section>
  );
}
