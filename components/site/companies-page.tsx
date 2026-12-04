"use client";

/* For companies (/for-companies): how a company hires freshers through StudentOS.
   Post a drive → StudentOS brings it to partner colleges (each college approves it) →
   strict online test and AI interviews → shortlist with verified scores and resumes.
   No prices, counts or company names we can't stand behind; the talk-to-us form opens
   the visitor's own email app. Recruiters with a company code log in at /company. */

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { FancyIcon, type FancyIconName, type FancyTone } from "@/components/site/fancy-icon";
import { TextRevealFaqs } from "@/components/landing/text-reveal-faqs";
import { Eyebrow, delay as d } from "@/components/site/motion";
import { OrgReviewsStrip } from "@/components/site/org-reviews";
import { CONTACT_EMAIL, SiteShell } from "@/components/site/site-shell";
import { ArrowRightIcon, CheckIcon, LockIcon, SendIcon } from "@/components/ui/icons";
import { cn } from "@/lib/utils";

const STEPS = [
  { t: "Post your drive", d: "Role, package, location, who can apply and your rounds, in one form." },
  { t: "We bring the colleges", d: "StudentOS sends it to partner colleges that fit. Each college approves it before its students see it." },
  { t: "Tests and AI interviews", d: "Eligible students take your online test in strict mode, then AI technical and HR interviews." },
  { t: "Shortlist and hire", d: "Filter by college, score and round, pick the top students, and download resumes or Excel." },
];

const FEATURES: { icon: FancyIconName; tone: FancyTone; title: string; text: string }[] = [
  { icon: "quiz", tone: "violet", title: "Your own online test", text: "Pick aptitude from our question bank, add coding problems, or write your own questions." },
  { icon: "shield", tone: "emerald", title: "Strict mode", text: "Full screen, camera, voice and tab-switch checks, with a watermark of the student’s email and time." },
  { icon: "mic", tone: "pink", title: "AI technical interview", text: "Asha asks every shortlisted student your technical topics by voice and gives a scored report." },
  { icon: "chat", tone: "amber", title: "AI HR round", text: "A first HR conversation on fit, strengths and teamwork, so you meet only the best." },
  { icon: "target", tone: "cyan", title: "Verified scores", text: "Scores marked verified were earned on StudentOS and signed by our server, not typed in by the student." },
  { icon: "users", tone: "sky", title: "One-click shortlist", text: "Filter by college, branch, CGPA and score; pick the top N and move them to the next round." },
  { icon: "resume", tone: "indigo", title: "Resumes and Excel", text: "Every applicant’s resume as a PDF, and the whole list as an Excel sheet." },
  { icon: "globe", tone: "violet", title: "Many colleges, one drive", text: "One drive reaches several partner colleges. No separate emails to each placement cell." },
];

const FAQ = [
  { q: "Which colleges will see our drive?", a: "Partner colleges on StudentOS whose students fit your eligibility. We pick them with you, and each college’s placement cell approves the drive before its students see it." },
  { q: "What does it cost?", a: "Talk to us. We share the terms on a call, and nothing is charged without your written agreement." },
  { q: "Can we use our own test and questions?", a: "Yes. Write your own questions, use our question bank, or both. Coding problems are checked on our server against hidden tests." },
  { q: "How do you stop cheating?", a: "Tests run in strict mode: full screen, camera and voice checks on the student’s device, tab-switch and look-away warnings, and a watermark on every screen. Repeated breaches close the test." },
  { q: "Are the AI interview scores reliable?", a: "They help you decide who to meet first, not who to hire. Every report shows the questions, the student’s answers and the reasons for the score, so your team can check it." },
  { q: "What candidate data do we see?", a: "Only for students who apply to your drive: name, college, branch, CGPA, scores, resume and the contact details they share for hiring." },
];

