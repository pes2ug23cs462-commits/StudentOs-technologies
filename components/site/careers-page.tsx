"use client";

/* Careers (/careers). Roles, how hiring works and an application form.
   Roles come from lib/careers (the team posts them in /partner → Careers).
   Applying saves the application on StudentOS and gives the link to their rounds. */

import Image from "next/image";
import { useEffect, useMemo, useState } from "react";
import { FancyIcon, type FancyIconName, type FancyTone } from "@/components/site/fancy-icon";
import { HR_EMAIL, SiteShell } from "@/components/site/site-shell";
import { ArrowRightIcon, CheckIcon, MailIcon, XIcon } from "@/components/ui/icons";
import { CAREER_TEAMS, DEFAULT_CAREERS, careersApi, careersErrorText, fmtWhen, loadCareers, STEP_LABEL, type CareerRole, type CareerStep, type CareerTeam, type CareersDoc } from "@/lib/careers";
import { cn } from "@/lib/utils";


const PERKS: { icon: FancyIconName; tone: FancyTone; title: string; text: string }[] = [
  { icon: "rocket", tone: "violet", title: "Real product, real users", text: "What you build goes live for students, not into a drawer." },
  { icon: "users", tone: "cyan", title: "Work with the founders", text: "Small team, direct feedback, no layers in between." },
  { icon: "laptop", tone: "indigo", title: "Remote and flexible", text: "Planned around your college timetable and exams." },
  { icon: "diamond", tone: "pink", title: "Own your work", text: "Pick a problem, ship it, and put it in your portfolio." },
];

const TEAM: { name: string; role: string; tone: string; photo?: string }[] = [
  { name: "Rahul Rathod", role: "Founder & CEO", tone: "from-violet-500 to-fuchsia-500", photo: "/team/rahul.jpg" },
  { name: "Mahesh Ajjer", role: "Co-founder · Marketing", tone: "from-amber-400 to-pink-500", photo: "/team/mahesh.jpg" },
];


const STEPS: { icon: FancyIconName; tone: FancyTone; title: string; text: string }[] = [
  { icon: "mail", tone: "violet", title: "Apply", text: "Fill the short form. It takes 2 minutes." },
  { icon: "bot", tone: "cyan", title: "Test and AI interviews", text: "Depending on the role: an online test, an AI interview and an AI HR round, on StudentOS." },
  { icon: "chat", tone: "emerald", title: "Live interview", text: "If you’re shortlisted, a video call with our team, here on StudentOS." },
  { icon: "rocket", tone: "amber", title: "Offer", text: "We send your offer letter, you meet the team and start." },
];

const FAQ: { q: string; a: string }[] = [
  { q: "Who can apply?", a: "College students from any year and any branch. What you’ve built matters more than marks." },
  { q: "Is it paid?", a: "These internships are unpaid right now. Each role card says so; we’ll update it when that changes." },
  { q: "Is it remote?", a: "Yes. Work is planned around your classes and exams." },
  { q: "How long does it last?", a: "Three months to start with." },
  { q: "How do the rounds work?", a: "After you apply you get one private link. Your first round (an online test or an AI interview, depending on the role) opens there. Each round runs in strict mode: full screen, camera and mic on, no other tabs. If you’re through, we email you and the next round opens on the same link. People on our team make the final decision, not the AI." },
  { q: "I don’t see my role.", a: "Apply anyway with “Other” and tell us what you’d like to work on." },
];


