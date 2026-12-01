require("dotenv").config();
const express = require("express");
const nodemailer = require("nodemailer");
const path = require("path");
const seoAudit = require("./seoAudit");
const { localizedErrors } = require("./publicErrors");
const formGuard = require("./formGuard");

const app = express();
const PORT = process.env.PORT || 3001;
app.disable("x-powered-by");

// Behind a reverse proxy on the same host: take the client IP from X-Forwarded-For
app.set("trust proxy", "loopback");

// ── Middleware ──────────────────────────────────────────────
app.use(express.json());
app.use("/api", localizedErrors);
// Nothing under /api belongs in search results, least of all customers' SEO reports about other sites
app.use("/api", (_req, res, next) => {
  res.setHeader("X-Robots-Tag", "noindex, nofollow");
  next();
});

// ── Nodemailer transporter ──────────────────────────────────
function createTransporter() {
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT) || 587,
    secure: process.env.SMTP_SECURE === "true",
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });
}

// ── Helper: build HTML email ────────────────────────────────
// Everything a visitor typed goes through escapeHtml before it reaches an email's HTML
const escapeHtml = (value) =>
  String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

const text = (value) => (value ? escapeHtml(value) : null);
const list = (value) => (Array.isArray(value) ? value : value ? [value] : []);
// Only http(s) addresses become links: "javascript:…" or "data:…" stays plain text
const link = (url) =>
  /^https?:\/\//i.test(url)
    ? `<a href="${escapeHtml(url)}" style="color:#6C63FF;">${escapeHtml(url)}</a>`
    : escapeHtml(url);

// The Christmas giveaway (src/app/lib/contest.ts holds the same deadline for the pages):
// entries close on Sunday 20 December 2026 at midnight, Slovak time
const CONTEST_END = Date.parse("2026-12-20T23:59:59+01:00");

// The home page's free-proposal form (default), the general /kontakt form and the giveaway's entry
// form on /vianoce/ share /api/navrh
const FORMS = {
  navrh: {
    adminHeading: "Nový dopyt o návrh webu",
    adminSubject: "Nový dopyt",
    replySubject: "Re: Návrh webu",
    clientSubject: "Dostali sme váš formulár – siteleveled.com",
    received: "Váš formulár sme dostali.",
    promise: `Do <strong style="color:#6C63FF;">24 hodín</strong> sa vám ozveme s profesionálnym návrhom vašej webstránky.`,
  },
  kontakt: {
    adminHeading: "Nová správa z kontaktného formulára",
    adminSubject: "Nová správa",
    replySubject: "Re: Vaša správa",
    clientSubject: "Dostali sme vašu správu – siteleveled.com",
    received: "Vašu správu sme dostali.",
    promise: `Ozveme sa vám do <strong style="color:#6C63FF;">24 hodín</strong> v pracovný deň.`,
  },
  sutaz: {
    adminHeading: "Nová prihláška do vianočnej súťaže",
    adminSubject: "Súťaž",
    replySubject: "Re: Vianočná súťaž",
    clientSubject: "Ste vo vianočnej súťaži – siteleveled.com",
    received: "Vaša prihláška do vianočnej súťaže je v hre.",
    promise: `Výhercu vyhlásime v pondelok <strong style="color:#6C63FF;">21. decembra</strong> na Facebooku a Instagrame SiteLeveled.
      Nezabudnite sledovať SiteLeveled, verejne zdieľať súťažný príspevok a okomentovať ho. Na Facebooku môžete do komentára vložiť svoju pohľadnicu.<br><br>
      Ako účastník máte <strong style="color:#6C63FF;">zľavu 20 %</strong> na nový web alebo redizajn, ak si ho objednáte do 20. decembra.
      Výhercu kontaktujeme len e-mailom alebo zo stránky SiteLeveled a nikdy od vás nebudeme pýtať platbu ani údaje z karty.`,
  },
};

