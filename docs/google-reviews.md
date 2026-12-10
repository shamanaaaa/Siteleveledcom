# Google reviews on the site

What it does:

- **Home page, section Referencie** (both languages): below the Facebook cards, a block with the rating, the review count and up to 5 reviews from the SiteLeveled Google Business Profile, live from Places API (New). It appears only once the profile has reviews and the API is set up.
- **Request to write a review**, always shown: a button to Google's review form and, on larger screens, a QR code (`public/recenzia-qr.svg`) for scanning with a phone.
- **https://siteleveled.com/recenzia/**: a short address for emails, invoices and print. It forwards at once to Google's review form (meta refresh, noindex). The QR code holds this address, so printed codes keep working even if the Google link changes.

Code: `server/googleReviews.js` (`GET /api/google-reviews?lang=sk|en`), `src/app/components/sections/GoogleReviews.tsx`, `src/app/lib/googleReviews.ts`, the place ID in `server/googleProfile.json`.

## Setup (once)

1. **Place ID.** Find "SiteLeveled" in Google's Place ID Finder (https://developers.google.com/maps/documentation/places/web-service/place-id) and copy the ID (`ChIJ…`). Put it in `server/googleProfile.json` as `placeId`, commit and push. From then on, the button and /recenzia/ go straight to the review form. Until then they lead to the profile (`profileUrl`), where Google shows its own "Write a review" button.
2. **API key.** In Google Cloud Console: a project with a billing account, enable **Places API (New)**, create an API key. Restrict it to **Places API (New)** and to the VPS's IP address.
3. **Cost cap.** In Quotas for Places API (New), lower the Place Details request limit so a month stays under Google's free 1,000 calls (about 30 a day, if a daily limit is offered). Above the cap the reviews block hides until the limit resets; the request to write a review stays. Also set a budget alert in Billing.
4. **On the VPS:** add `GOOGLE_PLACES_API_KEY=…` to `server/.env` and restart the Node service. Check: `curl -s https://siteleveled.com/api/google-reviews | head -c 300`.

## Google's rules this follows

From the Places API policies (read 2026-12-10):

- **Reviews may not be stored** (only the place ID may be). So the server asks Google on every request, with no cache, and the page asks only when the section scrolls near. Each request is billed as "Place Details Enterprise + Atmosphere": 1,000 free a month, then $25 per 1,000.
- At most 5 reviews, in Google's order (relevance); the block says so.
- Each review shows the author's photo, name and profile link, plus a link to the review on Google Maps; "Google Maps" is credited.
- The photos come through our server (`/api/google-reviews/photo`, Google's image host only, nothing stored). The privacy page promises that no third party learns about a visitor before they start a form, and the CSP stays `img-src 'self'`.
- Google content sits in its own container, apart from the Facebook reviews.
- No `AggregateRating` in the schema: Google ignores ratings a business shows about itself.
