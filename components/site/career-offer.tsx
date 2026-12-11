"use client";

/* /careers/offer/[token]: an applicant's internship offer letter, made from the details
   the team sent from the careers page. No login: the link token is the key. The letter
   is an A4 page they can download as a PDF (the browser's print), and they accept it
   here by typing their full name. */

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { LogoMark, Wordmark } from "@/components/ui/primitives";
import { CheckIcon } from "@/components/ui/icons";
import { OFFER_MODE_TEXT, OFFER_REPLY_TO, careersApi, careersErrorText, fmtDay, offerWeeks, rupees, type CareerOffer } from "@/lib/careers";
import { cn } from "@/lib/utils";

type Data = { name: string; college: string; offer: CareerOffer };

const COMPANY = {
  name: "StudentOS Technologies",
  udyam: "UDYAM-KR-07-0076334",
  address: ["House No. 24, Ahmed Plaza, Block 21,", "Gurupadeshwar Nagar, Vijayapura,", "Karnataka 586109"],
  phone: "+91 96070 04723",
  signer: "Rahul Rathod",
  title: "Founder & Proprietor, StudentOS Technologies",
};

const today = () => new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });
const dateTime = (ms: number) => new Date(ms).toLocaleString("en-IN", { day: "numeric", month: "long", year: "numeric", hour: "numeric", minute: "2-digit", timeZone: "Asia/Kolkata" });

/** The A4 letter (210 × 297 mm). Screen and print draw the same page. */
function Letter({ d }: { d: Data }) {
  const o = d.offer;
  const issued = new Date(o.issuedAt).toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });
  return (
    <div className="offer-sheet">
      <svg className="band top" viewBox="0 0 210 30" preserveAspectRatio="none" aria-hidden>
        <defs>
          <linearGradient id="gb" x1="0" x2="1"><stop offset="0" stopColor="#0A5BF0" /><stop offset="1" stopColor="#16C2F2" /></linearGradient>
          <linearGradient id="gp" x1="0" x2="1"><stop offset="0" stopColor="#6A33EE" /><stop offset="1" stopColor="#A24DF3" /></linearGradient>
        </defs>
        <polygon points="0,0 34,0 26,5 0,5" fill="#0B1A5C" />
        <polygon points="0,7 22,7 16,11 0,11" fill="url(#gb)" />
        <polygon points="118,0 210,0 210,5 124,5" fill="#0B1A5C" />
        <polygon points="146,7 210,7 210,13 154,13" fill="url(#gp)" />
        <polygon points="134,7 144,7 152,13 142,13" fill="url(#gb)" />
      </svg>
      <div className="logo">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/studentos-mark.png" alt="" />
        <div><div className="n">StudentOS</div><div className="t">TECHNOLOGIES · PLACEMENT &amp; PREPARATION</div></div>
      </div>
      <div className="udyam">Udyam Registration No. {COMPANY.udyam}</div>

      <div className="body">
        <div className="mb">{fmtDay(issued)}<br />Ref. No. {o.ref}</div>
        <div className="mb">{d.name}<br />{d.college}</div>
        <div className="subject">Offer of Internship – {o.role}</div>
        <p>Dear {d.name.split(" ")[0]},</p>
        <p>On behalf of StudentOS Technologies, I am pleased to offer you an internship as a <b>{o.role}</b> in our {o.team} team. StudentOS is a placement and preparation platform for colleges and students, and you will work on real features used by students and placement cells.</p>
        <p>
          The internship begins on <b>{fmtDay(o.start)}</b> and ends on <b>{fmtDay(o.end)}</b> ({offerWeeks(o)} weeks). It is {OFFER_MODE_TEXT[o.mode]} of {o.hoursPerWeek} hours per week, planned around your classes.{" "}
          {o.stipend ? <>You will receive a stipend of <b>{rupees(o.stipend)} per month</b>, paid by bank transfer.</> : <>This is an unpaid internship.</>} You will report to {COMPANY.signer}, Founder &amp; Proprietor, and share a short written update every week.
        </p>
        <p>This is an internship for learning and project work, not an offer of employment. You will keep StudentOS’s code, designs, student data and business information confidential during and after the internship, and work you create for StudentOS belongs to StudentOS Technologies; you may describe your role and show public work in your portfolio. Either side may end the internship with 7 days’ written notice. If your college needs forms or an evaluation, we will complete them, and on completion you will receive an Internship Completion Certificate, verifiable by QR code.</p>
        <p>Please accept this offer on its page on student-os.in by <b>{fmtDay(o.replyBy)}</b>. We look forward to having you on the team.</p>

        <div className="sign">
          Warm regards,
          <div className="who">
            <div className="nm">{COMPANY.signer}</div>
            <div>{COMPANY.title}</div>
            <div className="issued">Issued electronically through StudentOS Careers on {fmtDay(issued)}.</div>
          </div>
        </div>

        <div className="accept">
          {o.accepted ? (
            <>I, <b>{o.accepted.name}</b>, accepted this offer electronically on {dateTime(o.accepted.at)} (IST).</>
          ) : (
            <>
              I, {d.name}, accept the above offer and will begin the internship on {fmtDay(o.start)}.
              <div className="lines"><div>Signature</div><div>Date</div></div>
            </>
          )}
        </div>
      </div>

      <footer>
        <div className="c"><span className="i"><svg viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z" /></svg></span><div>{COMPANY.phone}</div></div>
        <div className="c"><span className="i"><svg viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="4" width="20" height="16" rx="2" /><path d="m22 7-10 6L2 7" /></svg></span><div>{OFFER_REPLY_TO}<br />student-os.in</div></div>
        <div className="c"><span className="i"><svg viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0z" /><circle cx="12" cy="10" r="3" /></svg></span><div>{COMPANY.address.map((l) => <span key={l}>{l}<br /></span>)}</div></div>
      </footer>
      <svg className="band bot" viewBox="0 0 210 22" preserveAspectRatio="none" aria-hidden>
        <polygon points="0,9 64,9 56,15 0,15" fill="url(#gp)" />
        <polygon points="66,9 76,9 68,15 58,15" fill="url(#gb)" />
        <polygon points="0,17 92,17 87,22 0,22" fill="#0B1A5C" />
        <polygon points="146,9 210,9 210,15 154,15" fill="url(#gp)" />
        <polygon points="134,9 144,9 152,15 142,15" fill="url(#gb)" />
        <polygon points="118,17 210,17 210,22 123,22" fill="#0B1A5C" />
      </svg>
    </div>
  );
}

