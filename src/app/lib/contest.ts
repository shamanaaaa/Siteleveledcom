/*
 * The Christmas giveaway 2026 (Slovak only): /vianoce/ with the entry form, /vianoce/pravidla/ with
 * the rules, and the present in the pixel city. What it promises comes from the owner (2026-12-01):
 * a new website or a redesign worth 300 €, entries until Sunday 20 December, the winner announced
 * on Monday 21 December and picked by the owner by project, not drawn. server/index.js keeps its
 * own copy of CONTEST_END for the same deadline.
 */

/** Last moment to enter: Sunday 20 December 2026, 23:59:59 Slovak time */
export const CONTEST_END = Date.parse("2026-12-20T23:59:59+01:00");

export const FACEBOOK_URL = "https://www.facebook.com/profile.php?id=61591427407101";
/** Empty hides the Instagram link on the pages */
export const INSTAGRAM_URL = "https://www.instagram.com/siteleveled/";

export const isContestOpen = (now = Date.now()) => now <= CONTEST_END;

/** The city wears snow from 1 December to Epiphany (6 January) */
export function isSnowSeason(now = new Date()) {
  const month = now.getMonth();
  return month === 11 || (month === 0 && now.getDate() <= 6);
}
