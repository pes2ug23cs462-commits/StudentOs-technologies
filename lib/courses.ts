/* Courses a student can pick in setup, each with the specializations that belong to it,
   and the subjects for each Class 11–12 stream. The course picker filters this list as
   the student types; anything missing can still be typed in as "Other".

   `tech` marks courses or specializations where coding is part of the course, so the
   assessment and the sidebar can offer coding to those students and not to others. */

export interface CourseInfo {
  name: string;
  /** Broad field, saved as academic.field. */
  field: string;
  /** Other spellings the search should match. */
  aliases?: string[];
  specs: string[];
  /** Coding is part of the whole course (BCA, MCA). */
  tech?: boolean;
}

const ENGG_SPECS = [
  "Computer Science & Engineering",
  "Information Science & Engineering",
  "Artificial Intelligence & Machine Learning",
  "Data Science",
  "Cyber Security",
  "Electronics & Communication",
  "Electrical & Electronics",
  "Mechanical Engineering",
  "Civil Engineering",
  "Chemical Engineering",
  "Biotechnology",
  "Aeronautical / Aerospace",
  "Automobile Engineering",
  "Robotics & Automation",
  "Industrial / Production",
  "Instrumentation",
  "Mechatronics",
];
const MBA_SPECS = ["Finance", "Marketing", "Human Resources", "Business Analytics", "Operations", "International Business", "Information Technology", "Healthcare Management"];
const DIPLOMA_SPECS = ["Computer Science", "Electronics & Communication", "Electrical", "Mechanical", "Civil", "Automobile", "Chemical", "Pharmacy"];

