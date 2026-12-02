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

/**
 * The giveaway post on Facebook. Empty: the pages link the Facebook page instead (the post is pinned
 * there). Set: they offer to share it (components/contest/SharePost.tsx). 2026-12-02: an older post
 * of the page, for the owner to test sharing; swap in the giveaway post once it is published.
 */
export const CONTEST_POST_URL = "https://www.facebook.com/permalink.php?story_fbid=pfbid02e4hSnQmwpLDwoBzsiuTUXZHdaCxJKN1dzqrERGLirD2wX2X7CjfvcWSWsjbBWzeQl&id=61591427407101";
/** The giveaway post on Instagram, which has no web share: the link opens it in the app. 2026-12-02: an older post, for testing */
export const INSTAGRAM_POST_URL = "https://www.instagram.com/p/DfJk4XQDhTb/";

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
