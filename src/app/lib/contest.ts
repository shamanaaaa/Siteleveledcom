/*
 * The Christmas giveaway 2026 (Slovak only): /vianoce/pravidla/ with the rules and the present in
 * the pixel city. Its page with the entry form was removed on 2026-12-23, after it ended: /vianoce/
 * is now the Christmas greeting in public/vianoce/. What it promised comes from the owner (2026-12-01):
 * a new website or a redesign worth 300 €, entries until Sunday 20 December, the winner announced
 * on Monday 21 December and picked by the owner by project, not drawn. The deadline and the
 * addresses live in server/contest.json, which the server reads too (deadline, links in the
 * confirmation email): change them there.
 */
import contest from "../../../server/contest.json";

/** Last moment to enter: Sunday 20 December 2026, 23:59:59 Slovak time */
export const CONTEST_END = Date.parse(contest.end);

export const FACEBOOK_URL = contest.facebookPage;
/** Empty hides the Instagram link on the pages */
export const INSTAGRAM_URL = contest.instagramPage;

/**
 * The giveaway post on Facebook. Empty: the share buttons and emails link the Facebook page instead
 * (the post is pinned there). Set: they offer to share it.
 * Since 2026-12-02 evening: the published giveaway posts.
 */
export const CONTEST_POST_URL = contest.facebookPost;
/** The giveaway post on Instagram, which has no web share: the link opens it in the app. Empty: the profile */
export const INSTAGRAM_POST_URL = contest.instagramPost;

/** Facebook's share dialog for a link; for a facebook.com post it attaches that post */
export const facebookShareUrl = (url: string) => `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`;

export type Platform = "facebook" | "instagram";

/**
 * Which app the visitor came from, so the form can ask for the right profile. The links in the
 * posts carry ?z=fb or ?z=ig; without one, the in-app browser's name in the user agent or the
 * referrer tells. Neither says who the visitor is, only where they clicked.
 */
export function arrivedFrom({ search, userAgent, referrer }: { search: string; userAgent: string; referrer: string }): Platform | "" {
  const tag = new URLSearchParams(search).get("z");
  if (tag === "fb") return "facebook";
  if (tag === "ig") return "instagram";
  if (/Instagram/.test(userAgent)) return "instagram";
  if (/FBAN|FBAV|FB_IAB|FBIOS/.test(userAgent)) return "facebook";
  if (/(^|\.)instagram\.com/.test(hostOf(referrer))) return "instagram";
  if (/(^|\.)(facebook\.com|fb\.com|fb\.me)$/.test(hostOf(referrer))) return "facebook";
  return "";
}
function hostOf(url: string) {
  try {
    return new URL(url).hostname;
  } catch {
    return "";
  }
}

export const isContestOpen = (now = Date.now()) => now <= CONTEST_END;

/** The city wears snow from 1 December to Epiphany (6 January) */
export function isSnowSeason(now = new Date()) {
  const month = now.getMonth();
  return month === 11 || (month === 0 && now.getDate() <= 6);
}
