"use client";

/* Placement → Companies: "Prepare for a company".
   Pick any company (or type one) and the role → a mock test, a company-style mock
   interview, coding practice for tech roles, and questions students were really asked
   there (only after the StudentOS team checked them). Every practice question is
   labelled as practice; nothing we wrote is shown as a real past question. */

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { CompanyLogo } from "@/components/company/company-logo";
import { SearchSelect } from "@/components/setup/search-select";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/primitives";
import { ROUNDS, type ReportedQuestion } from "@/lib/coding/companies";
import { HUB, ROLES, SECTORS, codingHref, hubCompany, interviewHref, isTechRole, mockTestHref, otherCompany, type HubCompany, type Sector } from "@/lib/company-hub";
import { auth } from "@/lib/firebase";
import { cn } from "@/lib/utils";

const KEY = "sos.prep-company";
const NOW = new Date().getFullYear();
const YEARS = Array.from({ length: 11 }, (_, i) => NOW - i);

const ERR: Record<string, string> = {
  "signed-out": "Please sign in again.",
  "not-configured": "This isn’t switched on yet. Try again later.",
  "too-short": "Write the question in a little more detail (at least 20 characters).",
  "too-many": "You can add 5 questions a day. Thank you, try again tomorrow.",
  "bad-year": "Pick the year you were asked.",
};