export const COURSE_CATALOG: CourseInfo[] = [
  { name: "B.E.", field: "Engineering & Technology", aliases: ["BE", "Bachelor of Engineering", "engineering"], specs: ENGG_SPECS },
  { name: "B.Tech", field: "Engineering & Technology", aliases: ["BTech", "Bachelor of Technology", "engineering"], specs: ENGG_SPECS },
  { name: "BCA", field: "Engineering & Technology", aliases: ["Bachelor of Computer Applications"], specs: ["General", "Data Science", "Cloud Computing", "Cyber Security", "AI & ML"], tech: true },
  { name: "B.Sc", field: "Science", aliases: ["BSc", "Bachelor of Science"], specs: ["Computer Science", "Physics", "Chemistry", "Mathematics", "PCM", "PMCs (Physics, Maths, Computer Science)", "CBZ (Chemistry, Botany, Zoology)", "Biotechnology", "Microbiology", "Biochemistry", "Statistics", "Electronics", "Data Science", "Agriculture", "Forensic Science", "Nutrition & Dietetics", "Psychology"] },
  { name: "B.Com", field: "Commerce", aliases: ["BCom", "Bachelor of Commerce"], specs: ["General", "Accounting & Finance", "Banking & Insurance", "Taxation", "Computer Applications", "Business Analytics", "International Business", "Professional (with CA / CMA / ACCA)"] },
  { name: "BBA", field: "Management", aliases: ["BBM", "Bachelor of Business Administration"], specs: ["General", "Finance", "Marketing", "Human Resources", "Business Analytics", "Aviation", "Logistics", "Entrepreneurship"] },
  { name: "B.A.", field: "Arts & Humanities", aliases: ["BA", "Bachelor of Arts"], specs: ["English", "History", "Economics", "Political Science", "Psychology", "Sociology", "Journalism & Mass Communication", "Kannada", "Hindi", "Geography", "Public Administration", "Philosophy", "Education"] },
  { name: "BMS", field: "Management", aliases: ["Bachelor of Management Studies"], specs: ["General", "Finance", "Marketing", "Human Resources"] },
  { name: "B.Voc", field: "Other", aliases: ["BVoc", "Vocational"], specs: ["Software Development", "Retail", "Healthcare", "Tourism", "Media"] },
  { name: "B.Arch", field: "Design", aliases: ["Architecture"], specs: ["Architecture"] },
  { name: "B.Des", field: "Design", aliases: ["Design", "Bachelor of Design"], specs: ["UI / UX", "Communication Design", "Fashion Design", "Interior Design", "Product Design", "Animation"] },
  { name: "BFA", field: "Design", aliases: ["Fine Arts"], specs: ["Painting", "Applied Art", "Sculpture", "Photography"] },
  { name: "LLB", field: "Law", aliases: ["Law"], specs: ["General"] },
  { name: "BA LLB / BBA LLB", field: "Law", aliases: ["Integrated law", "5 year law"], specs: ["General", "Corporate Law", "Criminal Law"] },
  { name: "MBBS", field: "Medicine & Health", aliases: ["Medicine", "Doctor"], specs: ["General"] },
  { name: "BDS", field: "Medicine & Health", aliases: ["Dental"], specs: ["General"] },
  { name: "BAMS / BHMS / BUMS", field: "Medicine & Health", aliases: ["Ayurveda", "Homeopathy", "AYUSH"], specs: ["Ayurveda", "Homeopathy", "Unani"] },
  { name: "B.Pharm", field: "Medicine & Health", aliases: ["BPharm", "Pharmacy"], specs: ["General"] },
  { name: "Pharm.D", field: "Medicine & Health", aliases: ["PharmD"], specs: ["General"] },
  { name: "B.Sc Nursing", field: "Medicine & Health", aliases: ["Nursing", "GNM"], specs: ["General"] },
  { name: "BPT", field: "Medicine & Health", aliases: ["Physiotherapy"], specs: ["General"] },
  { name: "B.Sc Allied Health", field: "Medicine & Health", aliases: ["Paramedical", "Medical Lab Technology", "BMLT"], specs: ["Medical Lab Technology", "Radiology", "Operation Theatre", "Optometry", "Cardiac Care"] },
  { name: "BHM", field: "Management", aliases: ["Hotel Management", "Hospitality"], specs: ["Hotel Management", "Culinary Arts", "Tourism"] },
  { name: "B.Ed", field: "Arts & Humanities", aliases: ["BEd", "Education", "Teaching"], specs: ["General"] },
  { name: "BSW", field: "Arts & Humanities", aliases: ["Social Work"], specs: ["General"] },
  { name: "Diploma / Polytechnic", field: "Engineering & Technology", aliases: ["Diploma", "Polytechnic"], specs: DIPLOMA_SPECS },
  { name: "ITI", field: "Engineering & Technology", aliases: ["Industrial Training"], specs: ["Electrician", "Fitter", "Welder", "COPA (Computer Operator)", "Mechanic"] },
  { name: "M.Tech", field: "Engineering & Technology", aliases: ["MTech", "M.E.", "ME", "Master of Technology"], specs: ENGG_SPECS },
  { name: "MCA", field: "Engineering & Technology", aliases: ["Master of Computer Applications"], specs: ["General", "Data Science", "Cloud Computing", "Cyber Security", "AI & ML"], tech: true },
  { name: "M.Sc", field: "Science", aliases: ["MSc", "Master of Science"], specs: ["Computer Science", "Physics", "Chemistry", "Mathematics", "Biotechnology", "Microbiology", "Statistics", "Data Science", "Psychology"] },
  { name: "MBA / PGDM", field: "Management", aliases: ["MBA", "PGDM", "Master of Business Administration"], specs: MBA_SPECS },
  { name: "M.Com", field: "Commerce", aliases: ["MCom"], specs: ["General", "Accounting & Finance", "Banking", "Taxation"] },
  { name: "M.A.", field: "Arts & Humanities", aliases: ["MA", "Master of Arts"], specs: ["English", "History", "Economics", "Political Science", "Psychology", "Sociology", "Journalism & Mass Communication"] },
  { name: "LLM", field: "Law", specs: ["General"] },
  { name: "MD / MS", field: "Medicine & Health", aliases: ["Post graduate medicine"], specs: ["General"] },
  { name: "M.Pharm", field: "Medicine & Health", specs: ["General"] },
  { name: "PhD", field: "Science", aliases: ["Doctorate", "Research"], specs: [] },
  { name: "CA / CMA / CS", field: "Commerce", aliases: ["Chartered Accountancy", "Company Secretary", "ACCA"], specs: ["CA Foundation", "CA Inter", "CA Final", "CMA", "CS", "ACCA"] },
];

/** For working professionals and other learners: school levels come before degrees. */
export const QUALIFICATION_CATALOG: CourseInfo[] = [
  { name: "Class 10 / SSLC", field: "Other", aliases: ["10th", "SSLC"], specs: [] },
  { name: "Class 12 / PUC", field: "Other", aliases: ["12th", "PUC", "Intermediate", "HSC"], specs: [] },
  ...COURSE_CATALOG,
];

