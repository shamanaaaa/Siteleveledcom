import { useEffect, useState } from "react";
import { Link } from "react-router";
import { ArrowRight, Download, PartyPopper, Share2 } from "lucide-react";
import { errorMessage } from "../../i18n/errors";
import { trackEnquiry } from "../../lib/analytics";
import { useTurnstile } from "../../lib/turnstile";
import { useTypedBeforeLoad } from "../../lib/useTypedBeforeLoad";
import { chipActive, chipBase, chipIdle } from "../forms/fieldStyles";
import { arrivedFrom, type Platform } from "../../lib/contest";
import { Postcard, postcardDataUrl, postcardFile } from "./Postcard";
import { InstagramPost, SharePost } from "./SharePost";

/*
 * The giveaway's entry form on /vianoce/ (Slovak only, so no tr()). It goes to /api/navrh as
 * source "sutaz"; the server checks the deadline and the extra required fields. Beside it the
 * entrant's postcard redraws as they type; after sending they save it for their comment.
 */

const SEND_FAILED = "Odoslanie zlyhalo. Skúste to o chvíľu znova alebo napíšte na info@siteleveled.com.";
const GOALS = ["Nový web", "Redizajn webu", "E-shop"] as const;

const inputClass = (error?: string) =>
  `w-full h-[52px] px-4 rounded-[14px] bg-page border text-ink placeholder:text-subtle focus:outline-none focus:border-blue focus:ring-2 focus:ring-blue/15 transition-colors text-[1rem] ${
    error ? "border-[#C81E3A]" : "border-[#DADAE2]"
  }`;
const labelClass = "mb-2 block text-[0.88rem] font-bold text-ink";
const hintClass = "mt-1.5 text-[0.8rem] text-subtle";
const errorClass = "mt-1.5 text-[0.8rem] font-semibold text-[#C81E3A]";
const textLink = "text-ink underline underline-offset-2 transition-colors hover:text-blue-ink";

const EMPTY = { name: "", email: "", company: "", about: "", webUrl: "", notes: "", socialMedia: "", website: "" };
type Field = keyof typeof EMPTY;

const PLATFORMS: { id: Platform; label: string }[] = [
  { id: "facebook", label: "Facebook" },
  { id: "instagram", label: "Instagram" },
];
/** The profile field, worded for where the entrant takes part */
const PROFILE = {
  "": { label: "Váš profil na Facebooku alebo Instagrame *", placeholder: "Meno na Facebooku alebo @instagram", hint: "Podľa neho overíme, že ste splnili podmienky súťaže." },
  facebook: { label: "Vaše meno na Facebooku *", placeholder: "Meno, ako ho máte na Facebooku", hint: "Doplníme ho podľa vášho mena. Ak máte na Facebooku iné, prepíšte ho: podľa neho overíme podmienky súťaže." },
  instagram: { label: "Váš účet na Instagrame *", placeholder: "@vasucet", hint: "Podľa neho overíme, že ste splnili podmienky súťaže." },
};

