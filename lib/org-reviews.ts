/* Reviews of StudentOS by colleges and companies (POST /api/org-reviews).
   Only approved reviews are public, and only with the name and logo the reviewer allowed. */

import { auth } from "./firebase";

export interface OrgReview {
  id: string;
  kind: "college" | "company";
  /** the college or company, from our records */
  org: string;
  website: string;
  /** small logo data URL, if the organisation set one */
  logo: string;
  name: string;
  role: string;
  rating: number;
  text: string;
  showName: boolean;
  showLogo: boolean;
  approved: boolean;
  at: number;
}

/** The section stays hidden until this many reviews are approved: one review alone looks thin. */
export const ORG_REVIEWS_MIN = 2;

const ERR: Record<string, string> = {
  "signed-out": "Please sign in again.",
  "not-configured": "Reviews aren’t switched on yet. Try again later.",
  "not-allowed": "Only a college admin, a placement coordinator or a company recruiter can review here.",
  "too-short": "Write a little more (at least 20 characters).",
  "need-name": "Add your name and role. You choose below whether they are shown.",
};

export async function orgReviews<T>(body: Record<string, unknown>, signed = true): Promise<T> {
  const token = signed ? await auth.currentUser?.getIdToken().catch(() => null) : null;
  if (signed && !token) throw new Error(ERR["signed-out"]);
  const res = await fetch("/api/org-reviews", { method: "POST", headers: { "Content-Type": "application/json", ...(token ? { Authorization: `Bearer ${token}` } : {}) }, body: JSON.stringify(body) });
  const j = (await res.json().catch(() => ({}))) as T & { error?: string };
  if (!res.ok) throw new Error(ERR[j.error ?? ""] ?? "Something went wrong. Try again.");
  return j;
}
