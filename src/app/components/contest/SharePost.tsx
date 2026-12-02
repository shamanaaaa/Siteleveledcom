import type { MouseEvent } from "react";
import { Facebook, Instagram } from "lucide-react";
import { CONTEST_POST_URL, FACEBOOK_URL, INSTAGRAM_POST_URL, facebookShareUrl } from "../../lib/contest";

const buttonClass =
  "inline-flex h-[56px] items-center gap-2.5 rounded-[18px] border border-line-strong bg-white px-6 text-[1.02rem] font-extrabold text-ink transition-colors hover:border-ink";

/**
 * Sharing the giveaway post, one of the entry conditions. On a computer Facebook's share dialog
 * opens in a small window with the post attached. On a phone the link opens the post itself, which
 * the Facebook app takes over, and people share it with its own Share button: the web share
 * dialog would ask phone visitors to log in to Facebook in the browser.
 * Until the post's address is in lib/contest.ts this links the Facebook page, where it's pinned.
 */
export function SharePost({ className = "" }: { className?: string }) {
  if (!CONTEST_POST_URL) {
    return (
      <a href={FACEBOOK_URL} target="_blank" rel="noopener noreferrer" className={`${buttonClass} ${className}`}>
        <Facebook size={18} /> Na súťažný príspevok
      </a>
    );
  }
  const onClick = (event: MouseEvent) => {
    if (window.matchMedia("(pointer: coarse)").matches) return;
    event.preventDefault();
    window.open(facebookShareUrl(CONTEST_POST_URL), "fb-share", "width=620,height=680");
  };
  return (
    <a href={CONTEST_POST_URL} target="_blank" rel="noopener noreferrer" onClick={onClick} className={`${buttonClass} ${className}`}>
      <Facebook size={18} /> Zdieľať súťažný príspevok
    </a>
  );
}

/** The giveaway post on Instagram: people share it to their story from the app */
export function InstagramPost({ className = "" }: { className?: string }) {
  if (!INSTAGRAM_POST_URL) return null;
  return (
    <a href={INSTAGRAM_POST_URL} target="_blank" rel="noopener noreferrer" className={`${buttonClass} ${className}`}>
      <Instagram size={18} /> Príspevok na Instagrame
    </a>
  );
}
