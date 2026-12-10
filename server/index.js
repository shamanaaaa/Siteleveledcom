require("dotenv").config();
const express = require("express");
const nodemailer = require("nodemailer");
const path = require("path");
const seoAudit = require("./seoAudit");
const { localizedErrors } = require("./publicErrors");
const formGuard = require("./formGuard");
const { FORMS, buildAdminEmail, buildConfirmationEmail } = require("./emails");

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

// ── Emails (templates in emails.js) ─────────────────────────
// The Christmas giveaway's deadline is in contest.json, which the pages read too: entries close on
// Sunday 20 December 2026 at midnight, Slovak time
const CONTEST_END = Date.parse(require("./contest.json").end);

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
      html: buildConfirmationEmail(name, form, contest ? "sk" : locale, { company, about }),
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

// ── /api/google-reviews (live reviews of the Google Business Profile) ──
app.use("/api/google-reviews", require("./googleReviews"));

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
