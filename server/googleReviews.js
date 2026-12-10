/*
 * GET /api/google-reviews?lang=sk|en: rating, review count and the (at most five, by relevance)
 * reviews of the SiteLeveled Google Business Profile, live from Places API (New).
 * Place ID in googleProfile.json (shared with the frontend), API key in GOOGLE_PLACES_API_KEY.
 * Google's terms forbid storing reviews, so every call asks Google again (billed as
 * "Place Details Enterprise + Atmosphere"; the page only asks when the section scrolls near).
 * Cap the cost with a quota in Google Cloud (docs/google-reviews.md).
 * Reviewers' photos come through photo() below: the privacy page promises that no third party
 * hears of a visitor before they start a form, so browsers never ask Google directly.
 */
const express = require("express");
const profile = require("./googleProfile.json");

const FIELDS = "rating,userRatingCount,reviews,googleMapsUri";
const PHOTO_HOST = /^lh\d\.googleusercontent\.com$/;
const photoPath = uri => {
  try {
    const url = new URL(uri);
    return url.protocol === "https:" && PHOTO_HOST.test(url.hostname) ? `/api/google-reviews/photo?u=${encodeURIComponent(url.href)}` : null;
  } catch { return null; }
};

async function reviews(req, res) {
  res.setHeader("Cache-Control", "no-store");
  const key = process.env.GOOGLE_PLACES_API_KEY;
  if (!key || !profile.placeId) return res.status(503).json({ code: "REVIEWS_OFF" });
  const lang = req.query.lang === "en" ? "en" : "sk";
  try {
    const response = await fetch(
      `https://places.googleapis.com/v1/places/${encodeURIComponent(profile.placeId)}?languageCode=${lang}`,
      { headers: { "X-Goog-Api-Key": key, "X-Goog-FieldMask": FIELDS }, signal: AbortSignal.timeout(8000) }
    );
    if (!response.ok) throw new Error(`Places API ${response.status}: ${(await response.text()).slice(0, 300)}`);
    const place = await response.json();
    res.json({
      rating: place.rating ?? null,
      count: place.userRatingCount ?? 0,
      url: place.googleMapsUri ?? null,
      reviews: (place.reviews ?? [])
        .filter(review => review.text?.text)
        .map(review => ({
          author: review.authorAttribution?.displayName ?? "",
          authorUrl: review.authorAttribution?.uri ?? null,
          photo: review.authorAttribution?.photoUri ? photoPath(review.authorAttribution.photoUri) : null,
          rating: review.rating ?? null,
          text: review.text.text,
          translated: !!review.originalText && review.originalText.languageCode !== review.text.languageCode,
          when: review.relativePublishTimeDescription ?? "",
          url: review.googleMapsUri ?? null,
        })),
    });
  } catch (error) {
    console.error("Google reviews:", error.message);
    res.status(502).json({ code: "REVIEWS_FAILED" });
  }
}

/** Relays one reviewer photo from Google's image host, nothing else, at most 512 kB, stored nowhere */
async function photo(req, res) {
  const target = typeof req.query.u === "string" && photoPath(req.query.u) ? new URL(req.query.u) : null;
  if (!target) return res.status(400).end();
  try {
    const response = await fetch(target, { redirect: "error", signal: AbortSignal.timeout(8000) });
    const type = response.headers.get("content-type") || "";
    const body = Buffer.from(await response.arrayBuffer());
    // Raster types only: an SVG served from our origin could run script
    if (!response.ok || !/^image\/(jpeg|png|webp|gif)\b/.test(type) || body.length > 512 * 1024) return res.status(502).end();
    res.setHeader("Content-Type", type);
    res.setHeader("Cache-Control", response.headers.get("cache-control") || "no-store");
    res.send(body);
  } catch {
    res.status(502).end();
  }
}

module.exports = express.Router().get("/", reviews).get("/photo", photo);
