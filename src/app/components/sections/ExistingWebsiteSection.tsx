import { Link } from "react-router";
import { useI18n } from "../../i18n/LocaleContext";
import { AnimateIn } from "../AnimateIn";
import { SectionHeading } from "../fx/SectionHeading";

// Prices and terms as on the two pages (MaintenancePage, WordPressRepairPage)
const services = [
  {
    title: "Napíšte, čo treba zmeniť, a my to urobíme.",
    text: "Nový text, cena alebo fotka: drobné úpravy do 30 minút mesačne sú v cene. K tomu zálohy, aktualizácie a sledovanie, či web funguje. Bez viazanosti.",
    price: "30 € mesačne",
    link: { to: "/sprava-webu/", label: "Správa webu" },
  },
  {
    title: "Web na WordPresse nefunguje? Opravíme ho.",
    text: "Hlási chybu alebo sa rozsypal po aktualizácii? Prvá kontrola je zadarmo, cenu poznáte vopred a platíte až po oprave. Napadnutý web vyčistíme od 199 €.",
    price: "od 50 €",
    link: { to: "/oprava-wordpress-webu/", label: "Oprava WordPress webu" },
  },
];

/** For visitors who already have a website. Slovak only, like the two pages it leads to */
export function ExistingWebsiteSection() {
  const { locale } = useI18n();
  if (locale !== "sk") return null;
  return (
    <section className="pt-28 md:pt-36">
      <div className="mx-auto max-w-[1240px] px-6">
        <SectionHeading
          eyebrow="Už web máte?"
          segments={[{ text: "Postaráme sa aj o web,", br: true }, { text: "ktorý robil niekto iný.", className: "text-quiet" }]}
          sub="Na WordPresse aj na mieru. Nový web si kvôli tomu objednávať nemusíte."
          className="mb-14"
        />
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          {services.map((service, i) => (
            <AnimateIn key={service.title} delay={i * 0.06} className="h-full">
              <div className="flex h-full flex-col rounded-[28px] border border-line bg-white p-6 sm:p-10">
                <h3 className="text-[1.5rem] font-black leading-tight tracking-[-0.015em] text-ink">{service.title}</h3>
                <p className="mt-4 text-[1.05rem] leading-relaxed text-body">{service.text}</p>
                <div className="mt-auto flex flex-wrap items-baseline justify-between gap-x-6 gap-y-3 pt-8">
                  <span className="text-[1.25rem] font-black text-ink">{service.price}</span>
                  <Link to={service.link.to} className="font-bold text-ink underline underline-offset-4 hover:text-blue-ink">
                    {service.link.label}{" →"}
                  </Link>
                </div>
              </div>
            </AnimateIn>
          ))}
        </div>
      </div>
    </section>
  );
}
