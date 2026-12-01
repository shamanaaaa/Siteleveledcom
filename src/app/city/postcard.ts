import { drawText, printable, textWidth, FONT_ASCENT } from "./font";
import { hash, translate, type Surface } from "./pixel";
import { CITY_H, CITY_W, GIFT_PLOT, STILL_T, drawCity, drawGround, drawMarker } from "./render";

/*
 * The Christmas giveaway's pictures (see lib/contest.ts), drawn with the city's pixel engine:
 * - the postcard an entrant gets after sending the form (4:5, 1080×1350 once scaled ×3), which
 *   they post as their comment under the giveaway post; the browser draws it from what they typed
 * - the same layout with fixed text for the giveaway post itself
 * - the 1200×630 link preview of /vianoce/, written at build time by scripts/cityPages.ts
 */

export const CARD_W = 360;
export const CARD_H = 450;
export const CARD_SCALE = 3;

const NIGHT = "#110128";
const WHITE = "#F5F5F0";
const MINT = "#85FFEB";
const SUN = "#FFD27A";
const LILAC = "#C9C2DD";
const BLUE = "#3D5FF5";
const SHADOW = "#2a1850";

const SEASON = { snow: true, gift: true } as const;

/** Night sky with stars and a few big snowflakes, so the edges of the card aren't empty */
function sky(s: Surface, w: number, h: number) {
  for (let i = 0; i < 220; i++) {
    const x = Math.floor(hash(i, 1) * w);
    const y = Math.floor(hash(i, 2) * h);
    const r = hash(i, 3);
    s.fill(x, y, 1, 1, r > 0.85 ? "#ffffff" : r > 0.6 ? "#b9c0e6" : "#3a2a66");
  }
}

function frame(s: Surface, w: number, h: number, color: string) {
  s.fill(0, 0, w, 2, color);
  s.fill(0, h - 2, w, 2, color);
  s.fill(0, 0, 2, h, color);
  s.fill(w - 2, 0, 2, h, color);
}

/** Text with a one-pixel drop shadow, centred on cx */
function centred(s: Surface, text: string, cx: number, y: number, color: string, scale = 1) {
  const x = Math.round(cx - textWidth(text, scale) / 2);
  drawText(s, text, x + scale, y + scale, SHADOW, scale);
  drawText(s, text, x, y, color, scale);
}

/** Split into lines no wider than maxWidth; a single word that is too long gets cut */
export function wrapText(text: string, maxWidth: number, scale: number) {
  const lines: string[] = [];
  let current = "";
  for (const word of text.split(" ")) {
    const next = current ? `${current} ${word}` : word;
    if (current && textWidth(next, scale) > maxWidth) {
      lines.push(current);
      current = word;
    } else current = next;
  }
  if (current) lines.push(current);
  return lines.map((line) => {
    while (line.length > 1 && textWidth(line, scale) > maxWidth) line = line.slice(0, -1);
    return line;
  });
}

/** The biggest scale (3, 2 or 1) at which the text fits in maxLines lines */
function fit(text: string, maxWidth: number, maxLines: number) {
  for (const scale of [3, 2]) {
    const lines = wrapText(text, maxWidth, scale);
    if (lines.length <= maxLines && lines.every((line) => textWidth(line, scale) <= maxWidth)) return { scale, lines };
  }
  return { scale: 1, lines: wrapText(text, maxWidth, 1).slice(0, maxLines + 1) };
}

export interface CardText {
  /** Small line at the top */
  kicker: string;
  /** Mint line above the big text */
  lead: string;
  /** The big text: the entrant's project name, or the giveaway's headline */
  title: string;
  /** Under the big text, in small letters (may be empty) */
  sub: string;
  /** Bottom lines: a big one and a small one */
  footer: [string, string];
}

/** An entrant's postcard: their project on the lot with the present */
export function entrantCard(name: string, about: string): CardText {
  return {
    kicker: "SITELEVELED CITY · VIANOCE 2026",
    lead: "TU BUDE STÁŤ WEB",
    title: printable(name) || "VÁŠ PROJEKT",
    sub: printable(about),
    footer: ["VYHRAJTE WEB ZA 300 €", "SITELEVELED.COM/VIANOCE · DO 20. 12."],
  };
}