function buildAdminEmail(data, form) {
  // `value` is HTML: pass it through text(), link() or escapeHtml() first
  const row = (label, value) =>
    value
      ? `<tr>
           <td style="padding:8px 12px;font-weight:600;color:#888;font-size:13px;white-space:nowrap;vertical-align:top;">${label}</td>
           <td style="padding:8px 12px;color:#f5f5f0;font-size:14px;">${value}</td>
         </tr>`
      : "";

  const goals = list(data.goal).map((g) => (g === "Iné" && data.goalOther ? `Iné – ${data.goalOther}` : g));
  const goalDisplay = goals.length ? goals.map(escapeHtml).join(", ") : null;
  const colors = list(data.colors);

  return `<!DOCTYPE html>
<html lang="sk">
<head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background:#0a0a0f;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;">
  <div style="max-width:600px;margin:32px auto;background:#111118;border-radius:16px;overflow:hidden;border:1px solid rgba(255,255,255,0.07);">

    <!-- Header -->
    <div style="background:linear-gradient(135deg,#6C63FF20,#9F97FF10);padding:28px 32px;border-bottom:1px solid rgba(255,255,255,0.07);">
      <p style="margin:0 0 4px;font-size:12px;color:#6C63FF;letter-spacing:2px;text-transform:uppercase;">siteleveled.com</p>
      <h1 style="margin:0;font-size:22px;color:#f5f5f0;font-weight:700;">${form.adminHeading}</h1>
      <p style="margin:6px 0 0;font-size:13px;color:#888;">
        ${new Date().toLocaleString("sk-SK", { dateStyle: "full", timeStyle: "short", timeZone: "Europe/Bratislava" })}
      </p>
    </div>

    <!-- Kontaktné údaje -->
    <div style="padding:24px 32px 16px;">
      <p style="margin:0 0 12px;font-size:11px;color:#6C63FF;letter-spacing:2px;text-transform:uppercase;">Kontakt</p>
      <table style="width:100%;border-collapse:collapse;background:#0d0d14;border-radius:10px;overflow:hidden;">
        ${row("Možný spam", data.spamReasons?.length ? `${data.spamReasons.map(escapeHtml).join(", ")} – potvrdenie odosielateľovi nešlo` : null)}
        ${row("Jazyk dopytu", data.locale === "en" ? "English (en)" : "Slovenčina (sk)")}
        ${row("Meno", text(data.name))}
        ${row("Email", `<a href="mailto:${escapeHtml(data.email)}" style="color:#6C63FF;">${escapeHtml(data.email)}</a>`)}
        ${row("Firma / projekt", text(data.company))}
        ${row("Čo robia", text(data.about))}
      </table>
    </div>

    <!-- Web -->
    <div style="padding:8px 32px 16px;">
      <p style="margin:0 0 12px;font-size:11px;color:#6C63FF;letter-spacing:2px;text-transform:uppercase;">Web & Cieľ</p>
      <table style="width:100%;border-collapse:collapse;background:#0d0d14;border-radius:10px;overflow:hidden;">
        ${row("Má web?", data.hasWeb === "ano" ? `Áno${data.webUrl ? ` – ${link(data.webUrl)}` : ""}` : data.hasWeb === "nie" ? "Nie" : null)}
        ${row("Cieľ webu", goalDisplay)}
        ${row("Štýl", text(data.style))}
        ${row("Farebná paleta", colors.length ? colors.map(escapeHtml).join(", ") : null)}
      </table>
    </div>

    <!-- Doplnkové info -->
    <div style="padding:8px 32px 24px;">
      <p style="margin:0 0 12px;font-size:11px;color:#6C63FF;letter-spacing:2px;text-transform:uppercase;">Doplnkové info</p>
      <table style="width:100%;border-collapse:collapse;background:#0d0d14;border-radius:10px;overflow:hidden;">
        ${row("Inšpirácia", data.inspiration ? link(data.inspiration) : null)}
        ${row("Sociálne siete", text(data.socialMedia))}
        ${row("Poznámky", data.notes ? escapeHtml(data.notes).replace(/\n/g, "<br>") : null)}
      </table>
    </div>

    <!-- CTA -->
    <div style="padding:0 32px 28px;">
      <a href="mailto:${escapeHtml(data.email)}?subject=${encodeURIComponent(`${form.replySubject} – ${data.company}`)}"
         style="display:inline-block;padding:12px 24px;background:#6C63FF;color:#fff;border-radius:10px;text-decoration:none;font-size:14px;font-weight:600;">
        Odpovedať klientovi →
      </a>
    </div>

    <!-- Footer -->
    <div style="padding:16px 32px;border-top:1px solid rgba(255,255,255,0.07);text-align:center;">
      <p style="margin:0;font-size:12px;color:#555;">siteleveled.com · DOMAN s.r.o.</p>
    </div>
  </div>
</body>
</html>`;
}