/** The letter is 794 px wide (A4 at 96 dpi); on a phone it is scaled down to fit. */
function Fit({ children }: { children: React.ReactNode }) {
  const box = useRef<HTMLDivElement>(null);
  const [k, setK] = useState(1);
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setK(Math.min(1, el.clientWidth / 794)));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return (
    <div ref={box} className="offer-fit w-full">
      <div style={{ height: 1123 * k }} className="offer-fit-h">
        <div style={{ transform: `scale(${k})`, transformOrigin: "top left", width: 794 }} className="offer-fit-k">{children}</div>
      </div>
    </div>
  );
}

export function CareerOfferPage({ token }: { token: string }) {
  const [d, setD] = useState<Data | null>(null);
  const [err, setErr] = useState("");
  const [name, setName] = useState("");
  const [agree, setAgree] = useState(false);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  const [declining, setDeclining] = useState(false);
  const [reason, setReason] = useState("");

  useEffect(() => {
    careersApi<Data>("offer-get", { token })
      .then(setD)
      .catch((e) => setErr(careersErrorText(e)));
  }, [token]);

  const accept = async () => {
    setBusy(true);
    setMsg("");
    try {
      setD(await careersApi<Data>("offer-accept", { token, name }));
    } catch (e) {
      setMsg(careersErrorText(e));
    } finally {
      setBusy(false);
    }
  };

  const decline = async () => {
    setBusy(true);
    setMsg("");
    try {
      setD(await careersApi<Data>("offer-decline", { token, reason }));
      setDeclining(false);
    } catch (e) {
      setMsg(careersErrorText(e));
    } finally {
      setBusy(false);
    }
  };

  const late = d && !d.offer.accepted && !d.offer.declined && today() > d.offer.replyBy;

  return (
    <div className="offer-page app-glow min-h-dvh bg-ink text-white">
      <style>{CSS}</style>
      <header className="offer-chrome mx-auto flex max-w-[900px] items-center gap-2 px-5 py-5">
        <Link href="/careers" className="flex items-center gap-2"><LogoMark size={26} /><Wordmark className="text-[16px]" /></Link>
        <span className="rounded-md border border-violet-400/40 px-1.5 py-0.5 text-[9.5px] font-semibold tracking-wider text-violet-200">CAREERS</span>
      </header>
      <main className="mx-auto max-w-[900px] px-5 pb-16">
        {err ? (
          <p className="mx-auto mt-[10vh] max-w-[460px] rounded-2xl border border-white/10 bg-[#121118] p-6 text-center text-[14.5px] text-white/70">{err}</p>
        ) : !d ? (
          <p className="mt-[10vh] text-center text-[14px] text-white/50">Loading your offer…</p>
        ) : (
          <>
            <div className="offer-chrome mb-5 flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className="text-[12px] font-semibold tracking-[0.14em] text-accent uppercase">Your offer letter</p>
                <h1 className="mt-1 text-[24px] font-semibold">{d.offer.role}</h1>
                <p className="text-[13.5px] text-white/55">{fmtDay(d.offer.start)} – {fmtDay(d.offer.end)} · {offerWeeks(d.offer)} weeks · {d.offer.stipend ? `${rupees(d.offer.stipend)}/month` : "Unpaid"}</p>
              </div>
              <button type="button" onClick={() => window.print()} className="h-10 rounded-xl border border-white/15 px-4 text-[13.5px] font-medium text-white/85 hover:border-violet-400/50">Download PDF</button>
            </div>

            <Fit><Letter d={d} /></Fit>

            <div className="offer-chrome mt-6 rounded-2xl border border-white/10 bg-[#121118] p-5">
              {d.offer.accepted ? (
                <p className="flex items-center gap-2 text-[14.5px] text-emerald-300"><CheckIcon size={16} /> You accepted this offer on {dateTime(d.offer.accepted.at)}. Welcome to StudentOS! We’ll write to you before your start date.</p>
              ) : d.offer.declined ? (
                <p className="text-[14px] text-white/70">You declined this offer on {dateTime(d.offer.declined.at)}. Thank you for letting us know. If you change your mind, write to {OFFER_REPLY_TO}.</p>
              ) : late ? (
                <p className="text-[14px] text-white/70">The date to accept this offer ({fmtDay(d.offer.replyBy)}) has passed. Write to {OFFER_REPLY_TO} if you still want to join.</p>
              ) : (
                <>
                  <p className="text-[15px] font-semibold">Accept this offer</p>
                  <p className="mt-1 text-[13px] text-white/55">Type your full name as in your application. This counts as your signature.</p>
                  <input value={name} onChange={(e) => setName(e.target.value)} placeholder={d.name} aria-label="Your full name" className="mt-3 h-11 w-full max-w-[420px] rounded-xl border border-white/12 bg-white/[0.03] px-3.5 text-[14px] text-white outline-none focus:border-violet-400/60" />
                  <label className="mt-3 flex items-start gap-2.5 text-[13px] text-white/75">
                    <input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} className="mt-0.5 h-4 w-4 accent-violet-500" />
                    I have read the letter and accept the internship on these terms.
                  </label>
                  {msg && <p className="mt-2 text-[13px] text-rose-300">{msg}</p>}
                  <button type="button" disabled={!agree || name.trim().length < 2 || busy} onClick={() => void accept()} className={cn("mt-4 h-11 rounded-xl px-5 text-[14px] font-semibold transition", agree && name.trim().length >= 2 ? "bg-accent text-black" : "bg-white/10 text-white/40")}>
                    {busy ? "Accepting…" : "Accept offer"}
                  </button>
                  {declining ? (
                    <div className="mt-5 border-t border-white/10 pt-4">
                      <p className="text-[13.5px] font-semibold">Decline this offer?</p>
                      <p className="mt-1 text-[12.5px] text-white/55">This tells the StudentOS team you won’t join. A reason is optional.</p>
                      <textarea value={reason} onChange={(e) => setReason(e.target.value.slice(0, 400))} rows={2} placeholder="Reason (optional)" aria-label="Reason for declining" className="mt-2 w-full max-w-[420px] rounded-xl border border-white/12 bg-white/[0.03] px-3.5 py-2 text-[13.5px] text-white outline-none focus:border-rose-400/60" />
                      <div className="mt-3 flex gap-2">
                        <button type="button" disabled={busy} onClick={() => void decline()} className="h-10 rounded-xl bg-rose-500/90 px-4 text-[13.5px] font-semibold text-white disabled:opacity-50">{busy ? "Declining…" : "Yes, decline offer"}</button>
                        <button type="button" disabled={busy} onClick={() => setDeclining(false)} className="h-10 rounded-xl border border-white/15 px-4 text-[13.5px] text-white/80">Go back</button>
                      </div>
                    </div>
                  ) : (
                    <button type="button" onClick={() => { setMsg(""); setDeclining(true); }} className="mt-4 ml-3 h-11 rounded-xl border border-white/15 px-5 text-[14px] font-medium text-white/75 hover:border-rose-400/50 hover:text-rose-200">Decline offer</button>
                  )}
                  <p className="mt-3 text-[12px] text-white/45">Questions before you decide? Write to {OFFER_REPLY_TO}.</p>
                </>
              )}
            </div>
          </>
        )}
      </main>
    </div>
  );
}

