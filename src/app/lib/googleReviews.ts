/*
 * Reviews on the SiteLeveled Google Business Profile. The place ID lives in server/googleProfile.json,
 * which the server reads too (/api/google-reviews in server/googleReviews.js). Setup: docs/google-reviews.md.
 * The QR code (public/recenzia-qr.svg) holds https://siteleveled.com/recenzia/, which forwards here,
 * so printed codes keep working whatever this address becomes.
 */
import profile from "../../../server/googleProfile.json";

/** Google's "write a review" form. Until the place ID is set: the profile, whose panel has the button */
export const WRITE_REVIEW_URL = profile.placeId
  ? `https://search.google.com/local/writereview?placeid=${encodeURIComponent(profile.placeId)}`
  : profile.profileUrl;

export interface GoogleReview {
  author: string;
  authorUrl: string | null;
  photo: string | null;
  rating: number | null;
  text: string;
  /** Google translated it into the page's language */
  translated: boolean;
  /** "pred týždňom", worded by Google in the page's language */
  when: string;
  url: string | null;
}

export interface GoogleReviews {
  rating: number | null;
  count: number;
  url: string | null;
  reviews: GoogleReview[];
}
