// The emails /api/navrh sends: the enquiry for the owner and the confirmation for the visitor.
// Styled like the light site (theme.css): white card on #F4F4F6, ink #110128, blue #3D5FF5, mint
// accents, heavy headings. Email clients ignore web fonts and most CSS, so everything is inline in
// tables, with the system font after Hanken Grotesk.
const contest = require("./contest.json");

const SITE = "https://siteleveled.com";
const FONT = "'Hanken Grotesk',-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif";
const C = {
  page: "#F4F4F6",
  card: "#FFFFFF",
  line: "#E5E5E5",
  rule: "#EDEDF0",
  ink: "#110128",
  body: "#3F3F46",
  subtle: "#52525B",
  blue: "#3D5FF5",
  link: "#2B47D9",
  mint: "#85FFEB",
  mintSoft: "#C9FFF5",
  teal: "#0E6B5C",
  warnBg: "#FDECEF",
  warn: "#C81E3A",
};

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
    ? `<a href="${escapeHtml(url)}" style="color:${C.link};">${escapeHtml(url)}</a>`
    : escapeHtml(url);

/** Where an entrant gets their postcard again: /vianoce/ draws it from these two lines */
const postcardUrl = (data) =>
  `${SITE}/vianoce/?nazov=${encodeURIComponent(data.company || "")}&popis=${encodeURIComponent(data.about || "")}#pohladnica`;

// The home page's free-proposal form (default), the general /kontakt form and the giveaway's entry
// form on /vianoce/. `promise` is a list of HTML paragraphs; `links(data)` adds buttons.
const FORMS = {
  navrh: {
    adminHeading: "Nový dopyt o návrh webu",
    adminSubject: "Nový dopyt",
    replySubject: "Re: Návrh webu",
    clientSubject: "Dostali sme váš formulár – siteleveled.com",
    received: "Váš formulár sme dostali.",
    promise: [`Do <strong style="color:${C.ink};">24 hodín</strong> sa vám ozveme s profesionálnym návrhom vašej webstránky.`],
    closing: "Žiadny spam, žiadne záväzky.",
  },
  kontakt: {
    adminHeading: "Nová správa z kontaktného formulára",
    adminSubject: "Nová správa",
    replySubject: "Re: Vaša správa",
    clientSubject: "Dostali sme vašu správu – siteleveled.com",
    received: "Vašu správu sme dostali.",
    promise: [`Ozveme sa vám do <strong style="color:${C.ink};">24 hodín</strong> v pracovný deň.`],
    closing: "Žiadny spam, žiadne záväzky.",
  },
  sutaz: {
    adminHeading: "Nová prihláška do vianočnej súťaže",
    adminSubject: "Súťaž",
    replySubject: "Re: Vianočná súťaž",
    clientSubject: "Ste vo vianočnej súťaži – siteleveled.com",
    received: "Vaša prihláška do vianočnej súťaže je v hre.",
    promise: [
      `Výhercu vyhlásime v pondelok <strong style="color:${C.ink};">21. decembra</strong> na Facebooku a Instagrame SiteLeveled.`,
      "Aby ste boli v hre, sledujte SiteLeveled, verejne zdieľajte súťažný príspevok a okomentujte ho. Na Facebooku môžete do komentára vložiť svoju pohľadnicu.",
      `Ako účastník máte <strong style="color:${C.ink};">zľavu 20 %</strong> na nový web alebo redizajn, ak si ho objednáte do 20. decembra.`,
    ],
    note: "Výhercu kontaktujeme len e-mailom alebo zo stránky SiteLeveled a nikdy od vás nebudeme pýtať platbu ani údaje z karty.",
    links: (data) => [
      { label: "Vaša pohľadnica", href: postcardUrl(data), primary: true },
      { label: "Súťažný príspevok na Facebooku", href: contest.facebookPost || contest.facebookPage },
      ...(contest.instagramPost || contest.instagramPage ? [{ label: "Príspevok na Instagrame", href: contest.instagramPost || contest.instagramPage }] : []),
    ],
  },
};

/* ── Building blocks ─────────────────────────────────────── */