/* The letter's own styles: millimetres, so the screen and the PDF match. */
const CSS = `
.offer-sheet { width: 210mm; height: 297mm; position: relative; overflow: hidden; background: #fff; color: #2B3448; font-family: Inter, Arial, sans-serif; font-size: 9.4pt; line-height: 1.55; box-shadow: 0 20px 60px rgba(0,0,0,.45); }
.offer-sheet svg.band { position: absolute; left: 0; width: 210mm; }
.offer-sheet .top { top: 0; height: 30mm; }
.offer-sheet .bot { bottom: 0; height: 22mm; }
.offer-sheet .logo { position: absolute; top: 12mm; left: 20mm; display: flex; align-items: center; gap: 3mm; }
.offer-sheet .logo img { width: 12mm; height: 12mm; object-fit: contain; }
.offer-sheet .logo .n { font-weight: 700; font-size: 15pt; color: #0F1B3D; letter-spacing: -0.01em; line-height: 1; }
.offer-sheet .logo .t { font-size: 7pt; color: #6B7387; letter-spacing: 0.04em; margin-top: 1.2mm; }
.offer-sheet .udyam { position: absolute; top: 27mm; left: 20mm; font-size: 7pt; color: #6B7387; }
.offer-sheet .body { position: absolute; top: 37mm; left: 22mm; right: 22mm; }
.offer-sheet .mb { margin-bottom: 4mm; }
.offer-sheet .subject { text-align: center; font-weight: 700; color: #0F1B3D; font-size: 10.5pt; margin: 0 0 4mm; }
.offer-sheet p { margin: 0 0 2.6mm; }
.offer-sheet b { color: #0F1B3D; }
.offer-sheet .sign { margin-top: 3mm; }
.offer-sheet .who { margin-top: 7mm; }
.offer-sheet .who .nm { font-weight: 600; color: #0F1B3D; }
.offer-sheet .who .issued { margin-top: 1.5mm; font-size: 7.6pt; color: #6B7387; }
.offer-sheet .accept { margin-top: 5mm; padding-top: 3.5mm; border-top: 1px dashed #DDE1EA; }
.offer-sheet .lines { display: flex; gap: 12mm; margin-top: 8mm; }
.offer-sheet .lines div { flex: 1; border-top: 1px solid #B8BECC; padding-top: 1.2mm; font-size: 7.5pt; color: #6B7387; }
.offer-sheet footer { position: absolute; left: 20mm; right: 20mm; bottom: 25mm; display: flex; justify-content: space-between; align-items: flex-start; font-size: 7.6pt; line-height: 1.5; color: #2B3448; padding-top: 3.5mm; border-top: 1px solid #DDE1EA; }
.offer-sheet footer .c { display: flex; gap: 2.2mm; align-items: flex-start; }
.offer-sheet footer .i { width: 6mm; height: 6mm; border-radius: 1.2mm; background: linear-gradient(135deg,#0A5BF0,#7B3FF2); display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
.offer-sheet footer .i svg { width: 3.6mm; height: 3.6mm; }
@media print {
  @page { size: A4; margin: 0; }
  html, body { background: #fff !important; }
  body * { visibility: hidden !important; }
  .offer-sheet, .offer-sheet * { visibility: visible !important; }
  .offer-page { background: #fff !important; min-height: 0 !important; }
  .offer-chrome { display: none !important; }
  .offer-page main { padding: 0 !important; max-width: none !important; }
  .offer-fit-h { height: auto !important; }
  .offer-fit-k { transform: none !important; width: auto !important; }
  .offer-sheet { position: absolute !important; top: 0 !important; left: 0 !important; box-shadow: none !important; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
}
`;