/** The picture for the giveaway post on Facebook and Instagram */
export const POSTER: CardText = {
  kicker: "SITELEVELED · VIANOČNÁ SÚŤAŽ",
  lead: "VYHRAJTE",
  title: "NOVÝ WEB ZA 300 €",
  sub: "ALEBO REDIZAJN SÚČASNÉHO WEBU",
  footer: ["PRIHLÁŠKY DO 20. 12.", "SITELEVELED.COM/VIANOCE"],
};

export function drawCard(s: Surface, text: CardText, t = STILL_T) {
  s.fill(0, 0, CARD_W, CARD_H, NIGHT);
  sky(s, CARD_W, CARD_H);
  const cx = CARD_W / 2;

  centred(s, text.kicker, cx, 14 + FONT_ASCENT, LILAC);
  centred(s, text.lead, cx, 34 + 2 * FONT_ASCENT, MINT, 2);

  const title = fit(text.title, CARD_W - 32, 2);
  const lineH = (7 + FONT_ASCENT + 2) * title.scale;
  let y = 60 + FONT_ASCENT * title.scale;
  // One line sits in the middle of the room two would take
  if (title.lines.length === 1 && title.scale > 1) y += Math.round(lineH / 2);
  for (const line of title.lines) {
    centred(s, line, cx, y, WHITE, title.scale);
    y += lineH;
  }
  const sub = wrapText(text.sub, CARD_W - 40, 1).slice(0, 2);
  sub.forEach((line, i) => centred(s, line, cx, 124 + FONT_ASCENT + i * 11, LILAC));

  // The city sits under the text; its empty sky overlaps nothing but the lowest line
  const city = translate(s, Math.round((CARD_W - CITY_W) / 2), 146);
  drawGround(city, true);
  drawCity(city, { locale: "sk", t, intro: Infinity, hovered: null, season: SEASON });
  drawMarker(city, GIFT_PLOT, t);

  centred(s, text.footer[0], cx, 404 + 2 * FONT_ASCENT, SUN, 2);
  centred(s, text.footer[1], cx, 430 + FONT_ASCENT, LILAC);
  frame(s, CARD_W, CARD_H, BLUE);
}

/* ── Link preview of /vianoce/ ───────────────────────────── */

export const OG_W = 400;
export const OG_H = 210;

const PANEL_W = 176;

export function drawContestOg(s: Surface) {
  s.fill(0, 0, OG_W, OG_H, NIGHT);
  sky(s, OG_W, OG_H);
  // The present's corner of the city, the island's front edge just inside the picture
  const city = translate(s, OG_W - CITY_W + 40, OG_H - CITY_H + 4);
  drawGround(city, true);
  drawCity(city, { locale: "sk", t: STILL_T, intro: Infinity, hovered: null, season: SEASON });
  drawMarker(city, GIFT_PLOT, STILL_T);

  s.fill(0, 0, PANEL_W - 8, OG_H, NIGHT);
  for (let x = PANEL_W - 8; x < PANEL_W + 4; x++) {
    for (let y = 0; y < OG_H; y++) if (hash(x, y, 5) * 12 > x - (PANEL_W - 8)) s.fill(x, y, 1, 1, NIGHT);
  }
  const left = 16;
  drawText(s, "VIANOČNÁ SÚŤAŽ", left, 18, MINT);
  s.fill(left, 30, textWidth("VIANOČNÁ SÚŤAŽ"), 1, BLUE);
  for (const [i, line] of ["VYHRAJTE", "NOVÝ WEB", "ZA 300 €"].entries()) {
    drawText(s, line, left + 1, 46 + i * 24 + 1, SHADOW, 2);
    drawText(s, line, left, 46 + i * 24, i === 2 ? SUN : WHITE, 2);
  }
  drawText(s, "ALEBO REDIZAJN WEBU", left, 128, LILAC);
  drawText(s, "PRIHLÁŠKY DO 20. 12.", left, OG_H - 40, WHITE);
  drawText(s, "SITELEVELED.COM/VIANOCE", left, OG_H - 28, MINT);
  frame(s, OG_W, OG_H, BLUE);
}