async function pyq<T>(body: Record<string, unknown>): Promise<T> {
  const token = await auth.currentUser?.getIdToken().catch(() => null);
  if (!token) throw new Error(ERR["signed-out"]);
  const res = await fetch("/api/pyq", { method: "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` }, body: JSON.stringify(body) });
  const j = (await res.json().catch(() => ({}))) as T & { error?: string };
  if (!res.ok) throw new Error(ERR[j.error ?? ""] ?? "Something went wrong. Try again.");
  return j;
}

type Saved = { id: string; name?: string; sector?: Sector; role?: string };

export function CompanyHub() {
  const [co, setCo] = useState<HubCompany | null>(null);
  const [role, setRole] = useState("");
  const [customRole, setCustomRole] = useState(false);

  // open on ?c=…&role=… or the last company picked
  useEffect(() => {
    try {
      const qs = new URLSearchParams(window.location.search);
      const saved = JSON.parse(localStorage.getItem(KEY) || "null") as Saved | null;
      const id = qs.get("c") || saved?.id || "";
      const c = hubCompany(id) ?? (id.startsWith("x-") && saved?.name ? otherCompany(saved.name, saved.sector) : null);
      if (c) {
        setCo(c);
        const r = qs.get("role") || (saved?.id === c.id ? saved.role : "") || "";
        setRole(r || ROLES[c.sector][0]);
        setCustomRole(!!r && !ROLES[c.sector].includes(r));
      }
    } catch {}
  }, []);

  const pick = (c: HubCompany) => {
    setCo(c);
    const r = ROLES[c.sector][0];
    setRole(r);
    setCustomRole(false);
    save(c, r);
  };
  const save = (c: HubCompany, r: string) => {
    try {
      localStorage.setItem(KEY, JSON.stringify({ id: c.id, name: c.name, sector: c.sector, role: r } satisfies Saved));
      const u = new URL(window.location.href);
      u.searchParams.set("c", c.id);
      u.searchParams.set("role", r);
      window.history.replaceState(null, "", u);
    } catch {}
  };

  const options = useMemo(() => HUB.map((c) => ({ name: c.name, aliases: [c.id], hint: c.sector })), []);

  return (
    <div className="space-y-4">
      <Card className="p-5">
        <p className="text-[16px] font-semibold text-white">Prepare for a company</p>
        <p className="mt-1 text-[12.5px] text-white/55">Choose the company and the role you’re applying for. Your mock test, mock interview and coding practice follow them.</p>
        <div className="mt-4 grid gap-4 md:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)]">
          <div>
            <p className="mb-1.5 text-[12px] font-semibold text-white/60">Company</p>
            <SearchSelect
              icon="building"
              label="Company"
              value={co?.name ?? ""}
              onChange={(name) => {
                const c = HUB.find((x) => x.name === name);
                pick(c ?? otherCompany(name));
              }}
              options={options}
              placeholder="Search, e.g. TCS, Bosch, ICICI Bank"
              customNote="Not in the list? Type the company name and press Enter."
            />
            {co?.id.startsWith("x-") && (
              <div className="mt-2">
                <p className="mb-1 text-[11.5px] text-white/50">What kind of company is {co.name}?</p>
                <div className="flex flex-wrap gap-1.5">
                  {SECTORS.map((s) => (
                    <button key={s} type="button" aria-pressed={co.sector === s} onClick={() => pick(otherCompany(co.name, s))} className={cn("h-7 rounded-full border px-2.5 text-[11.5px]", co.sector === s ? "border-accent bg-accent/15 text-white" : "border-white/12 text-white/60 hover:text-white")}>
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
          {co && (
            <div>
              <p className="mb-1.5 text-[12px] font-semibold text-white/60">Role</p>
              <div className="flex flex-wrap gap-1.5">
                {ROLES[co.sector].map((r) => (
                  <button key={r} type="button" aria-pressed={!customRole && role === r} onClick={() => { setRole(r); setCustomRole(false); save(co, r); }} className={cn("h-8 rounded-lg border px-3 text-[12.5px] transition", !customRole && role === r ? "border-accent bg-accent/15 font-medium text-white" : "border-white/10 text-white/70 hover:text-white")}>
                    {r}
                  </button>
                ))}
                <button type="button" onClick={() => { setCustomRole(true); setRole(""); }} className={cn("h-8 rounded-lg border border-dashed px-3 text-[12.5px]", customRole ? "border-accent text-white" : "border-white/15 text-white/60 hover:text-white")}>
                  + Other role
                </button>
              </div>
              {customRole && (
                <input autoFocus value={role} onChange={(e) => setRole(e.target.value.slice(0, 60))} onBlur={() => role.trim() && save(co, role.trim())} aria-label="Your role" placeholder="e.g. Cloud Support Associate" className="mt-2 h-10 w-full max-w-[360px] rounded-lg border border-white/10 bg-white/[0.04] px-3 text-[13px] text-white outline-none focus:border-accent" />
              )}
            </div>
          )}
        </div>
      </Card>

      {co ? <CompanyPanel co={co} role={role.trim() || ROLES[co.sector][0]} /> : <Browse onPick={pick} />}
    </div>
  );
}

function Browse({ onPick }: { onPick: (c: HubCompany) => void }) {
  return (
    <Card className="p-5">
      <p className="text-[13.5px] font-semibold text-white">Or pick from {HUB.length} companies</p>
      <div className="mt-3 space-y-4">
        {SECTORS.map((s) => (
          <div key={s}>
            <p className="mb-1.5 text-[11px] font-semibold tracking-wide text-white/40 uppercase">{s}</p>
            <div className="flex flex-wrap gap-1.5">
              {HUB.filter((c) => c.sector === s).map((c) => (
                <button key={c.id} type="button" onClick={() => onPick(c)} className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-white/10 px-2.5 text-[12.5px] text-white/75 transition hover:border-accent/50 hover:text-white">
                  {c.name}
                  {c.known?.pattern && <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" title="Test pattern checked" />}
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>
      <p className="mt-4 text-[11.5px] text-white/40"><span className="mr-1 inline-block h-1.5 w-1.5 rounded-full bg-emerald-400" /> We checked this company’s fresher test pattern against public guides.</p>
    </Card>
  );
}

function CompanyPanel({ co, role }: { co: HubCompany; role: string }) {
  const k = co.known;
  const tech = isTechRole(role);
  return (
    <>
      <Card className="p-5">
        <div className="flex flex-wrap items-start gap-3">
          <CompanyLogo name={co.name} website={co.website} className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl" letterClassName="bg-white/[0.06] text-[15px] font-bold text-white/70" />
          <div className="min-w-0 flex-1">
            <p className="text-[17px] font-semibold text-white">{co.name}</p>
            <p className="text-[12.5px] text-white/50">{co.sector} · preparing for <span className="text-white/80">{role}</span></p>
          </div>
          {k?.pattern ? (
            <span className="rounded-full bg-emerald-400/10 px-2.5 py-1 text-[11px] font-medium text-emerald-300 ring-1 ring-emerald-400/30">Test pattern checked</span>
          ) : (
            <span className="rounded-full bg-white/[0.05] px-2.5 py-1 text-[11px] text-white/55 ring-1 ring-white/10">No checked test pattern yet</span>
          )}
        </div>

        {k && (
          <>
            <p className="mt-4 text-[12px] font-semibold text-white/60">How {co.name} usually hires freshers ({k.program})</p>
            <ol className="mt-2 space-y-2">
              {k.steps.map((s, i) => (
                <li key={s.name} className="flex gap-3">
                  <span className="mt-px flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-white/[0.07] text-[11px] font-semibold text-white/70">{i + 1}</span>
                  <p className="text-[13px] leading-snug"><span className="font-medium text-white">{s.name}.</span> <span className="text-white/60">{s.what}</span></p>
                </li>
              ))}
            </ol>
            <p className="mt-3 rounded-lg bg-cyan-400/[0.06] px-3 py-2 text-[12.5px] text-cyan-100/85">{k.tip}</p>
            <p className="mt-2 flex flex-wrap gap-x-4 text-[11.5px] text-white/40">
              <a href={k.url} target="_blank" rel="noopener noreferrer" className="text-accent hover:underline">Official careers site ↗</a>
              {k.sources.map((s) => (
                <a key={s.url} href={s.url} target="_blank" rel="noopener noreferrer" className="hover:text-white/70 hover:underline">Source: {s.title}</a>
              ))}
              <span>Rounds change between drives: your invite is the final word.</span>
            </p>
          </>
        )}

        <div className={cn("mt-4 grid gap-2", tech ? "sm:grid-cols-3" : "sm:grid-cols-2")}>
          <Link href={mockTestHref(co)} className="rounded-xl border border-accent/35 bg-accent/[0.06] px-3.5 py-3 transition hover:border-accent/70">
            <span className="block text-[13.5px] font-semibold text-white">{k?.pattern ? `${co.name} pattern mock test` : `Mock test for ${co.name}`}</span>
            <span className="block text-[11.5px] text-white/55">{k?.pattern ? `${k.pattern.sections.reduce((n, x) => n + x.count, 0)} questions in ${k.pattern.sections.length} timed sections, like the real test` : "Aptitude in the common fresher-test mix"}</span>
          </Link>
          <Link href={interviewHref(co, role)} className="rounded-xl border border-violet-400/35 bg-violet-500/[0.07] px-3.5 py-3 transition hover:border-violet-400/70">
            <span className="block text-[13.5px] font-semibold text-white">Mock interview: {role}</span>
            <span className="block text-[11.5px] text-white/55">Asha asks {co.name}-style questions for this role</span>
          </Link>
          {tech && (
            <Link href={codingHref(co)} className="rounded-xl border border-cyan-400/35 bg-cyan-400/[0.06] px-3.5 py-3 transition hover:border-cyan-400/70">
              <span className="block text-[13.5px] font-semibold text-white">Coding practice</span>
              <span className="block text-[11.5px] text-white/55">{co.coding && !co.id.startsWith("x-") ? `Problems picked for ${co.name}’s level` : "Problems for a fresher coding round"}</span>
            </Link>
          )}
        </div>
        <p className="mt-3 text-[11.5px] leading-relaxed text-white/45">
          Mock test, interview and coding questions are <b className="text-white/70">company-style practice questions</b> written by StudentOS. They are not real past {co.name} questions.
        </p>
      </Card>

      <AskedQuestions co={co} role={role} />
    </>
  );
}

function AskedQuestions({ co, role }: { co: HubCompany; role: string }) {
  const [asked, setAsked] = useState<{ list: ReportedQuestion[]; loading: boolean; error: string }>({ list: [], loading: true, error: "" });
  const [onlyRole, setOnlyRole] = useState(false);
  const [form, setForm] = useState({ open: false, year: NOW, round: "Technical interview", role: "", question: "", busy: false, msg: "", error: "" });

  useEffect(() => {
    let live = true;
    setAsked({ list: [], loading: true, error: "" });
    setForm((f) => ({ ...f, open: false, msg: "", error: "" }));
    pyq<{ questions: ReportedQuestion[] }>({ action: "list", company: co.id })
      .then((j) => live && setAsked({ list: j.questions, loading: false, error: "" }))
      .catch((e) => live && setAsked({ list: [], loading: false, error: e instanceof Error ? e.message : "" }));
    return () => {
      live = false;
    };
  }, [co.id]);

  const word = role.toLowerCase().split(/[\s/–-]+/)[0];
  const list = onlyRole ? asked.list.filter((q) => q.role.toLowerCase().includes(word)) : asked.list;

  const send = async () => {
    setForm((f) => ({ ...f, busy: true, error: "", msg: "" }));
    try {
      await pyq({ action: "add", company: co.id, companyName: co.name, year: form.year, round: form.round, role: form.role.trim() || role, question: form.question });
      setForm((f) => ({ ...f, busy: false, open: false, question: "", msg: "Thank you! The StudentOS team will check it before other students see it." }));
    } catch (e) {
      setForm((f) => ({ ...f, busy: false, error: e instanceof Error ? e.message : "Something went wrong." }));
    }
  };

  return (
    <Card className="p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-[15px] font-semibold text-white">Asked in real {co.name} interviews</p>
          <p className="text-[12px] text-white/50">Reported by students from their own interviews, with role, round and year. Shown only after the StudentOS team checks them.</p>
        </div>
        {asked.list.length > 0 && (
          <label className="flex items-center gap-2 text-[12px] text-white/65">
            <input type="checkbox" checked={onlyRole} onChange={(e) => setOnlyRole(e.target.checked)} /> Only {role}
          </label>
        )}
      </div>

      {asked.loading ? (
        <p className="mt-4 text-[12.5px] text-white/45">Loading…</p>
      ) : asked.error ? (
        <p className="mt-4 text-[12.5px] text-white/50">{asked.error}</p>
      ) : list.length ? (
        <ul className="mt-4 space-y-2.5">
          {list.map((q) => (
            <li key={q.id} className="rounded-xl border border-white/[0.08] bg-white/[0.02] px-4 py-3">
              <p className="text-[13.5px] whitespace-pre-line text-white/90">{q.question}</p>
              <p className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11.5px] text-white/45">
                <span>{q.role || "Role not given"}</span>
                <span>{q.round}</span>
                <span>{q.year}</span>
                <span className="rounded-full bg-emerald-400/10 px-2 py-px text-emerald-300 ring-1 ring-emerald-400/25">Student-reported · checked by StudentOS team</span>
              </p>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-4 rounded-xl border border-dashed border-white/12 px-4 py-4 text-[12.5px] text-white/55">
          No checked questions for {co.name}{onlyRole ? ` (${role})` : ""} yet. Use the mock test and interview above, which are company-style practice. Were you interviewed at {co.name}? Add a question you were asked.
        </p>
      )}

      {form.msg && <p className="mt-3 text-[12.5px] text-emerald-300">{form.msg}</p>}
      {!form.open ? (
        <Button size="sm" className="mt-4" onClick={() => setForm((f) => ({ ...f, open: true, role: role, msg: "" }))}>
          + Add a question you were asked
        </Button>
      ) : (
        <div className="mt-4 space-y-2.5 rounded-xl border border-white/10 p-4">
          <div className="grid gap-2 sm:grid-cols-3">
            <input value={form.role} onChange={(e) => setForm((f) => ({ ...f, role: e.target.value.slice(0, 60) }))} aria-label="Role" placeholder="Role" className="h-9 rounded-lg border border-white/10 bg-white/[0.04] px-3 text-[13px] text-white outline-none focus:border-accent" />
            <select value={form.round} onChange={(e) => setForm((f) => ({ ...f, round: e.target.value }))} aria-label="Round" className="h-9 rounded-lg border border-white/10 bg-white/[0.04] px-2 text-[13px] text-white">
              {ROUNDS.map((r) => <option key={r} value={r} className="bg-raised">{r}</option>)}
            </select>
            <select value={form.year} onChange={(e) => setForm((f) => ({ ...f, year: Number(e.target.value) }))} aria-label="Year" className="h-9 rounded-lg border border-white/10 bg-white/[0.04] px-2 text-[13px] text-white">
              {YEARS.map((y) => <option key={y} value={y} className="bg-raised">{y}</option>)}
            </select>
          </div>
          <textarea value={form.question} onChange={(e) => setForm((f) => ({ ...f, question: e.target.value.slice(0, 2000) }))} rows={4} aria-label="The question" placeholder={`The question ${co.name} asked you, in your own words`} className="w-full rounded-lg border border-white/10 bg-white/[0.04] px-3 py-2 text-[13px] text-white outline-none focus:border-accent" />
          <p className="text-[11px] text-white/40">Only add questions you were asked yourself. Don’t copy from websites or paid papers. Other students see it only after our team checks it.</p>
          {form.error && <p className="text-[12px] text-rose-400">{form.error}</p>}
          <div className="flex justify-end gap-2">
            <Button size="sm" variant="ghost" onClick={() => setForm((f) => ({ ...f, open: false, error: "" }))}>Cancel</Button>
            <Button size="sm" variant="primary" disabled={form.busy || form.question.trim().length < 20} onClick={send}>{form.busy ? "Sending…" : "Send for checking"}</Button>
          </div>
        </div>
      )}
    </Card>
  );
}
