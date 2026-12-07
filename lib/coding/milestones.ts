/* Coding practice: daily activity, streaks and milestone certificates.
   Plain functions (no React), so the server checks a certificate with the same rules. */

import { AI_LIMIT, type CodingState, type Lang, type Level } from "./types";

/** Problems solved with at most AI_LIMIT% of the code from AI (the same rule that marks them solved). */
export const ownSolved = (c: Pick<CodingState, "solved">) => Object.entries(c.solved ?? {}).filter(([, s]) => s && typeof s.at === "number" && (s.ai ?? 0) <= AI_LIMIT);

export type MilestoneId = "first10" | "foundation" | "advanced";
export interface Milestone {
  id: MilestoneId;
  need: number;
  title: string;
  /** certificates come with the 30 and 50 milestones */
  cert?: { course: string; level: string };
}
export const MILESTONES: Milestone[] = [
  { id: "first10", need: 10, title: "10 problems" },
  { id: "foundation", need: 30, title: "Foundation", cert: { course: "Coding Practice – Foundation", level: "Foundation" } },
  { id: "advanced", need: 50, title: "Advanced", cert: { course: "Coding Practice – Advanced", level: "Advanced" } },
];
export const milestone = (id: string) => MILESTONES.find((m) => m.id === id && m.cert);

/** "2026-12-07" in the student's local time */
export const dayKey = (t: number | Date) => {
  const d = new Date(t);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};

/** problems solved per day: the day log, plus each problem's last solve (for solves made before the log existed) */
export function solvesByDay(c: Pick<CodingState, "solved" | "days">): Map<string, number> {
  const m = new Map<string, number>();
  for (const [, s] of ownSolved(c)) m.set(dayKey(s.at), (m.get(dayKey(s.at)) ?? 0) + 1);
  for (const [k, n] of Object.entries(c.days ?? {})) m.set(k, Math.max(m.get(k) ?? 0, n));
  return m;
}

/** current streak (today or yesterday counts), longest streak, active days */
export function streaks(c: Pick<CodingState, "solved" | "days">) {
  const days = solvesByDay(c);
  const d = new Date();
  if (!days.has(dayKey(d))) d.setDate(d.getDate() - 1);
  let current = 0;
  while (days.has(dayKey(d))) {
    current++;
    d.setDate(d.getDate() - 1);
  }
  const sorted = [...days.keys()].sort();
  let longest = 0;
  let run = 0;
  let prev = "";
  for (const k of sorted) {
    const p = new Date(`${k}T12:00:00`);
    p.setDate(p.getDate() - 1);
    run = prev === dayKey(p) ? run + 1 : 1;
    longest = Math.max(longest, run);
    prev = k;
  }
  return { current, longest, activeDays: days.size };
}

/** what a certificate says: how many, by level, in which languages */
export function codingStats(c: Pick<CodingState, "solved">, levelOf: (id: string) => Level | undefined) {
  const own = ownSolved(c);
  const by: Record<Level, number> = { Easy: 0, Medium: 0, Hard: 0 };
  const langs = new Set<Lang>();
  for (const [id, s] of own) {
    const l = levelOf(id);
    if (l) by[l]++;
    if (s.lang) langs.add(s.lang);
  }
  return { total: own.length, by, langs: [...langs] };
}