function shell({ lang, preheader, body, footer }) {
  return `<!DOCTYPE html>
<html lang="${lang}">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="color-scheme" content="light">
<meta name="supported-color-schemes" content="light">
</head>
<body style="margin:0;padding:0;background:${C.page};font-family:${FONT};">
  <div style="display:none;max-height:0;overflow:hidden;opacity:0;">${preheader}</div>
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:${C.page};">
    <tr><td align="center" style="padding:32px 14px;">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:560px;background:${C.card};border:1px solid ${C.line};border-radius:20px;">
        <tr><td style="padding:28px 32px 0;">
          <a href="${SITE}/${lang === "en" ? "en/" : ""}" style="text-decoration:none;font-size:13px;font-weight:800;letter-spacing:3px;"><span style="color:${C.ink};">SITE</span><span style="color:${C.blue};">LEVELED</span></a>
        </td></tr>
        ${body}
      </table>
      <p style="margin:18px 0 0;font-size:12px;line-height:1.6;color:${C.subtle};">${footer}</p>
    </td></tr>
  </table>
</body>
</html>`;
}

function button({ label, href, primary }) {
  const style = primary
    ? `background:${C.ink};color:#FFFFFF;border:1px solid ${C.ink};`
    : `background:#FFFFFF;color:${C.ink};border:1px solid #D4D4DA;`;
  const arrow = primary ? ` <span style="color:${C.mint};">&rarr;</span>` : "";
  return `<a href="${escapeHtml(href)}" style="display:inline-block;margin:0 8px 10px 0;padding:13px 20px;border-radius:14px;${style}font-size:15px;font-weight:800;text-decoration:none;">${escapeHtml(label)}${arrow}</a>`;
}

/* ── For the owner ───────────────────────────────────────── */

function buildAdminEmail(data, form) {
  // `value` is HTML: pass it through text(), link() or escapeHtml() first
  const row = (label, value) =>
    value
      ? `<tr>
          <td style="padding:10px 14px 10px 0;border-top:1px solid ${C.rule};width:120px;vertical-align:top;font-size:13px;color:${C.subtle};">${label}</td>
          <td style="padding:10px 0;border-top:1px solid ${C.rule};vertical-align:top;font-size:15px;line-height:1.5;color:${C.ink};">${value}</td>
        </tr>`
      : "";
  const section = (title, rows) => {
    const content = rows.join("");
    return content
      ? `<tr><td style="padding:22px 32px 0;">
          <p style="margin:0 0 6px;font-size:12px;font-weight:800;letter-spacing:1.5px;text-transform:uppercase;color:${C.subtle};">${title}</p>
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">${content}</table>
        </td></tr>`
      : "";
  };

  const goals = list(data.goal).map((g) => (g === "Iné" && data.goalOther ? `Iné – ${data.goalOther}` : g));
  const colors = list(data.colors);
  const when = new Date().toLocaleString("sk-SK", { dateStyle: "full", timeStyle: "short", timeZone: "Europe/Bratislava" });
  const spam = data.spamReasons?.length
    ? `<tr><td style="padding:18px 32px 0;">
        <p style="margin:0;padding:12px 16px;border-radius:12px;background:${C.warnBg};color:${C.warn};font-size:14px;line-height:1.5;"><strong>Možný spam:</strong> ${data.spamReasons.map(escapeHtml).join(", ")} – potvrdenie odosielateľovi nešlo</p>
      </td></tr>`
    : "";

  const body = `
        <tr><td style="padding:18px 32px 0;">
          <h1 style="margin:0;font-size:26px;line-height:1.2;font-weight:900;color:${C.ink};">${form.adminHeading}</h1>
          <p style="margin:8px 0 0;font-size:13px;color:${C.subtle};">${when}</p>
        </td></tr>
        ${spam}
        ${section("Kontakt", [
          row("Meno", text(data.name)),
          row("E-mail", `<a href="mailto:${escapeHtml(data.email)}" style="color:${C.link};">${escapeHtml(data.email)}</a>`),
          row("Firma / projekt", text(data.company)),
          row("Čo robia", text(data.about)),
          row("Jazyk dopytu", data.locale === "en" ? "English (en)" : "Slovenčina (sk)"),
        ])}
        ${section("Web a cieľ", [
          row("Má web?", data.hasWeb === "ano" ? `Áno${data.webUrl ? ` – ${link(data.webUrl)}` : ""}` : data.hasWeb === "nie" ? "Nie" : null),
          row("Cieľ webu", goals.length ? goals.map(escapeHtml).join(", ") : null),
          row("Štýl", text(data.style)),
          row("Farebná paleta", colors.length ? colors.map(escapeHtml).join(", ") : null),
        ])}
        ${section("Doplnkové info", [
          row("Inšpirácia", data.inspiration ? link(data.inspiration) : null),
          row("Sociálne siete", text(data.socialMedia)),
          row("Poznámky", data.notes ? escapeHtml(data.notes).replace(/\n/g, "<br>") : null),
        ])}
        <tr><td style="padding:26px 32px 32px;">
          ${button({ label: "Odpovedať", href: `mailto:${data.email}?subject=${encodeURIComponent(`${form.replySubject} – ${data.company}`)}`, primary: true })}
        </td></tr>`;

  return shell({
    lang: "sk",
    preheader: `${escapeHtml(data.name)} · ${escapeHtml(data.company)}`,
    body,
    footer: `siteleveled.com · DOMAN s.r.o.`,
  });
}

