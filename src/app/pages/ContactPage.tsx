import { errorMessage } from "../i18n/errors";
import { useI18n } from "../i18n/LocaleContext";
import { useState } from "react";
import { Link } from "react-router";
import {
  Mail,
  Phone,
  Clock,
  MapPin,
  Linkedin,
  Facebook,
  Send,
  CheckCircle2,
} from "lucide-react";
import { AnimateIn } from "../components/AnimateIn";
import { motion, AnimatePresence } from "motion/react";
import { useTypedBeforeLoad } from "../lib/useTypedBeforeLoad";
import { trackEnquiry } from "../lib/analytics";
import { useTurnstile } from "../lib/turnstile";
import { GlowCard } from "../components/fx/GlowCard";
import { PageHero } from "../components/fx/PageHero";
import {
  chipActive,
  chipBase,
  chipIdle,
  inputBase,
  inputDefaultBorder,
  inputErrorBorder,
  labelBase,
} from "../components/forms/fieldStyles";

const SEND_FAILED = "Odoslanie zlyhalo. Skúste to o chvíľu znova alebo napíšte na info@siteleveled.com.";

const serviceOptions = ["Nový web", "E-shop", "Audit", "Správa", "Iné"];

export function ContactPage() {
  const { t: tr, link: localLink, locale: language } = useI18n();
  const [formData, setFormData] = useState({
    name: "",
    company: "",
    email: "",
    phone: "",
    service: "",
    message: "",
    website: "",
  });
  const [submitted, setSubmitted] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!formData.name.trim()) newErrors.name = "Povinné pole";
    if (!formData.company.trim()) newErrors.company = "Povinné pole";
    if (!formData.email.trim()) {
      newErrors.email = "Povinné pole";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = "Neplatný email";
    }
    return newErrors;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const newErrors = validate();
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }
    setErrors({});
    setSubmitError("");
    setIsLoading(true);
    // /api/navrh has no phone or service field, so both go into the notes of the admin email
    const notes = [
      formData.phone.trim() && `Telefón: ${formData.phone.trim()}`,
      formData.service && `Záujem: ${formData.service}`,
      formData.message.trim(),
    ]
      .filter(Boolean)
      .join("\n");
    try {
      const token = await turnstile.token();
      const res = await fetch("/api/navrh", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          locale: language,
          name: formData.name,
          email: formData.email,
          company: formData.company,
          notes,
          // Tells the server to send the contact wording, not the free-proposal one
          source: "kontakt",
          // Read on the server: a bot fills in the hidden field or submits within moments of the page loading
          website: formData.website,
          elapsed: Math.round(performance.now()),
          turnstile: token,
        }),
      });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        // While the backend restarts (a few seconds per deploy) nginx answers 502 with HTML, not JSON
        throw new Error(errorMessage(body, language, tr(SEND_FAILED)));
      }
      trackEnquiry("kontakt", language);
      setSubmitted(true);
    } catch (err) {
      turnstile.renew();
      // fetch itself fails with an English TypeError ("Failed to fetch") when the connection drops
      setSubmitError(err instanceof Error && !(err instanceof TypeError) ? err.message : SEND_FAILED);
    } finally {
      setIsLoading(false);
    }
  };

  const handleChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };
  const ready = useTypedBeforeLoad("contact-form", handleChange);
  const turnstile = useTurnstile();

  return (
    <>
      <PageHero
        title={tr("Kontaktujte nás")}
        segments={tr([
          { text: "Porozprávajme" },
          { text: "sa.", className: "text-quiet" },
        ])}
        sub={tr("Napíšte nám alebo zavolajte. Ozveme sa vám do 24 hodín v pracovný deň.")}
      />

      {/* Form + Contact info */}
      <section className="pb-32 pt-4">
        <div className="mx-auto max-w-7xl px-6">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-5 lg:gap-16">
            {/* Form */}
            <div className="lg:col-span-3">
              <AnimateIn>
                <GlowCard className="p-6 sm:p-8">
                  <div
                    aria-hidden
                    className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-blue/60 to-transparent"
                  />
                  <AnimatePresence mode="wait">
                    {!submitted ? (
                      <motion.form
                        key="form"
                        id="contact-form"
                        onSubmit={handleSubmit}
                        onFocus={turnstile.start}
                        className="space-y-5"
                        initial={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                      >
                        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                          <div>
                            <label htmlFor="contact-name" className={labelBase}>{tr("Meno a priezvisko *")}</label>
                            <input
                              id="contact-name"
                              name="name"
                              type="text"
                              autoComplete="name"
                              value={formData.name}
                              onChange={(e) => handleChange("name", e.target.value)}
                              className={`${inputBase} ${
                                errors.name ? inputErrorBorder : inputDefaultBorder
                              }`}
                              placeholder={tr("Ján Novák")}
                            />
                            {errors.name && (
                              <p className="mt-1 text-[0.75rem] text-red-400">{tr(errors.name)}</p>
                            )}
                          </div>
                          <div>
                            <label htmlFor="contact-company" className={labelBase}>{tr("Firma / projekt *")}</label>
                            <input
                              id="contact-company"
                              name="company"
                              type="text"
                              autoComplete="organization"
                              value={formData.company}
                              onChange={(e) => handleChange("company", e.target.value)}
                              className={`${inputBase} ${
                                errors.company ? inputErrorBorder : inputDefaultBorder
                              }`}
                              placeholder={tr("Názov firmy")}
                            />
                            {errors.company && (
                              <p className="mt-1 text-[0.75rem] text-red-400">{tr(errors.company)}</p>
                            )}
                          </div>
                        </div>

                        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                          <div>
                            <label htmlFor="contact-email" className={labelBase}>{tr("Email *")}</label>
                            <input
                              id="contact-email"
                              name="email"
                              type="email"
                              autoComplete="email"
                              value={formData.email}
                              onChange={(e) => handleChange("email", e.target.value)}
                              className={`${inputBase} ${
                                errors.email ? inputErrorBorder : inputDefaultBorder
                              }`}
                              placeholder={tr("jan@firma.sk")}
                            />
                            {errors.email && (
                              <p className="mt-1 text-[0.75rem] text-red-400">{tr(errors.email)}</p>
                            )}
                          </div>
                          {language === "sk" && (
                          <div>
                            <label htmlFor="contact-phone" className={labelBase}>{tr("Telefón")}</label>
                            <input
                              id="contact-phone"
                              name="phone"
                              type="tel"
                              autoComplete="tel"
                              value={formData.phone}
                              onChange={(e) => handleChange("phone", e.target.value)}
                              className={`${inputBase} ${inputDefaultBorder}`}
                              placeholder={"+421 ..."}
                            />
                          </div>
                          )}
                        </div>

                        <div>
                          <p id="contact-service" className={labelBase}>{tr("Čo potrebujete?")}</p>
                          <div role="group" aria-labelledby="contact-service" className="flex flex-wrap gap-2">
                            {serviceOptions.map((opt) => (
                              <button
                                key={opt}
                                type="button"
                                aria-pressed={formData.service === opt}
                                onClick={() =>
                                  handleChange("service", formData.service === opt ? "" : opt)
                                }
                                className={`${chipBase} ${
                                  formData.service === opt ? chipActive : chipIdle
                                }`}
                              >
                                {tr(opt)}
                              </button>
                            ))}
                          </div>
                        </div>

                        <div>
                          <label htmlFor="contact-message" className={labelBase}>{tr("Povedzte nám viac...")}</label>
                          <textarea
                            id="contact-message"
                            name="message"
                            value={formData.message}
                            onChange={(e) => handleChange("message", e.target.value)}
                            rows={5}
                            className={`${inputBase} ${inputDefaultBorder} resize-none`}
                            placeholder={tr("Opíšte nám svoj projekt, ciele alebo akékoľvek otázky...")}
                          />
                        </div>

                        <div ref={turnstile.box} className="empty:hidden" />

                        {submitError && (
                          <p role="alert" className="text-[0.85rem] text-red-400">
                            {tr(submitError)}
                          </p>
                        )}

                        <button
                          type="submit"
                          disabled={!ready || isLoading}
                          className="inline-flex items-center gap-2 rounded-full bg-ink px-8 py-4 text-[0.95rem] font-semibold text-white shadow-[0_18px_40px_-20px_rgba(17,1,40,0.3)] transition-all duration-200 hover:bg-[#26104D] hover:shadow-[0_18px_40px_-20px_rgba(17,1,40,0.3)] disabled:cursor-wait disabled:opacity-60"
                        >
                          {tr(isLoading ? "Odosielam…" : "Odoslať")} <Send size={16} />
                        </button>

                        <p className="text-[0.75rem] text-subtle">{tr("Údaje použijeme len na odpoveď na váš dopyt.")}{" "}
                          <Link to={localLink("/ochrana-osobnych-udajov/")} className="underline transition-colors hover:text-blue-ink">{tr("Ochrana osobných údajov")}</Link>
                        </p>
                          {/* Bots fill in every field; people never see or reach this one. Last in the form, or Chrome
                              autofills it instead of the visible fields (see LeadFormSection) */}
                          <div aria-hidden="true" className="absolute -left-[10000px] h-px w-px overflow-hidden">
                            <input
                              name="website"
                              type="text"
                              tabIndex={-1}
                              autoComplete="off"
                              value={formData.website}
                              onChange={(e) => handleChange("website", e.target.value)}
                            />
                          </div>
                      </motion.form>
                    ) : (
                      <motion.div
                        key="success"
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="flex flex-col items-center justify-center py-20 text-center"
                      >
                        <div className="mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-mint-soft">
                          <CheckCircle2 size={32} className="text-teal" />
                        </div>
                        <h2 className="mb-3 font-heading text-[1.5rem] font-bold text-ink">{tr("Ďakujeme!")}</h2>
                        <p className="max-w-sm text-[0.9rem] text-subtle">{tr("Ozveme sa do 24 hodín v pracovný deň. Medzitým si môžete pozrieť naše")}{" "}
                          <Link to={localLink("/portfolio/")} className="text-blue-ink underline underline-offset-2 hover:text-ink">{tr("projekty")}</Link>{" "}{tr("alebo")}{" "}
                          <Link to={localLink("/cennik/")} className="text-blue-ink underline underline-offset-2 hover:text-ink">{tr("cenník")}</Link>{"."}</p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </GlowCard>
              </AnimateIn>
            </div>

            {/* Contact info sidebar */}
            <div className="lg:col-span-2">
              <AnimateIn delay={0.2} direction="right">
                <div className="space-y-6">
                  <GlowCard className="p-6">
                    <h2 className="mb-5 font-heading text-[1rem] font-bold text-ink">{tr("Kontaktné údaje")}</h2>
                    <div className="space-y-4">
                      <a
                        href={localLink("mailto:info@siteleveled.com")}
                        className="flex items-center gap-3 text-[0.875rem] text-subtle transition-colors hover:text-blue-ink"
                      >
                        <Mail size={18} className="shrink-0 text-blue-ink" />{language === "en" ? "info@siteleveled.com (Mário Doman, developer)" : tr("info@siteleveled.com")}</a>
                      {language !== "en" && (
                        <a
                          href={localLink("tel:+421910803993")}
                          className="flex items-center gap-3 text-[0.875rem] text-subtle transition-colors hover:text-blue-ink"
                        >
                          <Phone size={18} className="shrink-0 text-blue-ink" />{"+421 910 803 993 (Mário Doman, vývojár)"}</a>
                      )}
                      <div className="flex items-center gap-3 text-[0.875rem] text-subtle">
                        <Clock size={18} className="shrink-0 text-blue-ink" />{tr("Odpovieme do 24 hodín v pracovný deň")}</div>
                      <div className="flex items-center gap-3 text-[0.875rem] text-subtle">
                        <MapPin size={18} className="shrink-0 text-blue-ink" />{tr("Cabaj-Čápor pri Nitre · pracujeme pre celé Slovensko")}</div>
                      {/* The Nitra page is Slovak only */}
                      {language === "sk" && (
                        <Link to="/tvorba-webstranok-nitra/" className="block pl-[30px] text-[0.875rem] text-blue-ink transition-colors hover:text-ink">Tvorba webstránok v Nitre a okolí →</Link>
                      )}
                    </div>
                  </GlowCard>

                  <GlowCard className="p-6">
                    <h2 className="mb-4 font-heading text-[1rem] font-bold text-ink">{tr("Fakturačné údaje")}</h2>
                    <div className="space-y-1 text-[0.85rem] text-subtle">
                      <p className="text-ink-2">{tr("DOMAN s.r.o.")}</p>
                      <p>{tr("IČO: 47 912 383")}</p>
                      <p>{tr("Konateľka: Mária Domanová")}</p>
                      <p>{tr("Ulica Funduše 1165/26")}</p>
                      <p>{tr("Cabaj-Čápor 951 17")}</p>
                      <p>{tr("Zapísaná v OR Okresného súdu Nitra, oddiel Sro, vložka č. 37856/N")}</p>
                    </div>
                  </GlowCard>

                  <GlowCard className="p-6">
                    <h2 className="mb-4 font-heading text-[1rem] font-bold text-ink">{tr("Sociálne siete")}</h2>
                    <div className="flex gap-4">
                      {[
                        {
                          icon: Linkedin,
                          label: "LinkedIn",
                          href: "https://www.linkedin.com/in/m%C3%A1rio-doman-65b08663/",
                        },
                        { icon: Facebook, label: "Facebook", href: "https://www.facebook.com/profile.php?id=61591427407101" },
                      ].map(({ icon: Icon, label, href }) => (
                        <a
                          key={label}
                          href={localLink(href)}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={tr(label)}
                          className="flex h-10 w-10 items-center justify-center rounded-lg bg-panel text-subtle transition-all hover:bg-blue-soft hover:text-blue-ink"
                        >
                          <Icon size={18} />
                        </a>
                      ))}
                    </div>
                  </GlowCard>
                </div>
              </AnimateIn>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