/* ---------- application form: saved on StudentOS, then the AI interview link ---------- */
function ApplyDialog({ roleId, roles, onClose }: { roleId: string; roles: CareerRole[]; onClose: () => void }) {
  const [f, setF] = useState({ name: "", email: "", phone: "", college: "", roleId, resume: "", links: "", why: "" });
  const [file, setFile] = useState<{ name: string; size: number; data: string } | null>(null);
  const [fileErr, setFileErr] = useState("");
  const pick = (x: File | undefined) => {
    setFileErr("");
    if (!x) return;
    if (x.type !== "application/pdf" && !/\.pdf$/i.test(x.name)) return setFileErr("Please choose a PDF file.");
    if (x.size > 700_000) return setFileErr("That PDF is over 700 KB. Export a smaller one, or paste a link below.");
    const r = new FileReader();
    r.onload = () => setFile({ name: x.name, size: x.size, data: String(r.result).split(",")[1] ?? "" });
    r.onerror = () => setFileErr("Couldn’t read that file. Try again.");
    r.readAsDataURL(x);
  };
  const [tried, setTried] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [done, setDone] = useState<{ token: string; start: number; end: number; ai: boolean; steps?: CareerStep[]; again?: boolean } | null>(null);
  const missing = f.name.trim().length < 2 || !/^\S+@\S+\.\S+$/.test(f.email.trim()) || f.phone.replace(/\D/g, "").length < 10 || f.college.trim().length < 2 || (!file && !/^https?:\/\/\S+\.\S+/.test(f.resume.trim()));
  const field = "mt-1.5 h-11 w-full rounded-xl border border-white/10 bg-white/[0.04] px-3.5 text-[14px] text-white outline-none placeholder:text-white/35 focus:border-violet-400/60";
  const role = roles.find((r) => r.id === f.roleId);
  const submit = async () => {
    setTried(true);
    setErr("");
    if (missing) return;
    setBusy(true);
    try {
      setDone(await careersApi<{ token: string; start: number; end: number; ai: boolean; steps?: CareerStep[]; again?: boolean }>("apply", { ...f, resume: file ? "" : f.resume, ...(file ? { resumeFile: { name: file.name, data: file.data } } : {}) }));
    } catch (e) {
      setErr(careersErrorText(e));
    } finally {
      setBusy(false);
    }
  };
  const link = done ? `${typeof window !== "undefined" ? window.location.origin : ""}/careers/interview/${done.token}` : "";
  const firstStep = done?.steps?.[0] ?? (done?.ai ? "ai" : undefined);
  return (
    <div className="fixed inset-0 z-[60] flex items-end justify-center p-0 sm:items-center sm:p-4">
      <div className="absolute inset-0 bg-[#000000]/60 backdrop-blur-sm" onClick={onClose} aria-hidden />
      <div role="dialog" aria-label="Apply to StudentOS" className="relative max-h-[92dvh] w-full max-w-[520px] overflow-y-auto rounded-t-3xl border border-white/10 bg-[#121118] p-6 sm:rounded-3xl sm:p-7">
        <button type="button" onClick={onClose} aria-label="Close" className="absolute top-4 right-4 flex h-9 w-9 items-center justify-center rounded-full text-white/55 hover:bg-white/[0.06] hover:text-white"><XIcon size={16} /></button>
        {done ? (
          <div className="py-2 text-center">
            <div className="mx-auto w-fit"><FancyIcon name="check" tone="emerald" size={64} /></div>
            <h3 className="mt-4 text-[22px] font-semibold text-white">{done.again ? "You’ve already applied" : "Application sent!"}</h3>
            {firstStep ? (
              <>
                <p className="mx-auto mt-2 max-w-[380px] text-[14px] leading-relaxed text-white/65">Next is your <b className="text-white">{STEP_LABEL[firstStep].toLowerCase()}</b>, on StudentOS in strict mode (camera and mic on).</p>
                <div className="mt-5 rounded-2xl border border-violet-400/30 bg-violet-500/10 p-4 text-left">
                  <p className="text-[12px] font-semibold tracking-wide text-violet-200 uppercase">Finish it between</p>
                  <p className="mt-1 text-[15px] font-semibold text-white">{fmtWhen(done.start)} – {fmtWhen(done.end)} <span className="text-[12px] font-normal text-white/50">IST</span></p>
                  <p className="mt-2 text-[12px] text-white/55">We also emailed you this link. Keep it private.</p>
                </div>
                <div className="mt-5 flex flex-col gap-2 sm:flex-row">
                  <a href={link} className="flex h-12 flex-1 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-500 text-[14.5px] font-semibold text-[#ffffff]">{Date.now() >= done.start ? "Start now" : "Open my page"} <ArrowRightIcon size={15} /></a>
                  <button type="button" onClick={() => void navigator.clipboard?.writeText(link)} className="h-12 rounded-xl border border-white/15 px-4 text-[13.5px] font-medium text-white/80 hover:text-white">Copy link</button>
                </div>
              </>
            ) : (
              <p className="mx-auto mt-2 max-w-[380px] text-[14px] leading-relaxed text-white/65">Our team will read it and get back to you by email or phone.</p>
            )}
          </div>
        ) : (
          <>
            <div className="flex items-center gap-3">
              <FancyIcon name="mail" tone="violet" size={42} />
              <div>
                <h3 className="text-[19px] font-semibold text-white">Apply to StudentOS</h3>
                <p className="text-[12.5px] text-white/55">{role && (role.test || role.ai !== false || role.hr) ? `Takes 2 minutes. Then ${[role.test && "an online test", role.ai !== false && "an AI interview", role.hr && "an AI HR round"].filter(Boolean).join(", ")}.` : "Takes 2 minutes."}</p>
              </div>
            </div>
            <div className="mt-5 space-y-3.5">
              <label className="block text-[13px] font-medium text-white/80">Full name<input className={field} value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} placeholder="Your name" /></label>
              <div className="grid gap-3.5 sm:grid-cols-2">
                <label className="block text-[13px] font-medium text-white/80">Email<input className={field} type="email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} placeholder="you@college.edu" /></label>
                <label className="block text-[13px] font-medium text-white/80">Phone (WhatsApp)<input className={field} type="tel" inputMode="tel" value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} placeholder="98765 43210" /></label>
              </div>
              <label className="block text-[13px] font-medium text-white/80">College, course and year<input className={field} value={f.college} onChange={(e) => setF({ ...f, college: e.target.value })} placeholder="e.g. B.Tech CSE, 3rd year, Mysuru" /></label>
              <label className="block text-[13px] font-medium text-white/80">
                Role
                <select className={field} value={f.roleId} onChange={(e) => setF({ ...f, roleId: e.target.value })}>
                  {roles.map((r) => <option key={r.id} value={r.id}>{r.title}</option>)}
                  <option value="other">Other</option>
                </select>
              </label>
              <div>
                <p className="text-[13px] font-medium text-white/80">Resume</p>
                {file ? (
                  <div className="mt-1.5 flex items-center gap-3 rounded-xl border border-emerald-400/30 bg-emerald-400/[0.06] px-3.5 py-3">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-emerald-400/15 text-[11px] font-bold text-emerald-300">PDF</span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[13.5px] font-medium text-white">{file.name}</span>
                      <span className="block text-[11.5px] text-white/50">{Math.max(1, Math.round(file.size / 1024))} KB · ready to send</span>
                    </span>
                    <button type="button" onClick={() => setFile(null)} className="rounded-lg px-2.5 py-1.5 text-[12px] text-white/60 hover:bg-white/[0.06] hover:text-white">Remove</button>
                  </div>
                ) : (
                  <label
                    className="mt-1.5 flex cursor-pointer flex-col items-center justify-center gap-1 rounded-xl border border-dashed border-white/15 bg-white/[0.03] px-4 py-5 text-center transition hover:border-violet-400/60 hover:bg-violet-500/[0.05]"
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={(e) => {
                      e.preventDefault();
                      pick(e.dataTransfer.files?.[0]);
                    }}
                  >
                    <input type="file" accept="application/pdf,.pdf" className="sr-only" onChange={(e) => pick(e.target.files?.[0])} />
                    <span className="text-[13.5px] font-semibold text-white">Upload your resume</span>
                    <span className="text-[12px] text-white/50">PDF, up to 700 KB · tap or drop it here</span>
                  </label>
                )}
                {fileErr && <p className="mt-1.5 text-[12px] text-rose-300">{fileErr}</p>}
                {!file && (
                  <label className="mt-3 block text-[12px] font-normal text-white/50">
                    or paste a link
                    <input className={field} value={f.resume} onChange={(e) => setF({ ...f, resume: e.target.value })} placeholder="https://drive.google.com/… (set to “Anyone with the link”)" />
                  </label>
                )}
              </div>
              <label className="block text-[13px] font-medium text-white/80">Portfolio, GitHub, LinkedIn <span className="font-normal text-white/40">(optional)</span><input className={field} value={f.links} onChange={(e) => setF({ ...f, links: e.target.value })} placeholder="https://…" /></label>
              <label className="block text-[13px] font-medium text-white/80">Why StudentOS? <span className="font-normal text-white/40">(optional)</span><textarea className={cn(field, "h-24 resize-none py-2.5")} value={f.why} onChange={(e) => setF({ ...f, why: e.target.value })} placeholder="A few lines about you and what you’d like to build" /></label>
            </div>
            {tried && missing && <p className="mt-3 text-[12.5px] text-rose-300">Add your name, a valid email, a 10-digit phone, your college, and upload your resume (PDF) or paste a link starting with https://</p>}
            {err && <p className="mt-3 text-[12.5px] text-rose-300">{err}</p>}
            <button type="button" disabled={busy} onClick={() => void submit()} className="mt-5 flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-fuchsia-500 text-[14.5px] font-semibold text-[#ffffff] shadow-[0_12px_40px_rgba(245,158,11,0.4)] transition hover:-translate-y-0.5 disabled:opacity-60">
              {busy ? "Sending…" : "Submit application"} {!busy && <ArrowRightIcon size={15} />}
            </button>
            <p className="mt-3 text-center text-[11.5px] text-white/40">We use these details only for hiring. Questions? <a href={`mailto:${HR_EMAIL}`} className="text-white/70 hover:underline">{HR_EMAIL}</a></p>
          </>
        )}
      </div>
    </div>
  );
}

