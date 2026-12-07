"use client";

/* Coding practice progress: a year of daily activity (like LeetCode's), streaks,
   and the 10 / 30 / 50 problem milestones with their certificates. */

import Link from "next/link";
import { useMemo } from "react";
import { TrophyIcon, CheckIcon, FlameIcon, LockIcon } from "@/components/ui/icons";
import { MILESTONES, dayKey, ownSolved, solvesByDay, streaks } from "@/lib/coding/milestones";
import type { CodingState } from "@/lib/coding/types";
import { cn } from "@/lib/utils";

const WEEKS = 53;
const tone = (n: number) => (n <= 0 ? "bg-white/[0.06]" : n === 1 ? "bg-emerald-500/35" : n === 2 ? "bg-emerald-500/60" : n <= 4 ? "bg-emerald-400/80" : "bg-emerald-300");

/** The activity calendar: one square per day for the last year, darker = more solved. */
export function CodingActivity({ coding }: { coding: CodingState }) {
  const days = useMemo(() => solvesByDay(coding), [coding]);
  const st = useMemo(() => streaks(coding), [coding]);
  const { cols, months, year } = useMemo(() => {
    const today = new Date();
    today.setHours(12, 0, 0, 0);
    const start = new Date(today);
    start.setDate(start.getDate() - today.getDay() - (WEEKS - 1) * 7); // a Sunday, 53 weeks back
    const cols: { key: string; n: number; future: boolean; date: Date }[][] = [];
    const months: { col: number; label: string }[] = [];
    let year = 0;
    for (let w = 0; w < WEEKS; w++) {
      const col = [];
      for (let d = 0; d < 7; d++) {
        const date = new Date(start);
        date.setDate(start.getDate() + w * 7 + d);
        const key = dayKey(date);
        const n = days.get(key) ?? 0;
        const future = date > today;
        if (!future) year += n;
        if (date.getDate() === 1) months.push({ col: w, label: date.toLocaleDateString("en-IN", { month: "short" }) });
        col.push({ key, n, future, date });
      }
      cols.push(col);
    }
    return { cols, months, year };
  }, [days]);

  return (
    <div className="depth rounded-xl border border-white/[0.07] bg-white/[0.025] p-4">
      <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2">
        <p className="text-[13.5px] text-white/70">
          <b className="text-[16px] text-white">{year}</b> accepted solutions in the past year
        </p>
        <div className="flex flex-wrap gap-x-5 gap-y-1 text-[12.5px] text-white/55">
          <span>
            Active days <b className="text-white">{st.activeDays}</b>
          </span>
          <span>
            Max streak <b className="text-white">{st.longest}</b>
          </span>
          <span className={cn("flex items-center gap-1", st.current ? "text-amber-300" : "")}>
            <FlameIcon size={13} /> Current streak <b className={st.current ? "text-amber-200" : "text-white"}>{st.current}</b>
          </span>
        </div>
      </div>
      <div className="mt-3 overflow-x-auto pb-1">
        <div className="relative inline-block min-w-full">
          <div className="relative mb-1 h-4 text-[10.5px] text-white/40">
            {months.map((m) => (
              <span key={`${m.col}${m.label}`} className="absolute" style={{ left: m.col * 14 }}>
                {m.label}
              </span>
            ))}
          </div>
          <div className="flex gap-[3px]" role="img" aria-label={`${year} accepted solutions in the past year, current streak ${st.current} days`}>
            {cols.map((col, i) => (
              <div key={i} className="flex flex-col gap-[3px]">
                {col.map((d) => (
                  <span
                    key={d.key}
                    title={d.future ? undefined : `${d.n || "No"} problem${d.n === 1 ? "" : "s"} solved · ${d.date.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}`}
                    className={cn("h-[11px] w-[11px] rounded-[2px]", d.future ? "bg-transparent" : tone(d.n))}
                  />
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>
      <div className="mt-2 flex items-center justify-end gap-1 text-[10.5px] text-white/40">
        Less {[0, 1, 2, 3, 5].map((n) => <span key={n} className={cn("h-[10px] w-[10px] rounded-[2px]", tone(n))} />)} More
      </div>
    </div>
  );
}

/** 10, 30 and 50 problems: progress, badges, and the two certificates. */
export function CodingMilestones({ coding, available }: { coding: CodingState; available?: number }) {
  const total = ownSolved(coding).length;
  const next = MILESTONES.find((m) => total < m.need);
  return (
    <div className="depth rounded-xl border border-white/[0.07] bg-white/[0.025] p-4">
      <div className="flex items-center justify-between">
        <p className="text-[13.5px] font-semibold text-white">Milestones</p>
        {next && <p className="text-[11.5px] text-white/45">{next.need - total} more to {next.cert ? "your certificate" : "the next badge"}</p>}
      </div>
      <div className="mt-3 space-y-3">
        {MILESTONES.map((m) => {
          const done = total >= m.need;
          const cert = m.cert && coding.certs?.[m.id as "foundation" | "advanced"];
          return (
            <div key={m.id} className={cn("rounded-lg border p-3", done ? "border-emerald-400/30 bg-emerald-400/[0.05]" : "border-white/[0.07]")}>
              <div className="flex items-center gap-2.5">
                <span className={cn("flex h-8 w-8 shrink-0 items-center justify-center rounded-lg", done ? "bg-emerald-400/20 text-emerald-300" : "bg-white/[0.05] text-white/40")}>
                  {done ? m.cert ? <TrophyIcon size={15} /> : <CheckIcon size={15} /> : <LockIcon size={14} />}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-[13px] font-semibold text-white">
                    {m.need} problems {m.cert && <span className="font-normal text-white/50">· {m.cert.course.replace("Coding Practice – ", "")} certificate</span>}
                  </p>
                  <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-white/[0.07]">
                    <div className={cn("h-full rounded-full", done ? "bg-emerald-400" : "bg-accent")} style={{ width: `${Math.min(100, (total / m.need) * 100)}%` }} />
                  </div>
                </div>
                <span className="text-[11.5px] text-white/50 tabular-nums">
                  {Math.min(total, m.need)}/{m.need}
                </span>
              </div>
              {m.cert && done && (
                <Link href={`/code/certificate/${m.id}`} className="mt-2.5 flex h-8 items-center justify-center rounded-lg bg-accent text-[12.5px] font-semibold text-black">
                  {cert ? "View certificate" : "Get your certificate"}
                </Link>
              )}
            </div>
          );
        })}
      </div>
      {next && available !== undefined && available < next.need && (
        <p className="mt-3 rounded-lg bg-white/[0.04] px-2.5 py-2 text-[11.5px] leading-snug text-white/60">Your set has {available} problems. For more, use “New problem for me” below or a company’s practice set.</p>
      )}
      <p className="mt-3 text-[11px] leading-snug text-white/40">Only problems you solved yourself count: at most 50% of the code from AI.</p>
    </div>
  );
}