/* ── For the visitor ─────────────────────────────────────── */

// § 3a Obchodného zákonníka: business letters, e-mails included, carry the company's identification
const COMPANY = {
  sk: "DOMAN s.r.o., Ulica Funduše 1165/26, 951&nbsp;17 Cabaj-Čápor, IČO 47&nbsp;912&nbsp;383, zapísaná v OR Okresného súdu Nitra, oddiel Sro, vložka č. 37856/N",
  en: "DOMAN s.r.o., Ulica Funduše 1165/26, 951&nbsp;17 Cabaj-Čápor, Slovakia, company ID 47&nbsp;912&nbsp;383, Business Register of the District Court Nitra, Section Sro, Insert No. 37856/N",
};

// The English site never promises a reply time (see english-version-status), so no "24" in English
const ENGLISH = {
  received: (form) => (form === FORMS.kontakt ? "We have received your message." : "We have received your design brief."),
  promise: ["We will contact you by email to discuss the next steps."],
  closing: "No spam, no obligation.",
};

function buildConfirmationEmail(name, form, locale = "sk", data = {}) {
  const en = locale === "en";
  const received = en ? ENGLISH.received(form) : form.received;
  const promise = en ? ENGLISH.promise : form.promise;
  const closing = en ? ENGLISH.closing : form.closing;
  const links = !en && form.links ? form.links(data) : [];
  const paragraph = (html) => `<p style="margin:0 0 14px;font-size:16px;line-height:1.65;color:${C.body};">${html}</p>`;

  const body = `
        <tr><td style="padding:30px 32px 0;">
          <table role="presentation" cellpadding="0" cellspacing="0" border="0"><tr>
            <td width="48" height="48" align="center" style="width:48px;height:48px;border-radius:50%;background:${C.mintSoft};color:${C.teal};font-size:22px;font-weight:900;line-height:48px;">&#10003;</td>
          </tr></table>
          <h1 style="margin:20px 0 10px;font-size:28px;line-height:1.2;font-weight:900;color:${C.ink};">${en ? "Thank you" : "Ďakujeme"}, <span style="font-weight:400;">${escapeHtml(name)}!</span></h1>
          <p style="margin:0 0 18px;font-size:18px;line-height:1.5;font-weight:700;color:${C.ink};">${received}</p>
          ${promise.map(paragraph).join("")}
          ${links.length ? `<div style="padding:8px 0 4px;">${links.map(button).join("")}</div>` : ""}
          ${form.note && !en ? `<p style="margin:12px 0 0;padding:12px 16px;border-radius:12px;background:${C.page};font-size:14px;line-height:1.55;color:${C.subtle};">${form.note}</p>` : ""}
          ${closing ? `<p style="margin:16px 0 0;font-size:14px;color:${C.subtle};">${closing}</p>` : ""}
        </td></tr>
        <tr><td style="padding:26px 32px 30px;">
          <p style="margin:0;padding-top:18px;border-top:1px solid ${C.rule};font-size:14px;line-height:1.6;color:${C.subtle};">
            ${en ? "Questions? Email us at" : "Otázky? Napíšte nám na"}
            <a href="mailto:info@siteleveled.com" style="color:${C.link};">info@siteleveled.com</a>${en ? "." : ` alebo zavolajte na <a href="tel:+421910803993" style="color:${C.link};white-space:nowrap;">0910&nbsp;803&nbsp;993</a>.`}
          </p>
        </td></tr>`;

  return shell({
    lang: locale,
    preheader: received,
    body,
    footer: `<a href="${SITE}/${en ? "en/" : ""}" style="color:${C.subtle};">siteleveled.com</a> · <a href="${SITE}/${en ? "en/privacy/" : "ochrana-osobnych-udajov/"}" style="color:${C.subtle};">${en ? "Privacy policy" : "Ako spracúvame vaše údaje"}</a><br>${COMPANY[en ? "en" : "sk"]}`,
  });
}

module.exports = { FORMS, buildAdminEmail, buildConfirmationEmail, postcardUrl };
