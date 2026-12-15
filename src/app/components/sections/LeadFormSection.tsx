import { errorMessage } from "../../i18n/errors";
import { useI18n } from "../../i18n/LocaleContext";
import { useState } from "react";
import { Link } from "react-router";
import { motion, AnimatePresence } from "motion/react";
import { useTypedBeforeLoad } from "../../lib/useTypedBeforeLoad";
import { trackEnquiry, type EnquiryForm } from "../../lib/analytics";
import { useTurnstile } from "../../lib/turnstile";
import { ArrowRight, Check, CheckCircle2, Mail, Phone } from "lucide-react";
import { AnimateIn } from "../AnimateIn";

const SEND_FAILED = "Odoslanie zlyhalo. Skúste to o chvíľu znova alebo napíšte na info@siteleveled.com.";

const inputClass = (error?: string) =>
  `w-full h-[52px] px-4 rounded-[14px] bg-page border text-ink placeholder:text-subtle focus:outline-none focus:border-blue focus:ring-2 focus:ring-blue/15 transition-colors text-[1rem] ${
    error ? "border-[#C81E3A]" : "border-[#DADAE2]"
  }`;
const labelClass = "mb-2 block text-[0.88rem] font-bold text-ink";
const errorClass = "mt-1.5 text-[0.8rem] font-semibold text-[#C81E3A]";

/** Heading, promises and button for a page that sells something other than a new website (Slovak only pages) */
export interface LeadFormIntro {
  eyebrow: string;
  title: string;
  text: string;
  promises: string[];
  /** Adds an optional free-text field; the answer goes into the enquiry e-mail under this label */
  question?: { label: string; placeholder: string };
  submit: string;
}

