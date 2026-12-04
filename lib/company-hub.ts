/* "Prepare for a company": one list of every company a student can prepare for, with the
   roles we suggest for its sector and how to practise.

   What we claim and what we don't:
   · A test pattern is shown only for companies whose fresher test we checked against
     public guides (lib/placement-prep.ts, with sources). Everyone else gets the common
     fresher-test mix, said so on the page.
   · Mock test, interview and coding questions are StudentOS practice questions in the
     company's style, never presented as real past questions.
   · "Asked in real interviews" shows only questions students reported from their own
     interviews, with company, role, year and round, after the StudentOS team checked them
     (POST /api/pyq). They are labelled as student-reported. */

import { CODING_COMPANIES, OTHER_SECTOR_COMPANIES, type Sector } from "./coding/companies";
import { COMPANIES, type Company } from "./placement-prep";

export type { Sector };

export interface HubCompany {
  id: string;
  name: string;
  website: string;
  sector: Sector;
  /** has a company-wise coding set on /code/company */
  coding: boolean;
  /** checked hiring steps, pattern mock and interview notes, when we have them */
  known?: Company;
}

/** Our ids in the hiring-steps list differ for one company. */
const KNOWN_ID: Record<string, string> = { techm: "techmahindra" };
const SECTOR_OF: Record<string, Sector> = { deloitte: "Consulting & audit", ey: "Consulting & audit", kpmg: "Consulting & audit" };

export const HUB: HubCompany[] = [
  ...CODING_COMPANIES.map((c) => ({
    id: c.id,
    name: c.name,
    website: c.website,
    sector: SECTOR_OF[c.id] ?? (c.kind === "Service" ? "IT services" : "Product / tech"),
    coding: true,
    known: COMPANIES.find((k) => k.id === (KNOWN_ID[c.id] ?? c.id)),
  })),
  ...OTHER_SECTOR_COMPANIES.map((c) => ({ ...c, coding: false })),
];

export const SECTORS: Sector[] = ["IT services", "Product / tech", "Core engineering", "Banking & finance", "Consulting & audit", "FMCG & business"];

export const hubCompany = (id: string) => HUB.find((c) => c.id === id || c.known?.id === id);

/** A company the student typed that isn't in our list. */
export function otherCompany(name: string, sector: Sector = "IT services"): HubCompany {
  const clean = name.replace(/\s+/g, " ").trim().slice(0, 40);
  const slug = clean.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40) || "company";
  return { id: `x-${slug}`, name: clean, website: "", sector, coding: sector === "IT services" || sector === "Product / tech" };
}

/** Roles freshers commonly apply for in each sector (a starting list; the student can type their own). */
export const ROLES: Record<Sector, string[]> = {
  "IT services": ["Software Engineer", "Systems Engineer", "Data Analyst", "Testing / QA Engineer", "Technical Support", "Business Analyst"],
  "Product / tech": ["Software Engineer (SDE)", "Data Analyst", "Data Scientist", "Business / Product Analyst", "Support Engineer", "Operations Analyst"],
  "Core engineering": ["Graduate Engineer Trainee – Mechanical", "Graduate Engineer Trainee – Electrical", "Graduate Engineer Trainee – Electronics", "Design Engineer", "Quality / Production Engineer", "Embedded Software Engineer"],
  "Banking & finance": ["Relationship Manager / Sales", "Credit / Risk Analyst", "Operations Executive", "Financial Analyst", "Assistant Manager", "Software Engineer"],
  "Consulting & audit": ["Audit Associate", "Tax Associate", "Consulting Analyst", "Risk / Cyber Analyst", "Data Analyst", "Software Engineer"],
  "FMCG & business": ["Sales / Business Development Trainee", "Management Trainee", "Marketing Executive", "Supply Chain Executive", "HR Executive", "Finance Executive"],
};

/** Roles where a coding round is common. */
export const isTechRole = (role: string) => /software|sde|developer|data scien|embedded|systems engineer|testing|\bqa\b|cyber|support engineer/i.test(role);

/** What interviews in this sector commonly cover, for Asha's company-style mock. General, not company-specific. */
const SECTOR_HOW: Record<Sector, string> = {
  "IT services": "Fresher interviews at IT services companies commonly cover your projects, one programming language and OOP, DBMS and SQL basics, a short coding or logic question, and HR questions on relocation, shifts and teamwork.",
  "Product / tech": "Product-company fresher interviews commonly focus on problem solving with data structures and algorithms, explaining your approach and its complexity, your projects in depth, and behavioural questions about ownership and learning.",
  "Core engineering": "Core engineering fresher interviews commonly cover the fundamentals of your branch, your final-year project, practical situations on the shop floor or site, safety and quality basics, and HR questions on relocation and shifts.",
  "Banking & finance": "Bank and finance fresher interviews commonly cover banking and finance basics, the economy in the news, quick numerical reasoning, customer-handling and sales situations, and why you want to work in banking.",
  "Consulting & audit": "Consulting and audit fresher interviews commonly cover accounting or technical basics for the role, a simple case or estimation question, Excel and analytical thinking, clear communication, and why consulting.",
  "FMCG & business": "Management trainee and sales interviews commonly cover the company's products and market, a sales or situational role-play, simple numbers like margins and targets, leadership examples from college, and fit with the role.",
};

/** The style note Asha uses for a company-style mock interview. */
export function interviewStyle(c: HubCompany, role: string) {
  const known = c.known?.interview;
  if (known && (isTechRole(role) || role.toLowerCase().includes(known.role.toLowerCase().split(" ")[0]))) return known.how;
  return `Role: ${role}. ${SECTOR_HOW[c.sector]}`;
}

export const mockTestHref = (c: HubCompany) => (c.known?.pattern ? `/placement?tab=aptitude&company=${c.known.id}` : `/placement?tab=aptitude&mock=1&for=${encodeURIComponent(c.name)}`);
export const interviewHref = (c: HubCompany, role: string) => `/interview?company=${encodeURIComponent(c.id)}&role=${encodeURIComponent(role)}${c.id.startsWith("x-") ? `&name=${encodeURIComponent(c.name)}&sector=${encodeURIComponent(c.sector)}` : ""}`;
export const codingHref = (c: HubCompany) => (c.coding && !c.id.startsWith("x-") ? `/code/company?c=${c.id}` : "/code/company");