export function EntryForm() {
  const [form, setForm] = useState(EMPTY);
  const [goal, setGoal] = useState("");
  const [consent, setConsent] = useState(false);
  const [errors, setErrors] = useState<Partial<Record<Field | "goal" | "consent", string>>>({});
  const [loading, setLoading] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [sent, setSent] = useState(false);
  const [shareNote, setShareNote] = useState("");
  const [image, setImage] = useState("");
  // Where the entrant takes part; guessed from the link or the in-app browser, the chips change it
  const [platform, setPlatform] = useState<Platform | "">("");
  const [profileEdited, setProfileEdited] = useState(false);

  // After sending, the postcard becomes a real image that a long press can save
  useEffect(() => {
    if (sent) setImage(postcardDataUrl(form.company, form.about));
  }, [sent]);

  const clearError = (field: string) =>
    setErrors((prev) => {
      const next = { ...prev };
      delete next[field as Field];
      return next;
    });
  const change = (field: string, value: string) => {
    if (!(field in EMPTY)) return;
    // Most people's Facebook name is their own name, so the profile follows it until edited
    const mirror = field === "name" && platform === "facebook" && !profileEdited;
    setForm((prev) => ({ ...prev, [field]: value, ...(mirror ? { socialMedia: value } : {}) }));
    if (field === "socialMedia") setProfileEdited(true);
    clearError(field);
    if (mirror) clearError("socialMedia");
  };
  const ready = useTypedBeforeLoad("contest-form", change);
  const turnstile = useTurnstile();

  const choosePlatform = (next: Platform) => {
    setPlatform(next);
    if (profileEdited) return;
    // Only replace what the form filled in itself, never something the entrant typed
    setForm((prev) => {
      const untouched = !prev.socialMedia || prev.socialMedia === "@" || prev.socialMedia === prev.name;
      return untouched ? { ...prev, socialMedia: next === "facebook" ? prev.name : "@" } : prev;
    });
  };
  useEffect(() => {
    const guess = arrivedFrom({ search: location.search, userAgent: navigator.userAgent, referrer: document.referrer });
    if (guess) choosePlatform(guess);
  }, []);

  const validate = () => {
    const found: typeof errors = {};
    if (!goal) found.goal = "Vyberte, čo by ste chceli vyhrať";
    for (const field of ["company", "about", "notes", "name", "socialMedia"] as const) {
      if (!form[field].replace(/^@/, "").trim()) found[field] = "Povinné pole";
    }
    if (!form.email.trim()) found.email = "Povinné pole";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) found.email = "Neplatný e-mail";
    if (!consent) found.consent = "Bez súhlasu s pravidlami sa zapojiť nedá";
    return found;
  };

  const submit = async (event: React.SyntheticEvent<HTMLFormElement>) => {
    event.preventDefault();
    const found = validate();
    if (Object.keys(found).length) {
      setErrors(found);
      document.getElementById(`sutaz-${Object.keys(found)[0]}`)?.focus();
      return;
    }
    setErrors({});
    setSubmitError("");
    setLoading(true);
    const url = form.webUrl.trim();
    const webUrl = url && !/^https?:\/\//i.test(url) ? `https://${url}` : url;
    try {
      const token = await turnstile.token();
      const res = await fetch("/api/navrh", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          source: "sutaz",
          locale: "sk",
          name: form.name,
          email: form.email,
          company: form.company,
          about: form.about,
          goal,
          hasWeb: webUrl ? "ano" : "",
          webUrl,
          notes: form.notes,
          // "Facebook: Jana Nová", so the owner knows where to check the conditions
          socialMedia: platform ? `${platform === "facebook" ? "Facebook" : "Instagram"}: ${form.socialMedia.trim()}` : form.socialMedia,
          consent,
          website: form.website,
          elapsed: Math.round(performance.now()),
          turnstile: token,
        }),
      });
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(errorMessage(body, "sk", SEND_FAILED));
      }
      trackEnquiry("sutaz", "sk");
      setSent(true);
      window.scrollTo({ top: (document.getElementById("prihlaska")?.offsetTop ?? 0) - 80, behavior: "smooth" });
    } catch (err) {
      turnstile.renew();
      setSubmitError(err instanceof Error && !(err instanceof TypeError) ? err.message : SEND_FAILED);
    } finally {
      setLoading(false);
    }
  };

  const download = async () => {
    const file = await postcardFile(form.company, form.about);
    const url = URL.createObjectURL(file);
    const a = document.createElement("a");
    a.href = url;
    a.download = file.name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const share = async () => {
    const file = await postcardFile(form.company, form.about);
    if (!navigator.canShare?.({ files: [file] })) return download();
    // The visitor may close the share sheet; nothing to do then
    await navigator.share({ files: [file] }).catch(() => undefined);
    setShareNote("Na Instagrame ju môžete pridať do príbehu, na Facebooku do komentára.");
  };
  const canShareFiles = typeof navigator !== "undefined" && "canShare" in navigator && window.matchMedia("(pointer: coarse)").matches;

  const field = (id: Field, label: string, props: React.InputHTMLAttributes<HTMLInputElement>, hint?: string) => (
    <div>
      <label htmlFor={`sutaz-${id}`} className={labelClass}>{label}</label>
      <input
        id={`sutaz-${id}`}
        name={id}
        value={form[id]}
        onChange={(e) => change(id, e.target.value)}
        aria-invalid={errors[id] ? true : undefined}
        className={inputClass(errors[id])}
        {...props}
      />
      {errors[id] ? <p className={errorClass}>{errors[id]}</p> : hint && <p className={hintClass}>{hint}</p>}
    </div>
  );

  const preview = (
    <div className="rounded-card bg-night p-3 shadow-[0_44px_90px_-36px_rgba(17,1,40,0.5)] sm:p-4">
      <Postcard name={form.company} about={form.about} />
    </div>
  );

  if (sent) {
    return (
      <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-2 lg:gap-16">
        <div>
          <span className="mb-6 flex h-14 w-14 items-center justify-center rounded-full bg-mint-soft text-teal">
            <PartyPopper size={26} />
          </span>
          <h3 className="font-heading text-[2rem] font-black leading-tight text-ink">Ste v hre!</h3>
          <p className="mt-4 text-[1.05rem] leading-relaxed text-body">
            Prihlášku sme dostali a potvrdenie vám prišlo e-mailom.{" "}
            {platform === "instagram"
              ? "Ak ste to ešte neurobili, zdieľajte súťažný príspevok do svojho príbehu a napíšte pod neho komentár. Pohľadnicu môžete pridať aj do príbehu."
              : "Ak ste to ešte neurobili, zdieľajte súťažný príspevok a do komentára pod neho vložte svoju pohľadnicu."}
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={canShareFiles ? share : download}
              className="flex h-[56px] items-center gap-2.5 rounded-[18px] bg-ink px-6 text-[1.02rem] font-extrabold text-white transition-colors hover:bg-[#26104D]"
            >
              {canShareFiles ? <Share2 size={18} className="text-mint" /> : <Download size={18} className="text-mint" />}
              {canShareFiles ? "Uložiť alebo zdieľať pohľadnicu" : "Stiahnuť pohľadnicu"}
            </button>
            {platform === "instagram" ? <InstagramPost /> : <SharePost />}
          </div>
          {shareNote && <p className="mt-3 text-[0.9rem] text-subtle">{shareNote}</p>}
          <p className="mt-4 text-[0.9rem] text-subtle">
            Súťažný príspevok je pripnutý navrchu stránky SiteLeveled na {platform === "instagram" ? "Instagrame" : "Facebooku"}.
          </p>
          <div className="mt-8 rounded-2xl bg-panel p-5 text-[0.95rem] leading-relaxed text-ink-2">
            <strong className="font-extrabold">Darček pre vás:</strong> ako účastník máte zľavu 20 % na nový web alebo redizajn, ak si ho objednáte do 20. decembra. Ak potom vyhráte, namiesto zľavy vám z ceny odpočítame celú výhru 300 €.
          </div>
        </div>
        <div>
          <div className="rounded-card bg-night p-3 shadow-[0_44px_90px_-36px_rgba(17,1,40,0.5)] sm:p-4">
            {image ? (
              <img src={image} width={1080} height={1350} alt={`Pixelová pohľadnica: Tu bude stáť web ${form.company}`} className="block h-auto w-full" />
            ) : (
              <Postcard name={form.company} about={form.about} />
            )}
          </div>
          <p className="mt-3 text-[0.9rem] leading-relaxed text-subtle">
            Ak sa pohľadnica nestiahne, podržte na nej prst (na počítači kliknite pravým tlačidlom myši) a zvoľte Uložiť obrázok.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-[7fr_5fr] lg:gap-14">
      <form id="contest-form" onSubmit={submit} onFocus={turnstile.start} noValidate className="relative flex flex-col gap-6">
        <fieldset>
          <legend className={labelClass}>Čo by ste chceli vyhrať? *</legend>
          <div id="sutaz-goal" tabIndex={-1} className="flex flex-wrap gap-2 outline-none">
            {GOALS.map((option) => (
              <button
                key={option}
                type="button"
                aria-pressed={goal === option}
                onClick={() => {
                  setGoal(option);
                  clearError("goal");
                }}
                className={`${chipBase} ${goal === option ? chipActive : chipIdle} h-11 font-bold`}
              >
                {option}
              </button>
            ))}
          </div>
          {errors.goal ? (
            <p className={errorClass}>{errors.goal}</p>
          ) : (
            <p className={hintClass}>{goal === "E-shop" ? "Pri e-shope (od 1 000 €) vám výhru započítame ako zľavu 300 €." : "Vyhrať môžete nový web aj redizajn súčasného."}</p>
          )}
        </fieldset>

        {field("company", "Názov firmy alebo projektu *", { type: "text", autoComplete: "organization", maxLength: 40, placeholder: "Napr. Kaviareň U Mlyna" }, "Bude na vašej pohľadnici.")}
        {field("about", "Čomu sa venujete? *", { type: "text", maxLength: 70, placeholder: "Napr. kaviareň a pekáreň v Nitre" }, "Aj toto bude na pohľadnici.")}
        {field("webUrl", "Súčasný web (ak máte)", { type: "text", inputMode: "url", autoComplete: "url", placeholder: "www.vasweb.sk" })}

        <div>
          <label htmlFor="sutaz-notes" className={labelClass}>Prečo by mal vyhrať práve váš projekt? *</label>
          <textarea
            id="sutaz-notes"
            name="notes"
            rows={5}
            maxLength={1500}
            value={form.notes}
            onChange={(e) => change("notes", e.target.value)}
            aria-invalid={errors.notes ? true : undefined}
            placeholder="Pár viet o tom, čo robíte, pre koho a čo by vám nový web zmenil."
            className={`${inputClass(errors.notes)} h-auto py-3 leading-relaxed`}
          />
          {errors.notes ? <p className={errorClass}>{errors.notes}</p> : <p className={hintClass}>Podľa toho vyberáme víťaza, takže pokojne konkrétne.</p>}
        </div>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
          {field("name", "Meno a priezvisko *", { type: "text", autoComplete: "name", placeholder: "Ján Novák" })}
          {field("email", "E-mail *", { type: "email", autoComplete: "email", placeholder: "jan@firma.sk" })}
        </div>
        <fieldset>
          <legend className={labelClass}>Kde sa zapájate?</legend>
          <div className="flex flex-wrap gap-2">
            {PLATFORMS.map((option) => (
              <button
                key={option.id}
                type="button"
                aria-pressed={platform === option.id}
                onClick={() => choosePlatform(option.id)}
                className={`${chipBase} ${platform === option.id ? chipActive : chipIdle} h-11 font-bold`}
              >
                {option.label}
              </button>
            ))}
          </div>
        </fieldset>
        {field("socialMedia", PROFILE[platform].label, { type: "text", placeholder: PROFILE[platform].placeholder }, PROFILE[platform].hint)}

        <div>
          <label className="flex cursor-pointer items-start gap-3 text-[0.95rem] leading-relaxed text-ink-2">
            <input
              id="sutaz-consent"
              type="checkbox"
              checked={consent}
              onChange={(e) => {
                setConsent(e.target.checked);
                clearError("consent");
              }}
              className="mt-1 h-5 w-5 shrink-0 accent-[#110128]"
            />
            <span>
              Mám aspoň 18 rokov a súhlasím s <Link to="/vianoce/pravidla/" className={textLink}>pravidlami súťaže</Link>. *
            </span>
          </label>
          {errors.consent && <p className={errorClass}>{errors.consent}</p>}
        </div>

        <div>
          <div ref={turnstile.box} className="mb-4 empty:hidden" />
          <button
            type="submit"
            disabled={!ready || loading}
            className="flex h-[60px] w-full items-center justify-center gap-3 rounded-[18px] bg-ink px-6 text-[1.05rem] font-extrabold text-white transition-colors duration-200 hover:bg-[#26104D] disabled:cursor-not-allowed disabled:opacity-60 sm:text-[1.12rem]"
          >
            {loading ? "Odosielam..." : <>Prihlásiť sa do súťaže <ArrowRight size={18} className="text-mint" /></>}
          </button>
          {submitError && (
            <p role="alert" className="mt-3 text-[0.88rem] font-semibold text-[#C81E3A]">{submitError}</p>
          )}
          <p className="mt-3 text-[0.88rem] text-subtle">
            Údaje použijeme na súťaž a na odpoveď vám.{" "}
            <Link to="/ochrana-osobnych-udajov/" className={textLink}>Ochrana osobných údajov</Link>
          </p>
        </div>

        {/* Bots fill in every field; people never see or reach this one. Last in the form, or Chrome
            autofills it instead of the visible fields (see LeadFormSection) */}
        <div aria-hidden="true" className="absolute -left-[10000px] h-px w-px overflow-hidden">
          <input name="website" type="text" tabIndex={-1} autoComplete="off" value={form.website} onChange={(e) => change("website", e.target.value)} />
        </div>
      </form>

      <div className="lg:sticky lg:top-24">
        <p className="mb-3 text-[0.8rem] font-bold uppercase tracking-[0.12em] text-body">Vaša pohľadnica</p>
        {preview}
        <p className="mt-3 text-[0.9rem] leading-relaxed text-subtle">
          Vznikne z názvu a popisu vášho projektu. Po odoslaní si ju stiahnete a vložíte do komentára pod súťažný príspevok.
        </p>
      </div>
    </div>
  );
}