function TalkForm() {
  const [f, setF] = useState({ name: "", role: "", company: "", roles: "", contact: "" });
  const [sent, setSent] = useState(false);
  const ok = f.name.trim() && f.company.trim() && f.contact.trim().length >= 6;
  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!ok) return;
    const body = [`Name: ${f.name}`, `Role: ${f.role}`, `Company: ${f.company}`, `Hiring for: ${f.roles}`, `Phone / email: ${f.contact}`].join("\n");
    window.location.href = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(`Hiring through StudentOS · ${f.company}`)}&body=${encodeURIComponent(body)}`;
    setSent(true);
  };
  const field = "h-11 w-full rounded-xl border border-white/10 bg-ink/60 px-3.5 text-[14px] text-white placeholder:text-white/35 outline-none transition focus:border-accent";
  return (
    <form onSubmit={submit} className="grid gap-3 sm:grid-cols-2">
      <input className={field} placeholder="Your name *" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} aria-label="Your name" />
      <input className={field} placeholder="Your role (HR, Talent…)" value={f.role} onChange={(e) => setF({ ...f, role: e.target.value })} aria-label="Your role" />
      <input className={cn(field, "sm:col-span-2")} placeholder="Company name *" value={f.company} onChange={(e) => setF({ ...f, company: e.target.value })} aria-label="Company name" />
      <input className={cn(field, "sm:col-span-2")} placeholder="Roles you’re hiring for (e.g. 10 software trainees)" value={f.roles} onChange={(e) => setF({ ...f, roles: e.target.value })} aria-label="Roles you are hiring for" />
      <input className={cn(field, "sm:col-span-2")} placeholder="Phone or email *" value={f.contact} onChange={(e) => setF({ ...f, contact: e.target.value })} aria-label="Phone or email" />
      <button type="submit" disabled={!ok} className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-accent px-6 text-[14.5px] font-semibold text-black shadow-[0_10px_40px_rgba(34,211,238,0.3)] transition hover:-translate-y-0.5 disabled:opacity-50 disabled:hover:translate-y-0 sm:col-span-2">
        <SendIcon size={15} /> Talk to us about hiring
      </button>
      <p className="text-[12px] text-white/45 sm:col-span-2">{sent ? "Your email app opened with the details. Send it and we’ll call you within a day." : "This opens your email app with the details filled in. We reply within a day."}</p>
    </form>
  );
}

export function CompaniesPage() {
  return (
    <SiteShell>
      {/* hero with the one-minute video */}
      <section className="relative overflow-hidden pt-16">
        <div className="pointer-events-none absolute inset-0">
          <div className="absolute inset-x-0 top-0 h-[560px] bg-[radial-gradient(55%_60%_at_50%_0%,rgba(34,211,238,0.22),transparent_70%)]" />
          <div className="land-floor absolute inset-x-[-20%] bottom-[-20%] h-[60%] opacity-60" />
        </div>
        <div className="relative mx-auto grid max-w-[1200px] items-center gap-10 px-5 pt-16 pb-20 lg:grid-cols-[1fr_1.15fr]">
          <div>
            <p className="hero-in text-[12px] font-semibold tracking-[0.14em] text-accent uppercase">For companies</p>
            <h1 className="hero-in mt-3 text-[40px] leading-[1.06] font-bold tracking-tight sm:text-[54px]" style={d(0.1)}>
              Hire freshers who are <span className="land-shine">tested and ready.</span>
            </h1>
            <p className="hero-in mt-5 max-w-[540px] text-[16px] leading-relaxed text-white/62" style={d(0.2)}>
              Post one drive. StudentOS brings it to partner colleges, runs your online test in strict mode and AI interviews, and gives you a shortlist with verified scores and resumes.
            </p>
            <div className="hero-in mt-7 flex flex-wrap gap-3" style={d(0.3)}>
              <a href="#talk" className="inline-flex h-12 items-center gap-2 rounded-xl bg-accent px-6 text-[14.5px] font-semibold text-black shadow-[0_10px_40px_rgba(34,211,238,0.3)] transition hover:-translate-y-0.5">
                Talk to us <ArrowRightIcon size={15} />
              </a>
              <Link href="/company" className="inline-flex h-12 items-center gap-2 rounded-xl border border-white/15 px-6 text-[14.5px] font-medium text-white transition hover:border-white/30">
                Recruiter login
              </Link>
            </div>
            <p className="hero-in mt-5 flex flex-wrap gap-x-5 gap-y-2 text-[12.5px] text-white/50" style={d(0.4)}>
              {["Colleges approve every drive", "Strict-mode tests", "Resumes and Excel export"].map((x) => (
                <span key={x} className="inline-flex items-center gap-1.5"><CheckIcon size={13} className="text-emerald-300" /> {x}</span>
              ))}
            </p>
          </div>
          <div className="hero-in" style={d(0.25)}>
            <div className="overflow-hidden rounded-3xl border border-white/10 bg-black shadow-[0_40px_120px_-40px_rgba(34,211,238,0.5)]">
              <video className="block aspect-video w-full" src="/landing/for-companies.mp4" poster="/landing/for-companies.jpg" controls muted playsInline preload="none" aria-label="One-minute look at hiring on StudentOS" />
            </div>
            <p className="mt-2 text-center text-[12px] text-white/40">One minute, screens from the app with sample data.</p>
          </div>
        </div>
      </section>

      {/* how it works */}
      <section className="mx-auto max-w-[1200px] px-5 py-20">
        <div className="reveal text-center">
          <Eyebrow>How it works</Eyebrow>
          <h2 className="mt-3 text-[32px] font-semibold tracking-tight sm:text-[42px]">From drive to shortlist</h2>
        </div>
        <ol className="mt-10 grid gap-5 md:grid-cols-4">
          {STEPS.map((s, i) => (
            <li key={s.t} className="reveal rounded-2xl border border-white/10 bg-white/[0.03] p-6" style={d(0.08 * i)}>
              <span className="land-shine text-[40px] font-bold">{i + 1}</span>
              <p className="mt-2 text-[17px] font-semibold text-white">{s.t}</p>
              <p className="mt-1.5 text-[13.5px] leading-relaxed text-white/58">{s.d}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* features */}
      <section className="border-y border-white/[0.06] bg-white/[0.015]">
        <div className="mx-auto max-w-[1200px] px-5 py-20">
          <div className="reveal text-center">
            <Eyebrow>What you get</Eyebrow>
            <h2 className="mt-3 text-[32px] font-semibold tracking-tight sm:text-[42px]">Everything for fresher hiring, in one place</h2>
          </div>
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {FEATURES.map((f, i) => (
              <div key={f.title} className="reveal rounded-2xl border border-white/10 bg-ink/60 p-5" style={d(0.04 * i)}>
                <FancyIcon name={f.icon} tone={f.tone} size={38} />
                <p className="mt-4 text-[15px] font-semibold text-white">{f.title}</p>
                <p className="mt-1.5 text-[13px] leading-relaxed text-white/58">{f.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* fair hiring */}
      <section className="mx-auto max-w-[1200px] px-5 py-20">
        <div className="reveal grid gap-8 rounded-3xl border border-cyan-400/20 bg-[linear-gradient(135deg,rgba(34,211,238,0.1),rgba(217,119,6,0.06))] p-8 sm:p-10 lg:grid-cols-[1fr_1.2fr]">
          <div>
            <Eyebrow>Fair and private</Eyebrow>
            <h2 className="mt-3 text-[30px] leading-tight font-semibold tracking-tight">Fair tests, without spying on students</h2>
            <p className="mt-3 text-[14.5px] leading-relaxed text-white/62">Strict mode checks the student on their own device while the test runs. Students see the rules and agree before they start.</p>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-2xl border border-white/10 bg-ink/60 p-5">
              <p className="text-[13px] font-semibold text-emerald-300">What strict mode checks</p>
              {["Full screen and tab switching", "Looking away, a second face or a phone", "Voices in the room", "Email and time watermark on every screen"].map((x) => <p key={x} className="mt-2 flex gap-2 text-[13px] text-white/75"><CheckIcon size={14} className="mt-0.5 shrink-0 text-emerald-300" />{x}</p>)}
            </div>
            <div className="rounded-2xl border border-white/10 bg-ink/60 p-5">
              <p className="text-[13px] font-semibold text-white/80">What we never do</p>
              {["Record or upload camera video", "Record or upload audio", "Show you students who didn’t apply", "Share applicants with other companies"].map((x) => <p key={x} className="mt-2 flex gap-2 text-[13px] text-white/60"><LockIcon size={14} className="mt-0.5 shrink-0 text-white/40" />{x}</p>)}
            </div>
          </div>
        </div>
      </section>

      {/* talk to us */}
      <section id="talk" className="relative scroll-mt-20 overflow-hidden border-t border-white/[0.06]">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(50%_80%_at_50%_100%,rgba(34,211,238,0.22),transparent_70%)]" />
        <div className="relative mx-auto grid max-w-[1200px] gap-10 px-5 py-20 lg:grid-cols-[1fr_1.1fr]">
          <div className="reveal">
            <Eyebrow>Get started</Eyebrow>
            <h2 className="mt-3 text-[34px] leading-tight font-semibold tracking-tight sm:text-[44px]">
              Your next batch of <span className="land-shine">freshers</span>
            </h2>
            <p className="mt-4 max-w-[480px] text-[15px] leading-relaxed text-white/62">Tell us the roles you’re hiring for. We set up your company account, help you write the first drive and pick the colleges with you.</p>
            <ul className="mt-7 space-y-2.5 text-[14px] text-white/75">
              {["A 15-minute call to understand your hiring", "Your company account and recruiter logins", "Your first drive written with you", "Shortlist from the colleges that approve it"].map((x) => (
                <li key={x} className="flex gap-2.5"><CheckIcon size={15} className="mt-0.5 shrink-0 text-emerald-300" /> {x}</li>
              ))}
            </ul>
            <p className="mt-6 text-[13px] text-white/50">
              Already have a company code? <Link href="/company" className="text-accent hover:underline">Log in as a recruiter</Link>
            </p>
          </div>
          <div className="reveal rounded-3xl border border-white/10 bg-white/[0.03] p-6 sm:p-8" style={d(0.1)}>
            <p className="text-[20px] font-semibold text-white">Talk to us</p>
            <p className="mt-1 mb-5 text-[13.5px] text-white/55">We reply within a day.</p>
            <TalkForm />
          </div>
        </div>
      </section>

      <OrgReviewsStrip kind="company" />

      <section id="faq" className="reveal mx-auto max-w-[1080px] scroll-mt-20 px-5 py-24">
        <TextRevealFaqs items={FAQ} sub="What companies ask us before their first drive." />
      </section>
    </SiteShell>
  );
}