function buildConfirmationEmail(name, form, locale = "sk") {
  const en = locale === "en";
  if (en) form = { ...form, received: form === FORMS.kontakt ? "We have received your message." : "We have received your design brief.", promise: "We will contact you by email to discuss the next steps." };
  return `<!DOCTYPE html>
<html lang="${locale}">
<head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background:#0a0a0f;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;">
  <div style="max-width:520px;margin:32px auto;background:#111118;border-radius:16px;overflow:hidden;border:1px solid rgba(255,255,255,0.07);">

    <div style="background:linear-gradient(135deg,#6C63FF20,#9F97FF10);padding:32px;border-bottom:1px solid rgba(255,255,255,0.07);text-align:center;">
      <p style="margin:0 0 8px;font-size:12px;color:#6C63FF;letter-spacing:2px;text-transform:uppercase;">siteleveled.com</p>
      <h1 style="margin:0;font-size:22px;color:#f5f5f0;">${en ? "Thank you" : "Ďakujeme"}, ${escapeHtml(name)}!</h1>
    </div>

    <div style="padding:32px;text-align:center;">
      <div style="width:56px;height:56px;background:#1AFF8C15;border-radius:50%;margin:0 auto 20px;display:flex;align-items:center;justify-content:center;">
        <span style="font-size:28px;">✓</span>
      </div>
      <p style="margin:0 0 16px;font-size:16px;color:#f5f5f0;line-height:1.6;">
        ${form.received}
      </p>
      <p style="margin:0;font-size:14px;color:#888;line-height:1.7;">
        ${form.promise}
        ${en ? "No spam, no obligation." : "Žiadny spam, žiadne záväzky."}
      </p>
    </div>

    <div style="padding:0 32px 28px;text-align:center;">
      <p style="margin:0;font-size:12px;color:#555;">
        ${en ? "Questions? Email us at" : "Otázky? Napíšte nám na"}
        <a href="mailto:info@siteleveled.com" style="color:#6C63FF;">info@siteleveled.com</a>
      </p>
    </div>

    <div style="padding:16px 32px;border-top:1px solid rgba(255,255,255,0.07);text-align:center;">
      <p style="margin:0;font-size:12px;color:#555;"><a href="https://siteleveled.com/${en ? "en/" : ""}" style="color:#888;">siteleveled.com</a> · DOMAN s.r.o.</p>
      <p style="margin:6px 0 0;font-size:12px;color:#555;">
        <a href="https://siteleveled.com/${en ? "en/privacy/" : "ochrana-osobnych-udajov/"}" style="color:#555;">${en ? "Privacy policy" : "Ako spracúvame vaše údaje"}</a>
      </p>
    </div>
  </div>
</body>
</html>`;
}

