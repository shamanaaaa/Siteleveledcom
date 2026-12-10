import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, Star } from "lucide-react";
import { useI18n } from "../../i18n/LocaleContext";
import { WRITE_REVIEW_URL, type GoogleReviews as Reviews } from "../../lib/googleReviews";

function Stars({ value, label }: { value: number; label: string }) {
  return (
    <span role="img" aria-label={label} className="inline-flex gap-0.5 text-[#F5B400]">
      {[0, 1, 2, 3, 4].map((i) => (
        <Star key={i} aria-hidden size={15} fill={i < Math.round(value) ? "currentColor" : "none"} strokeWidth={1.8} />
      ))}
    </span>
  );
}

const reviewCount = (n: number, en: boolean) =>
  en ? `${n} ${n === 1 ? "review" : "reviews"}` : `${n} ${n === 1 ? "recenzia" : n < 5 ? "recenzie" : "recenzií"}`;

/**
 * Live reviews from the Google Business Profile (/api/google-reviews), asked for only when the section
 * nears the screen, since Google bills every call. Google's rules shape it: its own container apart from
 * the Facebook cards, author photo + name + profile link, a link to each review, the order stated and
 * "Google Maps" credited. Nothing shows until the profile has reviews; the request to write one always does.
 */
export function GoogleReviews() {
  const { t: tr, locale } = useI18n();
  const en = locale === "en";
  const [open, close] = en ? ["“", "”"] : ["„", "“"];
  const ref = useRef<HTMLDivElement>(null);
  const [data, setData] = useState<Reviews | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let cancelled = false;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        fetch(`/api/google-reviews?lang=${locale}`)
          .then((res) => (res.ok ? res.json() : null))
          .then((body: Reviews | null) => { if (!cancelled && body?.reviews.length) setData(body); })
          .catch(() => { /* No reviews block, the request below still works */ });
      },
      { rootMargin: "800px 0px" },
    );
    observer.observe(el);
    return () => { cancelled = true; observer.disconnect(); };
  }, [locale]);

  const rating = (value: number) => value.toLocaleString(en ? "en" : "sk", { minimumFractionDigits: 1, maximumFractionDigits: 1 });

  return (
    <div ref={ref} className="mt-10 flex flex-col gap-5">
      {data && (
        <div className="rounded-card bg-panel p-6 sm:p-8">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-x-8 gap-y-3">
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <span className="font-heading text-[1.25rem] font-extrabold text-ink">{tr("Recenzie na Google")}</span>
              {data.rating !== null && (
                <>
                  <span className="text-[1.25rem] font-extrabold text-ink">{rating(data.rating)}</span>
                  <Stars value={data.rating} label={en ? `Rated ${rating(data.rating)} out of 5` : `Hodnotenie ${rating(data.rating)} z 5`} />
                </>
              )}
              {data.url ? (
                <a href={data.url} target="_blank" rel="noopener noreferrer" className="text-[0.95rem] text-blue-ink underline underline-offset-2">
                  {reviewCount(data.count, en)}
                </a>
              ) : (
                <span className="text-[0.95rem] text-body">{reviewCount(data.count, en)}</span>
              )}
            </div>
            <p className="text-[0.85rem] text-body">{tr("Zoradené podľa relevancie, ako ich zoraďuje Google Maps.")}</p>
          </div>

          <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
            {data.reviews.map((review, i) => (
              <figure key={`${review.author}-${i}`} className="flex h-full flex-col rounded-card border border-line bg-white p-7">
                <figcaption className="flex items-center gap-3">
                  <span aria-hidden className="relative flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-full bg-blue-soft text-[0.85rem] font-extrabold text-blue-ink">
                    {review.author.split(/\s+/).map((n) => n[0]).join("").slice(0, 2)}
                    {review.photo && (
                      <img
                        src={review.photo}
                        alt=""
                        width={44}
                        height={44}
                        loading="lazy"
                        className="absolute inset-0 h-full w-full object-cover"
                        onError={(e) => { e.currentTarget.hidden = true; }}
                      />
                    )}
                  </span>
                  <span className="min-w-0">
                    {review.authorUrl ? (
                      <a href={review.authorUrl} target="_blank" rel="noopener noreferrer" className="block truncate text-[1rem] font-extrabold text-ink hover:underline">
                        {review.author}
                      </a>
                    ) : (
                      <span className="block truncate text-[1rem] font-extrabold text-ink">{review.author}</span>
                    )}
                    <span className="flex flex-wrap items-center gap-x-2 text-[0.85rem] text-body">
                      {review.rating !== null && <Stars value={review.rating} label={en ? `Rated ${review.rating} out of 5` : `Hodnotenie ${review.rating} z 5`} />}
                      {review.when}
                    </span>
                  </span>
                </figcaption>
                <blockquote className="mt-5 flex-1 text-[1.05rem] leading-[1.6] text-body">
                  <p>{open}{review.text}{close}</p>
                </blockquote>
                <p className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-line-soft pt-4 text-[0.85rem]">
                  {review.url ? (
                    <a href={review.url} target="_blank" rel="noopener noreferrer" className="text-blue-ink underline underline-offset-2">
                      {tr("Zobraziť na Google Maps")}
                    </a>
                  ) : <span />}
                  {review.translated && <span className="text-body">{tr("Preložené Googlom")}</span>}
                </p>
              </figure>
            ))}
          </div>
          <p className="mt-5 text-right font-mono text-[0.72rem] font-bold uppercase tracking-[0.08em] text-body">{tr("Zdroj: Google Maps")}</p>
        </div>
      )}

      <div className="flex flex-col gap-6 rounded-card border border-line bg-white p-7 sm:p-8 md:flex-row md:items-center">
        <div className="flex-1">
          <p className="font-heading text-[1.35rem] font-extrabold text-ink">{tr("Robili sme vám web?")}</p>
          <p className="mt-2 max-w-[56ch] text-[1.05rem] leading-[1.6] text-body">
            {tr("Napíšte nám pár viet na Google. Ďalším firmám to pomôže pri výbere a nás to poteší.")}
          </p>
          <a
            href={WRITE_REVIEW_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-5 inline-flex items-center gap-2.5 rounded-full bg-ink px-6 py-3.5 text-[1rem] font-extrabold text-white transition-colors hover:bg-[#26104D]"
          >
            {tr("Napísať recenziu na Google")} <ArrowUpRight aria-hidden size={18} />
          </a>
        </div>
        {/* Scanned from a computer screen with the phone, where people are signed in to Google */}
        <figure className="hidden shrink-0 flex-col items-center gap-2 md:flex">
          <img src="/recenzia-qr.svg" width={136} height={136} alt={tr("QR kód na napísanie recenzie na Google")} className="rounded-xl border border-line p-1.5" />
          <figcaption className="text-[0.85rem] text-body">{tr("Naskenujte mobilom")}</figcaption>
        </figure>
      </div>
    </div>
  );
}