export function CareersPage() {
  const [data, setData] = useState<CareersDoc>(DEFAULT_CAREERS);
  useEffect(() => {
    void loadCareers().then(setData);
  }, []);
  const live = data.roles.filter((r) => !r.paused);
  const HIRING_OPEN = data.open && live.length > 0;
  const TEAMS = ["All", ...CAREER_TEAMS.filter((t) => live.some((r) => r.team === t))] as ("All" | CareerTeam)[];
  const [team, setTeam] = useState<"All" | CareerTeam>("All");
  const [open, setOpen] = useState<string | null>(null);
  const [apply, setApply] = useState<string | null>(null);
  const roles = useMemo(() => live.filter((r) => team === "All" || r.team === team), [team, live]);
  const label = "text-[13px] font-semibold text-white";
  const muted = "text-white/60";
  return (
    <SiteShell>
      {/* ---------- hero ---------- */}
      <section className="pt-16">
        <div className="mx-auto grid max-w-[1100px] items-end gap-10 px-5 pt-14 pb-16 lg:grid-cols-[1.3fr_1fr]">
          <div>
            <p className="text-[14px] font-medium text-white/60">Careers at StudentOS{HIRING_OPEN ? "" : " · Applications paused"}</p>
            <h1 className="mt-3 text-[36px] leading-[1.1] font-bold tracking-tight text-white sm:text-[50px]">Work on StudentOS while you’re still a student</h1>
            <p className={cn("mt-5 max-w-[560px] text-[17px] leading-relaxed", muted)}>We’re a small team in Vijayapura building a placement-prep app for college students. We’re hiring remote interns to build it with us.</p>
            <div className="mt-7 flex flex-wrap gap-3">
              <a href="#roles" className="inline-flex h-12 items-center rounded-lg bg-white px-6 text-[15px] font-semibold text-ink">See open roles</a>
              <a href="#process" className="inline-flex h-12 items-center rounded-lg border border-white/10 px-6 text-[15px] font-medium text-white">How hiring works</a>
            </div>
          </div>
          <div className="grid grid-cols-2 overflow-hidden rounded-xl border border-white/10">
            {[[String(live.length), live.length === 1 ? "open role" : "open roles"], ["Remote", "around your classes"], ["3 months", "to start with"], ["Unpaid", "for now"]].map(([v, l], i) => (
              <div key={l} className={cn("p-5", i % 2 === 0 && "border-r border-white/10", i < 2 && "border-b border-white/10")}>
                <p className="text-[22px] font-bold text-white">{v}</p>
                <p className={cn("text-[14px]", muted)}>{l}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ---------- what it's like ---------- */}
      <section className="border-y border-white/[0.06] bg-white/[0.03]">
        <div className="mx-auto max-w-[1100px] px-5 py-16">
          <h2 className="text-[30px] font-bold tracking-tight text-white">What it’s like here</h2>
          <div className="mt-8 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {PERKS.map((p) => (
              <div key={p.title}>
                <p className="text-[16px] font-semibold text-white">{p.title}</p>
                <p className={cn("mt-1.5 text-[15px] leading-relaxed", muted)}>{p.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ---------- roles ---------- */}
      <section id="roles" className="scroll-mt-20">
        <div className="mx-auto max-w-[1100px] px-5 py-16">
          <h2 className="text-[30px] font-bold tracking-tight text-white">Open roles</h2>
          <p className={cn("mt-2 text-[16px]", muted)}>All roles are remote, unpaid and three months long. Tap a role to see what you’ll do.</p>
          <div className="mt-6 flex flex-wrap gap-2">
            {TEAMS.map((t) => (
              <button key={t} type="button" onClick={() => setTeam(t)} aria-pressed={team === t} className={cn("h-10 rounded-full border px-4 text-[14px] font-medium transition", team === t ? "border-white bg-white text-ink" : "border-white/10 text-white/70 hover:text-white")}>
                {t}
              </button>
            ))}
          </div>
          {!HIRING_OPEN && (
            <div className="mt-8 rounded-xl border border-white/10 p-8">
              <p className="text-[16px] font-semibold text-white">No open roles right now</p>
              <p className={cn("mt-1 text-[15px]", muted)}>You can still send us your profile. We’ll write when something opens.</p>
            </div>
          )}
          <div className="mt-6 border-t border-white/10">
            {(HIRING_OPEN ? roles : []).map((r) => {
              const isOpen = open === r.id;
              return (
                <div key={r.id} className="border-b border-white/10">
                  <button type="button" onClick={() => setOpen(isOpen ? null : r.id)} aria-expanded={isOpen} className="flex w-full items-center gap-4 py-5 text-left">
                    <span className="min-w-0 flex-1">
                      <span className="block text-[18px] font-semibold text-white">{r.title}</span>
                      <span className={cn("mt-0.5 block text-[14px]", muted)}>{[r.team, r.where, r.pay, r.length].filter(Boolean).join(" · ")}</span>
                    </span>
                    <span className="hidden flex-wrap gap-1.5 md:flex">
                      {r.tags.map((t) => <span key={t} className="rounded-md border border-white/10 px-2 py-0.5 text-[13px] text-white/60">{t}</span>)}
                    </span>
                    <span className={cn("text-[20px] text-white/50 transition", isOpen && "rotate-45")} aria-hidden>+</span>
                  </button>
                  {isOpen && (
                    <div className="grid gap-6 pb-6 md:grid-cols-[1fr_1fr_auto]">
                      {[["What you’ll do", r.does], ["What we look for", r.wants]].map(([h, list]) => (
                        <div key={h as string}>
                          <p className={label}>{h as string}</p>
                          <ul className={cn("mt-2 list-disc space-y-1.5 pl-5 text-[15px]", muted)}>
                            {(list as string[]).map((x) => <li key={x}>{x}</li>)}
                          </ul>
                        </div>
                      ))}
                      <div>
                        {HIRING_OPEN ? (
                          <button type="button" onClick={() => setApply(r.id)} className="inline-flex h-11 items-center rounded-lg bg-white px-5 text-[15px] font-semibold text-ink">Apply</button>
                        ) : (
                          <span className={cn("text-[14px]", muted)}>Applications paused</span>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ---------- process ---------- */}
      <section id="process" className="scroll-mt-20 border-y border-white/[0.06] bg-white/[0.03]">
        <div className="mx-auto max-w-[1100px] px-5 py-16">
          <h2 className="text-[30px] font-bold tracking-tight text-white">How hiring works</h2>
          <p className={cn("mt-2 max-w-[640px] text-[16px]", muted)}>You apply once and get a private link. Every round opens on that link. People on our team make the final decision, not the AI.</p>
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map((s, i) => (
              <div key={s.title} className="border-t-2 border-white pt-4">
                <p className="text-[13px] font-semibold text-white/50">Step {i + 1}</p>
                <p className="mt-1 text-[16px] font-semibold text-white">{s.title}</p>
                <p className={cn("mt-1 text-[15px] leading-relaxed", muted)}>{s.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ---------- team ---------- */}
      <section className="mx-auto grid max-w-[1100px] items-start gap-10 px-5 py-16 lg:grid-cols-2">
        <div>
          <h2 className="text-[30px] font-bold tracking-tight text-white">Who you’ll work with</h2>
          <p className={cn("mt-3 text-[16px] leading-relaxed", muted)}>Two founders, a product manager and a group of student interns. We use StudentOS ourselves, so the bugs you fix are ones we feel too.</p>
        </div>
        <div className="flex flex-wrap gap-8">
          {TEAM.map((m) => (
            <div key={m.name} className="flex items-center gap-4">
              {m.photo ? (
                <Image src={m.photo} alt={m.name} width={64} height={64} className="h-16 w-16 rounded-full object-cover" />
              ) : (
                <span className="flex h-16 w-16 items-center justify-center rounded-full border border-white/10 text-[16px] font-bold text-white">{m.name.split(" ").map((x) => x[0]).join("")}</span>
              )}
              <div>
                <p className="text-[16px] font-semibold text-white">{m.name}</p>
                <p className={cn("text-[14px]", muted)}>{m.role}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ---------- FAQ ---------- */}
      <section className="border-t border-white/[0.06]">
        <div className="mx-auto max-w-[1100px] px-5 py-16">
          <h2 className="text-[30px] font-bold tracking-tight text-white">Questions</h2>
          <div className="mt-6 max-w-[720px] border-t border-white/10">
            {FAQ.map((f, i) => (
              <details key={f.q} open={i === 0} className="border-b border-white/10 py-4">
                <summary className="cursor-pointer text-[16px] font-semibold text-white">{f.q}</summary>
                <p className={cn("mt-2 text-[15px] leading-relaxed", muted)}>{f.a}</p>
              </details>
            ))}
          </div>
          <p className={cn("mt-6 text-[15px]", muted)}>Still have a question? Write to <a href={`mailto:${HR_EMAIL}`} className="text-white underline">{HR_EMAIL}</a>.</p>
        </div>
      </section>

      {/* ---------- CTA ---------- */}
      <section className="border-t border-white/[0.06] bg-white/[0.03]">
        <div className="mx-auto flex max-w-[1100px] flex-wrap items-center justify-between gap-6 px-5 py-14">
          <div>
            <h2 className="text-[26px] font-bold tracking-tight text-white">Don’t see your role?</h2>
            <p className={cn("mt-2 text-[16px]", muted)}>Apply with “Other” and tell us what you’d like to build.</p>
          </div>
          <button type="button" onClick={() => setApply("other")} className="inline-flex h-12 items-center rounded-lg bg-white px-6 text-[15px] font-semibold text-ink">Send your profile</button>
        </div>
      </section>

      {apply && <ApplyDialog roleId={apply} roles={live} onClose={() => setApply(null)} />}
    </SiteShell>
  );
}