/** `interest` goes into the enquiry e-mail as "Záujem: …"; `form` is the label the statistics count it under */
export function LeadFormSection({ interest, form = "uvod", intro }: { interest?: string; form?: EnquiryForm; intro?: LeadFormIntro }) {
  const { t: tr, link: localLink, locale: language } = useI18n();
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    company: "",
    webUrl: "",
    problem: "",
    website: "",
  });
  const [submitted, setSubmitted] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!formData.name.trim()) newErrors.name = "Povinné pole";
    if (!formData.email.trim()) {
      newErrors.email = "Povinné pole";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = "Neplatný email";
    }
    if (!formData.company.trim()) newErrors.company = "Povinné pole";
    return newErrors;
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
  const ready = useTypedBeforeLoad("lead-form", handleChange);
  const turnstile = useTurnstile();

  const handleSubmit = async (e: React.SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault();
    const newErrors = validate();
    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }
    setErrors({});
    setSubmitError("");
    setIsLoading(true);
    // The admin email links the address, so "www.firma.sk" needs a scheme
    const url = formData.webUrl.trim();
    const webUrl = url && !/^https?:\/\//i.test(url) ? `https://${url}` : url;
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
          hasWeb: webUrl ? "ano" : "",
          webUrl,
          notes: [
            interest && `Záujem: ${interest}`,
            intro?.question && formData.problem.trim() && `${intro.question.label} ${formData.problem.trim()}`,
          ].filter(Boolean).join("\n") || undefined,
          // The default confirmation e-mail promises a website proposal; the contact one only a reply
          ...(intro ? { source: "kontakt" } : {}),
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
      trackEnquiry(form, language);
      setSubmitted(true);
    } catch (err) {
      turnstile.renew();
      // fetch itself fails with an English TypeError ("Failed to fetch") when the connection drops
      setSubmitError(err instanceof Error && !(err instanceof TypeError) ? err.message : SEND_FAILED);
    } finally {
      setIsLoading(false);
    }
  };

  const promises = intro?.promises ?? ["Do 24 hodín vás kontaktujeme", "Žiadny spam, žiadne záväzky", "Platíte až po spustení webu"];

  return (
    <section id="formular" className="scroll-mt-20 pt-28 md:pt-36">
      <div className="mx-auto max-w-[1240px] px-4 sm:px-6">
        <div className="grid grid-cols-1 gap-12 rounded-[28px] border border-line bg-white px-5 py-10 sm:px-10 sm:py-14 lg:grid-cols-2 lg:gap-16 lg:p-16">
          <AnimateIn>
            <p className="mb-5 text-[0.8rem] font-bold uppercase tracking-[0.12em] text-body">{intro ? intro.eyebrow : tr("Návrh zadarmo")}</p>
            <h2 className="font-heading text-title font-black text-ink">{intro ? intro.title : <>{tr("Chcete návrh")} {tr("zadarmo?")}</>}</h2>
            <p className="mt-5 text-[1.15rem] leading-relaxed text-body">{intro ? intro.text : tr("Stačí meno, email a pár slov o vašej firme. Zvyšok doladíme spolu.")}</p>
            <ul className="mt-8 flex flex-col gap-3.5 text-[1.05rem] text-ink-2">
              {promises.map((promise) => (
                <li key={promise} className="flex items-center gap-3">
                  <span className="flex h-[26px] w-[26px] shrink-0 items-center justify-center rounded-full bg-mint-soft text-teal">
                    <Check size={14} strokeWidth={3} />
                  </span>
                  {tr(promise)}
                </li>
              ))}
            </ul>
            {/* People can simply call; the English site offers email instead */}
            <div className="mt-10 flex items-center gap-4 rounded-2xl bg-panel p-4">
              {language === "en" ? (
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-ink text-mint"><Mail size={20} /></span>
              ) : (
                <img src="/profile.webp" width={600} height={899} alt="" loading="lazy" decoding="async" className="h-12 w-12 shrink-0 rounded-full object-cover object-top" />
              )}
              <p className="text-[0.95rem] leading-snug text-ink-2">
                {tr("Radšej voláte? Mário zdvihne.")}
                <br />
                <a href={localLink("tel:+421910803993")} className="inline-flex items-center gap-1.5 font-extrabold text-ink underline-offset-4 hover:underline">
                  {language !== "en" && <Phone size={14} />}
                  {tr("+421 910 803 993")}
                </a>
              </p>
            </div>
          </AnimateIn>

          <AnimateIn delay={0.1}>
            <AnimatePresence mode="wait">
              {!submitted ? (
                <motion.form
                  key="form"
                  id="lead-form"
                  onSubmit={handleSubmit}
                  onFocus={turnstile.start}
                  className="relative flex flex-col gap-5"
                  initial={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                >
                  <div>
                    <label htmlFor="lead-name" className={labelClass}>{tr("Meno *")}</label>
                    <input
                      id="lead-name"
                      name="name"
                      type="text"
                      autoComplete="name"
                      value={formData.name}
                      onChange={(e) => handleChange("name", e.target.value)}
                      placeholder={tr("Ján Novák")}
                      className={inputClass(errors.name)}
                    />
                    {errors.name && <p className={errorClass}>{tr(errors.name)}</p>}
                  </div>
                  <div>
                    <label htmlFor="lead-email" className={labelClass}>{tr("Email *")}</label>
                    <input
                      id="lead-email"
                      name="email"
                      type="email"
                      autoComplete="email"
                      value={formData.email}
                      onChange={(e) => handleChange("email", e.target.value)}
                      placeholder={tr("jan@firma.sk")}
                      className={inputClass(errors.email)}
                    />
                    {errors.email && <p className={errorClass}>{tr(errors.email)}</p>}
                  </div>
                  <div>
                    <label htmlFor="lead-company" className={labelClass}>{tr("Firma a čomu sa venujete *")}</label>
                    <input
                      id="lead-company"
                      name="company"
                      type="text"
                      autoComplete="organization"
                      value={formData.company}
                      onChange={(e) => handleChange("company", e.target.value)}
                      placeholder={tr("Napr. Kaderníctvo Anna, Nitra")}
                      className={inputClass(errors.company)}
                    />
                    {errors.company && <p className={errorClass}>{tr(errors.company)}</p>}
                  </div>
                  <div>
                    <label htmlFor="lead-web" className={labelClass}>{tr("Súčasný web ")}<span className="font-medium text-subtle">{tr("(ak máte)")}</span>
                    </label>
                    <input
                      id="lead-web"
                      name="webUrl"
                      type="text"
                      inputMode="url"
                      autoComplete="url"
                      value={formData.webUrl}
                      onChange={(e) => handleChange("webUrl", e.target.value)}
                      placeholder={tr("www.vasweb.sk")}
                      className={inputClass()}
                    />
                  </div>
                  {intro?.question && (
                    <div>
                      <label htmlFor="lead-problem" className={labelClass}>{intro.question.label}</label>
                      <textarea
                        id="lead-problem"
                        name="problem"
                        rows={4}
                        value={formData.problem}
                        onChange={(e) => handleChange("problem", e.target.value)}
                        placeholder={intro.question.placeholder}
                        className={`${inputClass()} h-auto resize-none py-3`}
                      />
                    </div>
                  )}

                  <div>
                    <div ref={turnstile.box} className="mb-4 empty:hidden" />
                    <button
                      type="submit"
                      disabled={!ready || isLoading}
                      className="flex h-[60px] w-full items-center justify-center gap-3 rounded-[18px] bg-ink px-6 text-[1.05rem] font-extrabold text-white transition-colors duration-200 hover:bg-[#26104D] disabled:cursor-not-allowed disabled:opacity-60 sm:text-[1.12rem]"
                    >
                      {isLoading ? (
                        <>
                          <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4l3-3-3-3v4a8 8 0 00-8 8h4z" />
                          </svg>{tr("Odosielam...")}</>
                      ) : (
                        <>{intro ? `${intro.submit} ` : tr("Odoslať a získať návrh zadarmo ")}<ArrowRight size={18} className="text-mint" /></>
                      )}
                    </button>
                    {submitError && (
                      <p role="alert" className="mt-3 text-[0.88rem] font-semibold text-[#C81E3A]">
                        {tr(submitError)}
                      </p>
                    )}
                    {!submitError && (
                      <p className="mt-3 text-[0.88rem] text-subtle">{tr("Do 24 hodín vás kontaktujeme. Žiadny spam, žiadne záväzky.")}</p>
                    )}
                    <p className="mt-1.5 text-[0.88rem] text-subtle">{tr("Údaje použijeme len na prípravu návrhu a odpoveď vám.")}{" "}
                      <Link to={localLink("/ochrana-osobnych-udajov/")} className="text-ink underline underline-offset-2 transition-colors hover:text-blue-ink">{tr("Ochrana osobných údajov")}</Link>
                    </p>
                  </div>
                  {/* Bots fill in every field; people never see or reach this one. Last in the form: placed first,
                      Chrome took it for the email field and left the real email and company empty on autofill */}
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
                  className="flex h-full flex-col items-center justify-center rounded-2xl bg-panel p-8 py-16 text-center"
                >
                  <div className="mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-mint-soft">
                    <CheckCircle2 size={32} className="text-teal" />
                  </div>
                  <h3 className="mb-3 text-[1.6rem] font-black text-ink">{tr("Ďakujeme!")}</h3>
                  <p className="max-w-sm text-[1rem] leading-relaxed text-body">{intro ? "Váš formulár bol odoslaný. Ozveme sa vám do 24 hodín v pracovný deň." : tr("Váš formulár bol odoslaný. Do 24 hodín sa vám ozveme s profesionálnym návrhom vašej webstránky.")}</p>
                </motion.div>
              )}
            </AnimatePresence>
          </AnimateIn>
        </div>
      </div>
    </section>
  );
}
