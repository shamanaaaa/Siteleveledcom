import { ArrowUpRight } from "lucide-react";
import { PageHero } from "../components/fx/PageHero";
import { WRITE_REVIEW_URL } from "../lib/googleReviews";

/*
 * Slovak only, noindex: siteleveled.com/recenzia/ is the short address on the QR code and in emails.
 * The static file forwards to Google's review form at once (meta refresh from `redirect` in seo/pages.ts);
 * this text is only seen for a moment, or when a browser doesn't follow the refresh.
 */
export function ReviewPage() {
  return (
    <>
      <PageHero
        title="Recenzia na Google"
        segments={[{ text: "Ďakujeme," }, { text: "že nás hodnotíte.", className: "text-quiet" }]}
        sub="Presmerúvame vás na formulár recenzie na Google. Ak sa nič nedeje, kliknite na tlačidlo."
      />
      <section className="pb-32 pt-4 text-center">
        <a
          href={WRITE_REVIEW_URL}
          className="inline-flex items-center gap-2.5 rounded-full bg-ink px-6 py-3.5 text-[1rem] font-extrabold text-white transition-colors hover:bg-[#26104D]"
        >
          Napísať recenziu na Google <ArrowUpRight aria-hidden size={18} />
        </a>
      </section>
    </>
  );
}