export const courseInfo = (name: string, list: CourseInfo[] = QUALIFICATION_CATALOG) => list.find((c) => c.name === name);

/** Old saved values ("B.Tech", "MBA") still find their course. */
export function findCourse(name: string): CourseInfo | undefined {
  const n = name.trim().toLowerCase();
  if (!n) return undefined;
  return QUALIFICATION_CATALOG.find((c) => c.name.toLowerCase() === n || c.aliases?.some((a) => a.toLowerCase() === n));
}

/** Matches for what the student typed: names that start with it first, then any word that does,
    then aliases, then anything containing it. Dots and spaces are ignored ("btech" finds "B.Tech"). */
export function filterOptions<T extends { name: string; aliases?: string[] }>(options: T[], query: string): T[] {
  const norm = (s: string) => s.toLowerCase().replace(/[.\s/()-]+/g, "");
  const q = norm(query);
  if (!q) return options;
  const rank = (o: { name: string; aliases?: string[] }) => {
    const n = norm(o.name);
    if (n.startsWith(q)) return 0;
    if (o.name.toLowerCase().split(/[\s/,()&-]+/).some((w) => norm(w).startsWith(q))) return 1;
    if (o.aliases?.some((a) => norm(a).startsWith(q))) return 2;
    if (n.includes(q) || o.aliases?.some((a) => norm(a).includes(q))) return 3;
    return 9;
  };
  return options
    .map((o, i) => ({ o, r: rank(o), i }))
    .filter((x) => x.r < 9)
    .sort((a, b) => a.r - b.r || a.i - b.i)
    .map((x) => x.o);
}

/* ---------- Class 11–12 streams and subjects ---------- */
export const SCHOOL_STREAMS = [
  "Science (PCM)",
  "Science (PCB)",
  "Science (PCMB)",
  "Science (PCMC – Computer Science)",
  "Commerce",
  "Commerce (with Computer Science)",
  "Arts / Humanities",
  "Not chosen yet",
];

export function streamSubjects(stream: string): { all: string[]; core: string[] } {
  const langs = ["English", "Kannada", "Hindi", "Sanskrit"];
  if (/PCMC/.test(stream)) return { core: ["Physics", "Chemistry", "Maths", "Computer Science"], all: ["Physics", "Chemistry", "Maths", "Computer Science", "Electronics", ...langs] };
  if (/PCMB/.test(stream)) return { core: ["Physics", "Chemistry", "Maths", "Biology"], all: ["Physics", "Chemistry", "Maths", "Biology", ...langs] };
  if (/PCM/.test(stream)) return { core: ["Physics", "Chemistry", "Maths"], all: ["Physics", "Chemistry", "Maths", "Electronics", "Statistics", ...langs] };
  if (/PCB/.test(stream)) return { core: ["Physics", "Chemistry", "Biology"], all: ["Physics", "Chemistry", "Biology", "Psychology", ...langs] };
  if (/Commerce/.test(stream)) {
    const cs = /Computer/.test(stream);
    return { core: ["Accountancy", "Business Studies", "Economics", ...(cs ? ["Computer Science"] : [])], all: ["Accountancy", "Business Studies", "Economics", "Statistics", "Maths", "Computer Science", ...langs] };
  }
  if (/Arts/.test(stream)) return { core: ["History", "Political Science", "Economics"], all: ["History", "Political Science", "Economics", "Sociology", "Geography", "Psychology", "Education", ...langs] };
  return { core: [], all: [] };
}

/* ---------- Coding fit ---------- */
const TECH_WORDS = /\b(computer|software|information (science|technology)|\bit\b|artificial intelligence|machine learning|ai ?& ?ml|data science|cyber|cloud|electronics|coding|programming|mca|bca|copa)\b/i;

/** Whether coding is part of what this student studies (course, specialization, stream or subjects). */
export function studiesTech(a: { type: string; course: string; field: string; specialization: string } | undefined): boolean {
  if (!a) return false;
  if (a.type === "school") return /Computer/.test(a.field) || /Computer Science/.test(a.specialization);
  const c = findCourse(a.course);
  if (c?.tech) return true;
  return TECH_WORDS.test(a.specialization) || (!c && TECH_WORDS.test(a.course));
}