// ── POST /api/navrh ─────────────────────────────────────────
app.post("/api/navrh", async (req, res) => {
  const {
    name, email, company, about,
    hasWeb, webUrl,
    goal, goalOther, style, colors,
    inspiration, socialMedia, notes,
    source,
    website, elapsed, turnstile, consent,
    locale = "sk",
  } = req.body || {};
  if (locale !== "sk" && locale !== "en") return res.status(400).json({ error: "INVALID_LOCALE" });
  const contest = source === "sutaz";
  const form = source === "kontakt" ? FORMS.kontakt : contest ? FORMS.sutaz : FORMS.navrh;
  if (contest && Date.now() > CONTEST_END) return res.status(400).json({ error: "CONTEST_CLOSED" });

  // Basic validation; a giveaway entry also needs what the owner picks the winner by, the profile
  // that shows the conditions were met, and agreement to the rules
  const required = contest ? [name, email, company, about, goal, notes, socialMedia] : [name, email, company];
  if (!required.every(value => typeof value === "string" && value.trim()) || (contest && consent !== true)) {
    return res.status(400).json({ error: "Chýbajú povinné polia." });
  }
  // A dot may not start or end the part before @, or follow another dot
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || /^\.|\.\.|\.@/.test(email)) {
    return res.status(400).json({ error: "Neplatný email." });
  }
  if (formGuard.overLimit(req.ip)) return res.status(429).json({ error: "FORM_LIMIT" });
  const human = await formGuard.verifyHuman(turnstile);
  if (human === "fail") {
    // A visible error, not a silent success: a real visitor whose check failed must know to retry
    console.warn("Form submission refused (Turnstile)");
    return res.status(400).json({ error: "CAPTCHA_FAILED" });
  }
  const check = formGuard.inspect({ website, elapsed, name, company, notes, email, turnstile: human });
  if (check.drop) {
    // No form fields or IP in the log, only which check fired
    console.warn(`Form submission dropped (${check.reasons.join(", ")})`);
    return res.json({ ok: true });
  }
  const suspect = check.reasons.length > 0;

  // Check env config
  if (!app.locals.mailTransport && (!process.env.SMTP_HOST || !process.env.SMTP_USER || !process.env.SMTP_PASS)) {
    console.error("SMTP not configured – check server/.env");
    return res.status(500).json({ error: "Server nie je nakonfigurovaný." });
  }

  try {
    const transporter = app.locals.mailTransport || createTransporter();
    const data = {
      locale, name, email, company, about, hasWeb, webUrl, goal, goalOther, style, colors, inspiration, socialMedia,
      notes: contest ? `Prečo práve oni:\n${notes}` : notes,
      spamReasons: check.reasons,
    };

    // 1. Email to site owner
    await transporter.sendMail({
      from: `"SiteLeveled" <${process.env.SMTP_FROM || process.env.SMTP_USER}>`,
      to: process.env.MAIL_TO || process.env.SMTP_USER,
      replyTo: email,
      subject: `${suspect ? "[Možný spam] " : ""}${form.adminSubject} – ${name} (${company})`,
      html: buildAdminEmail(data, form),
    });

    // 2. Confirmation email to client, unless the enquiry looks like a bot's: bots type in other
    // people's addresses, and mail they never asked for hurts the domain's sender reputation
    if (!suspect) await transporter.sendMail({
      from: `"SiteLeveled" <${process.env.SMTP_FROM || process.env.SMTP_USER}>`,
      to: email,
      // The giveaway runs in Slovak only
      subject: locale === "en" && !contest ? (source === "kontakt" ? "We received your message – SiteLeveled" : "We received your design brief – SiteLeveled") : form.clientSubject,
      html: buildConfirmationEmail(name, form, contest ? "sk" : locale),
    });

    res.json({ ok: true });
  } catch (err) {
    // No form fields in the log: the visitor sees the error and can resend, and journald keeps
    // logs longer than the privacy policy allows for enquiries
    console.error(`Email send error (${source === "kontakt" || contest ? source : "navrh"} form):`, err);
    console.error("SMTP config:", {
      host: process.env.SMTP_HOST,
      port: process.env.SMTP_PORT,
      secure: process.env.SMTP_SECURE,
      user: process.env.SMTP_USER ? "configured" : "missing",
      pass: process.env.SMTP_PASS ? "configured" : "missing",
    });
    res.status(500).json({ error: "Odoslanie emailu zlyhalo." });
  }
});

// ── /api/seo-audit (customer SEO audit via Unlighthouse) ────
app.use("/api/seo-audit", seoAudit);

// ── /api/csp-report ─────────────────────────────────────────
// Browsers post Content-Security-Policy violations here (policy in nginx, docs/security-headers.md).
// Logged to the journal only; at most 100 an hour so junk posts can't flood it.
let cspLogTimes = [];
const cspText = (value) => String(value || "").replace(/[\x00-\x1f]/g, " ").slice(0, 200);
app.post(
  "/api/csp-report",
  express.json({ type: ["application/csp-report", "application/reports+json"], limit: "16kb" }),
  (req, res) => {
    const report = req.body?.["csp-report"] || (Array.isArray(req.body) && req.body[0]?.body) || {};
    const blocked = cspText(report["blocked-uri"] || report.blockedURL);
    const now = Date.now();
    cspLogTimes = cspLogTimes.filter((t) => t > now - 60 * 60 * 1000);
    // Browser extensions inject their own scripts; those reports say nothing about the site
    if (!/^[a-z-]*extension/.test(blocked) && cspLogTimes.length < 100) {
      cspLogTimes.push(now);
      const directive = cspText(report["effective-directive"] || report.effectiveDirective || report["violated-directive"]);
      console.warn(`CSP violation: ${directive} blocked ${blocked || "(inline)"} on ${cspText(report["document-uri"] || report.documentURL)}`);
    }
    res.status(204).end();
  }
);

// ── Serve built frontend in production ──────────────────────
if (process.env.NODE_ENV === "production") {
  const distPath = path.join(__dirname, "../dist");
  app.use(express.static(distPath));
  app.get("*", (req, res) => {
    const english = /^\/en(?:\/|$)/.test(req.path);
    res.status(404).sendFile(path.join(distPath, english ? "en/404.html" : "404.html"));
  });
}

// ── Start ────────────────────────────────────────────────────
if (require.main === module) app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
  if (process.env.NODE_ENV === "production") {
    console.log("Serving built frontend from ../dist");
  }
});

module.exports = { app, FORMS, CONTEST_END, buildAdminEmail, buildConfirmationEmail };
