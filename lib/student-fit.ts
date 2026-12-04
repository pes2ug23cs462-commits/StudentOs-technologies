/* Which optional tools a student sees by default, from their education and goals.
   School and PU students get study and exam tools; coding shows only for students who
   study computer science; placement tools show for students working towards internships,
   jobs or placements. Students can turn any tool on or off in Settings → Study preferences.
   Turning a tool off only hides it: nothing the student saved is deleted. */

import { studiesTech } from "./courses";
import type { SetupData } from "./setup";

export type ToolKey = "placement" | "resume" | "coding" | "projects" | "examPrep";

export const TOOLS: { key: ToolKey; label: string; sub: string }[] = [
  { key: "placement", label: "Placement", sub: "Campus drives, company prep, mock interviews and readiness score" },
  { key: "resume", label: "Resume Creator", sub: "Build and score your resume" },
  { key: "coding", label: "Coding practice", sub: "Coding problems in Python, Java, C++ and JavaScript" },
  { key: "projects", label: "Projects & Experience", sub: "Log projects, internships and work" },
  { key: "examPrep", label: "Exam Prep", sub: "Chapters, notes and practice for board and entrance exams" },
];

/** Working towards an internship, job or placement. */
export function wantsCareer(s: SetupData | undefined) {
  if (!s) return false;
  const a = s.academic;
  if (a.type === "school") return false;
  if (a.type === "professional") return true;
  if (s.goals.primary === "career") return true;
  if (s.goals.opportunities.some((o) => /intern|job|placement|freelanc/i.test(o))) return true;
  if (s.assessment.q1 === "internship") return true;
  return /^(3rd|4th)/.test(a.year) || /\b(final|last)\b/i.test(a.year);
}

/** `joined`: the student has joined their college on StudentOS, so campus drives come to them. */
export function recommendedTools(s: SetupData | undefined, joined = false): Record<ToolKey, boolean> {
  const a = s?.academic;
  if (!a?.type) return { placement: true, resume: true, coding: true, projects: true, examPrep: false };
  const tech = studiesTech(a);
  if (a?.type === "school") return { placement: false, resume: false, coding: tech, projects: tech, examPrep: true };
  const career = wantsCareer(s) || joined;
  return { placement: career, resume: career, coding: tech, projects: tech || career || !!s?.goals.interests.includes("projects"), examPrep: false };
}

/** School students can't turn on placement or resume tools; everyone else can turn on anything. */
export function canUse(s: SetupData | undefined, key: ToolKey) {
  if (s?.academic.type === "school") return key !== "placement" && key !== "resume";
  return key !== "examPrep";
}

/** What this student sees: the recommendation, changed by any choice they made in settings. */
export function toolsFor(s: SetupData | undefined, joined = false): Record<ToolKey, boolean> {
  const rec = recommendedTools(s, joined);
  const out = { ...rec };
  for (const t of TOOLS) {
    const pick = s?.tools?.[t.key];
    if (typeof pick === "boolean") out[t.key] = pick && canUse(s, t.key);
    else out[t.key] = rec[t.key] && canUse(s, t.key);
  }
  return out;
}
