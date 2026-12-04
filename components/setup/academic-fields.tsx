"use client";

/* The education fields, shared by setup step 1 and Settings → Profile → Education.
   Course is a searchable list; the branch / specialization choices follow the course and
   reset when the course changes; Class 11–12 students pick a stream and then its subjects. */

import { ChoicePill, ErrorText, FieldLabel, IconInput, IconSelect } from "@/components/setup/fields";
import { ChipPicker, SearchSelect } from "@/components/setup/search-select";
import { COURSE_CATALOG, QUALIFICATION_CATALOG, findCourse, streamSubjects } from "@/lib/courses";
import { COLLEGE_SUGGESTIONS, FIELDS, academicForm, graduationYears, type SetupData } from "@/lib/setup";

type Academic = SetupData["academic"];

export type AcademicErrors = Partial<Record<"college" | "course" | "year" | "specialization", string>>;

export function academicErrors(a: Academic): AcademicErrors {
  const form = academicForm(a.type);
  return {
    college: form.place.required && !a.college.trim() ? `Enter your ${form.place.label.split(" /")[0].toLowerCase()}.` : "",
    course: form.course?.required && !a.course ? `Choose your ${form.course.label.toLowerCase()}.` : "",
    year: !a.year ? `Choose: ${form.year.label.replace("?", "").toLowerCase()}.` : "",
    specialization: form.specialization?.required && !a.specialization.trim() ? `Enter your ${form.specialization.label.toLowerCase()}.` : "",
  };
}

export function AcademicFields({ a, set, tried, idPrefix = "ac" }: { a: Academic; set: (p: Partial<Academic>) => void; tried: boolean; idPrefix?: string }) {
  const form = academicForm(a.type);
  const errors = academicErrors(a);
  const school = a.type === "school";
  const senior = school && (a.year === "Class 11" || a.year === "Class 12");
  const catalog = a.type === "college" ? COURSE_CATALOG : QUALIFICATION_CATALOG;
  const course = findCourse(a.course);
  // Course not in our list: the student says which broad field it is in
  const askField = !school && !!a.course && !course;
  const subjects = senior ? streamSubjects(a.field) : null;
  const picked = a.specialization ? a.specialization.split(", ").filter(Boolean) : [];

  const pickCourse = (name: string) => {
    if (name === a.course) return;
    const c = findCourse(name);
    // a new course brings its own branches: clear the old one
    set({ course: name, field: c ? c.field : "", specialization: a.type === "college" ? "" : a.specialization });
  };
  const pickStream = (field: string) => {
    if (field === a.field) return;
    set({ field, specialization: streamSubjects(field).core.join(", ") });
  };

  return (
    <>
      <div className="grid gap-x-8 gap-y-7 md:grid-cols-2">
        <section>
          <FieldLabel required={form.place.required} optional={!form.place.required}>
            {form.place.label}
          </FieldLabel>
          <IconInput
            icon={form.place.suggest ? "search" : a.type === "professional" ? "briefcase" : "book"}
            list={form.place.suggest ? `${idPrefix}-college-list` : undefined}
            value={a.college}
            onChange={(e) => set({ college: e.target.value })}
            placeholder={form.place.placeholder}
            invalid={tried && !!errors.college}
            aria-label="College or university name"
          />
          {form.place.suggest && (
            <datalist id={`${idPrefix}-college-list`}>
              {COLLEGE_SUGGESTIONS.map((c) => (
                <option key={c} value={c} />
              ))}
            </datalist>
          )}
          {tried && <ErrorText>{errors.college}</ErrorText>}
        </section>

        {form.course && (
          <section>
            <FieldLabel required={form.course.required} optional={!form.course.required}>
              {form.course.label}
            </FieldLabel>
            {school ? (
              <IconSelect icon="cap" value={a.course} onChange={(course) => set({ course })} placeholder={form.course.placeholder} options={form.course.options} invalid={tried && !!errors.course} />
            ) : (
              <SearchSelect
                icon="cap"
                label={form.course.label}
                value={a.course}
                onChange={pickCourse}
                options={catalog.map((c) => ({ name: c.name, aliases: c.aliases, hint: c.field === "Other" ? "" : c.field }))}
                placeholder={a.type === "college" ? "Type to search, e.g. B.Com, B.E., BCA" : form.course.placeholder}
                invalid={tried && !!errors.course}
              />
            )}
            {tried && <ErrorText>{errors.course}</ErrorText>}
          </section>
        )}

        <section className={school ? "md:col-span-2" : undefined}>
          <FieldLabel required>{form.year.label}</FieldLabel>
          <div className="flex flex-wrap gap-2" role="radiogroup">
            {form.year.options.map((y) => (
              <ChoicePill key={y} selected={a.year === y} onClick={() => set({ year: y })} className="min-w-[76px]">
                {y}
              </ChoicePill>
            ))}
          </div>
          {tried && <ErrorText>{errors.year}</ErrorText>}
        </section>

        {/* School: stream for Class 11–12. Others: the broad field, only when the course isn't in our list */}
        {form.field && (senior || (!school && (askField || a.type !== "college"))) && (
          <section>
            <FieldLabel optional>{form.field.label}</FieldLabel>
            <IconSelect icon="book" value={a.field} onChange={school ? pickStream : (field) => set({ field })} placeholder={form.field.placeholder} options={school ? form.field.options : a.type === "college" ? FIELDS : form.field.options} />
          </section>
        )}
      </div>

      {senior && subjects && subjects.all.length > 0 && (
        <section className="mt-7">
          <FieldLabel optional sub="Your stream’s main subjects are picked. Change them if yours are different.">
            Your subjects
          </FieldLabel>
          <ChipPicker options={subjects.all} value={picked} onChange={(v) => set({ specialization: v.join(", ") })} />
        </section>
      )}

      {((form.specialization && !school) || form.graduation) && (
        <>
          <hr className="my-8 border-white/[0.08]" />
          <div className="grid gap-x-8 gap-y-7 md:grid-cols-2">
            {form.specialization && !school && (
              <section>
                <FieldLabel required={form.specialization.required} optional={!form.specialization.required}>
                  {form.specialization.label}
                </FieldLabel>
                {a.type === "college" && course?.specs.length ? (
                  <SearchSelect
                    key={course.name}
                    icon="grid"
                    label={form.specialization.label}
                    value={a.specialization}
                    onChange={(specialization) => set({ specialization })}
                    options={course.specs.map((name) => ({ name }))}
                    placeholder={`Search ${course.name} branches, or type yours`}
                    invalid={tried && !!errors.specialization}
                  />
                ) : (
                  <IconInput icon="grid" value={a.specialization} onChange={(e) => set({ specialization: e.target.value })} placeholder={a.type === "college" && !a.course ? "Choose your course first" : form.specialization.placeholder} disabled={a.type === "college" && !a.course} invalid={tried && !!errors.specialization} aria-label={form.specialization.label} />
                )}
                {tried && <ErrorText>{errors.specialization}</ErrorText>}
              </section>
            )}
            {form.graduation && (
              <section>
                <FieldLabel optional>{form.graduation.label}</FieldLabel>
                <IconSelect icon="calendar" value={a.graduation} onChange={(graduation) => set({ graduation })} placeholder="Select year" options={graduationYears()} />
              </section>
            )}
          </div>
        </>
      )}
    </>
  );
}
