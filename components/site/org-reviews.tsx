"use client";

/* Reviews from colleges and companies.
   · OrgReviewsStrip: on the landing, institutions and company pages. Hidden until at least
     ORG_REVIEWS_MIN reviews are approved, so there is never an empty or one-card section.
     The logo and the person's name show only when the reviewer allowed it.
   · OrgReviewForm: in the college console and the company portal.
   · TeamOrgReviews: the StudentOS team approves or hides them (partner console). */

import { useEffect, useState } from "react";
import { CollegeLogo } from "@/components/college/college-logo";
import { CompanyLogo } from "@/components/company/company-logo";
import { Eyebrow, delay as d } from "@/components/site/motion";
import { Button } from "@/components/ui/button";
import { StarIcon } from "@/components/ui/icons";
import { ORG_REVIEWS_MIN, orgReviews, type OrgReview } from "@/lib/org-reviews";
import { cn } from "@/lib/utils";

function Stars({ value, onChange, size = 14 }: { value: number; onChange?: (n: number) => void; size?: number }) {
  return (
    <span className="inline-flex gap-1" role={onChange ? "radiogroup" : undefined} aria-label={onChange ? "Rating" : `${value} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((n) =>
        onChange ? (
          <button key={n} type="button" role="radio" aria-checked={value === n} aria-label={`${n} star${n > 1 ? "s" : ""}`} onClick={() => onChange(n)} className="transition hover:scale-125">
            <StarIcon size={size} className={n <= value ? "fill-amber-300 text-amber-300" : "text-white/25"} />
          </button>
        ) : (
          <StarIcon key={n} size={size} className={n <= value ? "fill-amber-300 text-amber-300" : "text-white/20"} />
        ),
      )}
    </span>
  );
}

function OrgMark({ r, size = 44 }: { r: Pick<OrgReview, "org" | "logo" | "website" | "kind" | "showLogo">; size?: number }) {
  if (r.showLogo && r.logo) return <CollegeLogo name={r.org} logo={r.logo} size={size} className="rounded-xl" />;
  if (r.showLogo && r.website) return <CompanyLogo name={r.org} website={r.website} className="flex shrink-0 items-center justify-center rounded-xl" letterClassName="bg-white/10 text-white font-bold" />;
  return <CollegeLogo name={r.org} size={size} className="rounded-xl" />;
}

export function OrgReviewCard({ r, className }: { r: OrgReview; className?: string }) {
  return (
    <figure className={cn("flex flex-col rounded-3xl border border-white/10 bg-white/[0.03] p-6", className)}>
      <div className="flex items-center gap-3">
        <span className="flex h-11 w-11 items-center justify-center [&>*]:h-11 [&>*]:w-11">
          <OrgMark r={r} />
        </span>
        <div className="min-w-0">
          <p className="truncate text-[15px] font-semibold text-white">{r.org}</p>
          <p className="text-[12px] text-white/45">{r.kind === "college" ? "Partner college" : "Hiring partner"}</p>
        </div>
      </div>
      <div className="mt-4">
        <Stars value={r.rating} />
      </div>
      <blockquote className="mt-3 flex-1 text-[14.5px] leading-relaxed text-white/80">“{r.text}”</blockquote>
      <figcaption className="mt-4 text-[12.5px] text-white/50">{r.name ? `${r.name}, ${r.role}` : r.role}</figcaption>
    </figure>
  );
}

/** Public reviews. `kind` limits them to colleges or companies; hidden below the minimum. */
export function OrgReviewsStrip({ kind, title }: { kind?: "college" | "company"; title?: string }) {
  const [list, setList] = useState<OrgReview[] | null>(null);
  useEffect(() => {
    orgReviews<{ reviews: OrgReview[] }>({ action: "list" }, false)
      .then((j) => setList(j.reviews.filter((r) => !kind || r.kind === kind)))
      .catch(() => setList([]));
  }, [kind]);
  if (!list || list.length < ORG_REVIEWS_MIN) return null;
  return (
    <section className="relative border-y border-white/[0.06] bg-white/[0.015] py-20">
      <div className="mx-auto max-w-[1200px] px-5">
        <Eyebrow>Reviews</Eyebrow>
        <h2 className="mt-3 text-[32px] leading-tight font-semibold tracking-tight sm:text-[40px]">{title ?? (kind === "company" ? "What hiring partners say" : kind === "college" ? "What colleges say" : "What colleges and companies say")}</h2>
        <div className="mt-10 grid gap-4 md:grid-cols-3">
          {list.slice(0, 6).map((r, i) => (
            <div key={r.id} className="reveal" style={d(0.08 * i)}>
              <OrgReviewCard r={r} className="h-full" />
            </div>
          ))}
        </div>
        <p className="mt-4 text-[11.5px] text-white/35">Reviews come from the college or company’s own StudentOS account and are checked by our team before they appear.</p>
      </div>
    </section>
  );
}

/** For a college admin / placement coordinator (pass cid) or a company recruiter. */
export function OrgReviewForm({ cid, className }: { cid?: string; className?: string }) {
  const [st, setSt] = useState<{ loading: boolean; org: { kind: string; org: string; website: string; hasLogo: boolean } | null; review: OrgReview | null }>({ loading: true, org: null, review: null });
  const [f, setF] = useState({ rating: 5, text: "", name: "", role: "", showName: true, showLogo: true, busy: false, msg: "", error: "", editing: false });

  useEffect(() => {
    orgReviews<{ review: OrgReview | null; org: { kind: string; org: string; website: string; hasLogo: boolean } | null }>({ action: "mine", cid })
      .then((j) => {
        setSt({ loading: false, org: j.org, review: j.review });
        if (j.review) setF((x) => ({ ...x, rating: j.review!.rating, text: j.review!.text, name: j.review!.name, role: j.review!.role, showName: j.review!.showName, showLogo: j.review!.showLogo }));
      })
      .catch((e) => {
        setSt({ loading: false, org: null, review: null });
        setF((x) => ({ ...x, error: e instanceof Error ? e.message : "" }));
      });
  }, [cid]);

  if (st.loading) return null;
  if (!st.org) return f.error ? <p className={cn("text-[12.5px] text-white/50", className)}>{f.error}</p> : null;

  const save = async () => {
    setF((x) => ({ ...x, busy: true, error: "", msg: "" }));
    try {
      await orgReviews({ action: "save", cid, rating: f.rating, text: f.text, name: f.name, role: f.role, showName: f.showName, showLogo: f.showLogo });
      setSt((s) => ({ ...s, review: { ...(s.review as OrgReview), rating: f.rating, text: f.text, approved: false } }));
      setF((x) => ({ ...x, busy: false, editing: false, msg: "Thank you! Our team will check it before it appears on StudentOS." }));
    } catch (e) {
      setF((x) => ({ ...x, busy: false, error: e instanceof Error ? e.message : "Something went wrong." }));
    }
  };

  const open = !st.review || f.editing;
  return (
    <div className={cn("rounded-2xl border border-white/10 bg-white/[0.02] p-5", className)}>
      <p className="text-[14.5px] font-semibold text-white">Review StudentOS</p>
      <p className="mt-1 text-[12.5px] text-white/55">How has StudentOS worked for {st.org.org}? With your permission, your review appears on our website with your {st.org.kind === "college" ? "college’s" : "company’s"} name.</p>
      {!open && st.review ? (
        <div className="mt-3 space-y-2">
          <Stars value={st.review.rating} />
          <p className="text-[13px] text-white/75">“{st.review.text}”</p>
          <p className="text-[12px] text-white/45">{st.review.approved ? "Live on StudentOS." : "Waiting for our team’s check."}</p>
          <Button size="sm" variant="ghost" onClick={() => setF((x) => ({ ...x, editing: true, msg: "" }))}>Edit review</Button>
        </div>
      ) : (
        <div className="mt-4 space-y-3">
          <Stars value={f.rating} onChange={(rating) => setF((x) => ({ ...x, rating }))} size={20} />
          <textarea value={f.text} onChange={(e) => setF((x) => ({ ...x, text: e.target.value.slice(0, 600) }))} rows={4} aria-label="Your review" placeholder="What changed for your placement cell or hiring? What should we improve?" className="w-full rounded-lg border border-white/10 bg-white/[0.04] px-3 py-2 text-[13.5px] text-white outline-none focus:border-accent" />
          <div className="grid gap-2 sm:grid-cols-2">
            <input value={f.name} onChange={(e) => setF((x) => ({ ...x, name: e.target.value.slice(0, 60) }))} aria-label="Your name" placeholder="Your name" className="h-10 rounded-lg border border-white/10 bg-white/[0.04] px-3 text-[13px] text-white outline-none focus:border-accent" />
            <input value={f.role} onChange={(e) => setF((x) => ({ ...x, role: e.target.value.slice(0, 80) }))} aria-label="Your role" placeholder={st.org.kind === "college" ? "e.g. Placement Officer" : "e.g. HR Manager"} className="h-10 rounded-lg border border-white/10 bg-white/[0.04] px-3 text-[13px] text-white outline-none focus:border-accent" />
          </div>
          <label className="flex items-center gap-2 text-[12.5px] text-white/70">
            <input type="checkbox" checked={f.showName} onChange={(e) => setF((x) => ({ ...x, showName: e.target.checked }))} /> Show my name with the review (otherwise only my role)
          </label>
          <label className="flex items-center gap-2 text-[12.5px] text-white/70">
            <input type="checkbox" checked={f.showLogo} onChange={(e) => setF((x) => ({ ...x, showLogo: e.target.checked }))} /> StudentOS may show our {st.org.kind === "college" ? "college" : "company"} logo with this review
          </label>
          {f.error && <p className="text-[12px] text-rose-400">{f.error}</p>}
          <div className="flex justify-end gap-2">
            {st.review && <Button size="sm" variant="ghost" onClick={() => setF((x) => ({ ...x, editing: false, error: "" }))}>Cancel</Button>}
            <Button size="sm" variant="primary" disabled={f.busy || f.text.trim().length < 20} onClick={save}>{f.busy ? "Sending…" : "Send review"}</Button>
          </div>
        </div>
      )}
      {f.msg && <p className="mt-3 text-[12.5px] text-emerald-300">{f.msg}</p>}
    </div>
  );
}

/** StudentOS team: every college and company review, newest unchecked first. */
export function TeamOrgReviews() {
  const [list, setList] = useState<OrgReview[] | null>(null);
  const [err, setErr] = useState("");
  const load = () => orgReviews<{ reviews: OrgReview[] }>({ action: "pending" }).then((j) => setList(j.reviews)).catch((e) => setErr(e instanceof Error ? e.message : ""));
  useEffect(() => {
    load();
  }, []);
  const decide = async (id: string, approve: boolean) => {
    await orgReviews({ action: "review", id, approve }).catch((e) => setErr(e instanceof Error ? e.message : ""));
    load();
  };
  if (err) return <p className="text-[12.5px] text-white/50">{err}</p>;
  if (!list) return <p className="text-[12.5px] text-white/45">Loading…</p>;
  if (!list.length) return <p className="text-[12.5px] text-white/50">No reviews from colleges or companies yet.</p>;
  const live = list.filter((r) => r.approved).length;
  return (
    <div className="space-y-3">
      <p className="text-[12px] text-white/50">{live} live · the website shows them once {ORG_REVIEWS_MIN} or more are live.</p>
      {list.map((r) => (
        <div key={r.id} className="flex flex-wrap items-start gap-4 rounded-xl border border-white/10 p-4">
          <OrgReviewCard r={r} className="min-w-0 flex-1 border-0 bg-transparent p-0" />
          <div className="flex flex-col items-end gap-2">
            <span className={cn("rounded-full px-2 py-0.5 text-[11px]", r.approved ? "bg-emerald-400/10 text-emerald-300" : "bg-amber-400/10 text-amber-300")}>{r.approved ? "Live" : "Waiting"}</span>
            <span className="text-[11px] text-white/40">Name {r.showName ? "shown" : "hidden"} · logo {r.showLogo ? "allowed" : "not allowed"}</span>
            {r.approved ? <Button size="sm" variant="ghost" onClick={() => decide(r.id, false)}>Hide</Button> : <Button size="sm" variant="primary" onClick={() => decide(r.id, true)}>Approve</Button>}
          </div>
        </div>
      ))}
    </div>
  );
}
