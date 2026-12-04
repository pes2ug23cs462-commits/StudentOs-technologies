/* POST /api/org-reviews — reviews of StudentOS by colleges and companies.

   Anyone:                list                          → {reviews: approved ones, only what each reviewer allowed us to show}
   College admin / placement coordinator, or a company recruiter (signed in):
                          mine {cid?}                   → {review | null, org}
                          save {cid?, rating, text, name, role, showName, showLogo} → {ok}
                            The organisation (name, website, logo) comes from our own records, never
                            from the request, so nobody can post as another college or company.
                            A new or edited review waits for the team's check.
   StudentOS team only:   pending                       → {reviews}
                          review {id, approve}          → approve, or hide it again

   Data: orgReviews/{kind}-{orgId}, one per organisation, read and written only here
   (the Firestore rules keep it closed to the browser). */

import { NextResponse } from "next/server";
import { verifyIdUser } from "@/lib/server/auth";
import { adminConfigured, adminDelete, adminGet, adminList, adminMerge, adminSet } from "@/lib/server/firestore-admin";
import type { OrgReview } from "@/lib/org-reviews";

const str = (v: unknown, max = 200) => String(v ?? "").replace(/\s+/g, " ").trim().slice(0, max);
const para = (v: unknown, max = 600) => String(v ?? "").replace(/\r/g, "").replace(/\n{3,}/g, "\n\n").trim().slice(0, max);
const bad = (error: string, status = 400) => NextResponse.json({ error }, { status });
const teamEmails = () => (process.env.STUDENTOS_TEAM_EMAILS ?? "").toLowerCase().split(/[,;\s"']+/).filter(Boolean);

const toReview = (id: string, d: Record<string, unknown>): OrgReview => ({
  id,
  kind: d.kind === "company" ? "company" : "college",
  org: str(d.org, 120),
  website: str(d.website, 120),
  logo: str(d.logo, 120000),
  name: str(d.name, 60),
  role: str(d.role, 80),
  rating: Math.min(5, Math.max(1, Number(d.rating) || 5)),
  text: para(d.text),
  showName: d.showName === true,
  showLogo: d.showLogo === true,
  approved: d.approved === true,
  at: Number(d.at) || 0,
});

/** What the public may see: the organisation always (that's the point of the review),
    the person's name only if allowed, the logo only if allowed. */
const publicView = (r: OrgReview): OrgReview => ({ ...r, name: r.showName ? r.name : "", logo: r.showLogo ? r.logo : "", website: r.showLogo ? r.website : "" });

/** The organisation this person may review for, from our records. */
async function orgOf(uid: string, cid: string): Promise<{ id: string; kind: "college" | "company"; org: string; website: string; logo: string } | null> {
  if (cid) {
    const staff = await adminGet(`colleges/${cid}/staff/${uid}`);
    if (!staff || !["admin", "placement"].includes(String(staff.role))) return null;
    const c = await adminGet(`colleges/${cid}`);
    if (!c) return null;
    return { id: `college-${cid}`, kind: "college", org: str(c.name, 120), website: str(c.website, 120), logo: str(c.logo, 120000) };
  }
  const staff = await adminGet(`companyStaff/${uid}`);
  const coid = staff ? str(staff.coid, 80) : "";
  const co = coid ? await adminGet(`companies/${coid}`) : null;
  if (!co) return null;
  return { id: `company-${coid}`, kind: "company", org: str(co.name, 120), website: str(co.website, 120), logo: str(co.logo, 120000) };
}

export async function POST(req: Request) {
  if (!adminConfigured()) return bad("not-configured", 503);
  const b = (await req.json().catch(() => ({}))) as Record<string, unknown>;

  try {
    if (b.action === "list") {
      const all = (await adminList("orgReviews", 500)).map((d) => toReview(d.id, d.data));
      return NextResponse.json({ reviews: all.filter((r) => r.approved).sort((a, z) => z.at - a.at).map(publicView) });
    }

    const me = await verifyIdUser(req.headers.get("authorization")?.replace(/^Bearer\s+/i, "") ?? null);
    if (!me) return bad("signed-out", 401);
    const team = !!(me.verified && me.email && teamEmails().includes(me.email.toLowerCase()));
    const cid = /^[\w-]{1,80}$/.test(String(b.cid ?? "")) ? String(b.cid) : "";

    if (b.action === "mine") {
      const org = await orgOf(me.uid, cid);
      if (!org) return NextResponse.json({ review: null, org: null, team });
      const d = await adminGet(`orgReviews/${org.id}`);
      return NextResponse.json({ review: d ? toReview(org.id, d) : null, org: { kind: org.kind, org: org.org, website: org.website, hasLogo: !!org.logo }, team });
    }

    if (b.action === "save") {
      const org = await orgOf(me.uid, cid);
      if (!org) return bad("not-allowed", 403);
      const text = para(b.text);
      if (text.length < 20) return bad("too-short");
      const name = str(b.name, 60);
      const role = str(b.role, 80);
      if (!name || !role) return bad("need-name");
      await adminSet(`orgReviews/${org.id}`, {
        kind: org.kind,
        org: org.org,
        website: org.website,
        logo: org.logo,
        name,
        role,
        rating: Math.min(5, Math.max(1, Math.round(Number(b.rating) || 5))),
        text,
        showName: b.showName === true,
        showLogo: b.showLogo === true,
        approved: false,
        at: Date.now(),
        by: me.uid,
      });
      return NextResponse.json({ ok: true });
    }

    if (b.action === "remove") {
      const org = await orgOf(me.uid, cid);
      if (!org) return bad("not-allowed", 403);
      await adminDelete(`orgReviews/${org.id}`);
      return NextResponse.json({ ok: true });
    }

    if (!team) return bad("not-allowed", 403);
    if (b.action === "pending") {
      const all = (await adminList("orgReviews", 500)).map((d) => toReview(d.id, d.data));
      return NextResponse.json({ reviews: all.sort((a, z) => Number(a.approved) - Number(z.approved) || z.at - a.at) });
    }
    if (b.action === "review") {
      const id = /^(college|company)-[\w-]{1,80}$/.test(String(b.id ?? "")) ? String(b.id) : "";
      if (!id) return bad("bad-id");
      await adminMerge(`orgReviews/${id}`, { approved: b.approve === true });
      return NextResponse.json({ ok: true });
    }
    return bad("bad-action");
  } catch {
    return bad("server", 500);
  }
}
