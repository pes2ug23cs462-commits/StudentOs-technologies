"use client";

/* Settings → Profile → Education: the student can say they've moved on (school → college,
   college → work …) without starting over. Only the education details change: plans,
   tests, notes, projects and certificates all stay. The sidebar and the placement tools
   follow the new status (lib/education.ts). */

import { GuardianConsent } from "@/components/setup/guardian-consent";
import { useState } from "react";
import { ErrorText, FieldLabel, SelectTile } from "@/components/setup/fields";
import { AcademicFields, academicErrors } from "@/components/setup/academic-fields";
import { Button } from "@/components/ui/button";
import { STUDENT_TYPES, studentLine, type SetupData } from "@/lib/setup";
import { useStore } from "@/lib/store";

type Academic = SetupData["academic"];

const TYPE_LABEL: Record<string, string> = { college: "College student", school: "School student", professional: "Working professional", other: "Other" };

export function EducationPanel() {
  const { state, actions } = useStore();
  const now = state.setup?.academic;
  const [draft, setDraft] = useState<Academic | null>(null);
  const [tried, setTried] = useState(false);

  if (!draft)
    return (
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[13px] font-medium text-white">{now?.type ? TYPE_LABEL[now.type] : "Not set"}</p>
          <p className="truncate text-[11.5px] text-white/50">{now?.type ? [studentLine(now), now.college].filter(Boolean).join(" · ") : "Tell StudentOS where you study or work"}</p>
        </div>
        <Button size="sm" onClick={() => setDraft(now ? { ...now } : { type: "", college: "", course: "", year: "", field: "", specialization: "", graduation: "" })}>
          Update education
        </Button>
      </div>
    );

  const a = draft;
  const set = (p: Partial<Academic>) => setDraft((d) => (d ? { ...d, ...p } : d));
  const errors = {
    type: !a.type ? "Choose what best describes you now." : "",
    ...academicErrors(a),
    guardian: a.type === "school" && !a.guardianConsent ? "A parent or guardian needs to agree." : "",
  };
  const valid = !Object.values(errors).some(Boolean);
  const wasSchool = now?.type === "school";
  const opens = wasSchool && a.type && a.type !== "school";

  const save = () => {
    setTried(true);
    if (!valid) return;
    actions.setSetup({ academic: a });
    actions.setProfile({ college: a.college, degree: [a.course, a.year].filter(Boolean).join(", ") });
    actions.toast(opens ? "Education updated. Placement tools are now open for you." : "Education updated.");
    setDraft(null);
    setTried(false);
  };

  return (
    <div className="space-y-6">
      <section>
        <FieldLabel required>What best describes you now?</FieldLabel>
        <div className="grid grid-cols-2 gap-3 xl:grid-cols-4" role="radiogroup">
          {STUDENT_TYPES.map((t) => (
            <SelectTile key={t.value} selected={a.type === t.value} onClick={() => a.type !== t.value && set({ type: t.value, college: "", course: "", year: "", field: "", specialization: "", graduation: "" })} icon={t.icon} title={t.label} />
          ))}
        </div>
        {tried && <ErrorText>{errors.type}</ErrorText>}
      </section>

      {a.type && <AcademicFields a={a} set={set} tried={tried} idPrefix="edu" />}

      {a.type === "school" && !now?.guardianConsent && <GuardianConsent checked={!!a.guardianConsent} onChange={(guardianConsent) => set({ guardianConsent })} error={tried ? errors.guardian : ""} />}

      <p className="rounded-lg bg-white/[0.04] px-3 py-2.5 text-[12px] leading-relaxed text-white/60">
        Nothing of yours is deleted: your plan, tests, notes, projects and certificates all stay.
        {opens && <b className="text-white"> Placement, Resume Creator, mock interviews and company coding rounds will open for you.</b>}
        {a.type === "school" && now?.type && now.type !== "school" && <b className="text-white"> As a school student, placement tools will be hidden.</b>}
      </p>

      <div className="flex justify-end gap-2">
        <Button size="sm" variant="ghost" onClick={() => { setDraft(null); setTried(false); }}>
          Cancel
        </Button>
        <Button size="sm" variant="primary" onClick={save}>
          Save education
        </Button>
      </div>
    </div>
  );
}
