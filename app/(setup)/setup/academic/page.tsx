"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { ErrorText, FieldLabel, NextButton, SelectTile } from "@/components/setup/fields";
import { AcademicFields, academicErrors } from "@/components/setup/academic-fields";
import { QuoteCard, SetupShell, StepHeading } from "@/components/setup/shell";
import { GuardianConsent } from "@/components/setup/guardian-consent";
import { useSetup } from "@/components/setup/use-setup";
import { InfoIcon } from "@/components/ui/icons";
import { STUDENT_TYPES } from "@/lib/setup";

export default function AcademicPage() {
  const router = useRouter();
  const { setup, setAcademic, reach } = useSetup();
  const a = setup.academic;
  const [tried, setTried] = useState(false);

  const errors = {
    type: !a.type ? "Choose what best describes you." : "",
    ...academicErrors(a),
    guardian: a.type === "school" && !a.guardianConsent ? "A parent or guardian needs to agree before you continue." : "",
  };
  const valid = !Object.values(errors).some(Boolean);

  const next = () => {
    setTried(true);
    if (!valid) return;
    reach(2);
    router.push("/setup/goals");
  };

  return (
    <SetupShell
      step={1}
      reached={setup.reached}
      variant="academic"
      title={
        <>
          Let’s
          <br />
          personalize
          <br />
          your journey.
        </>
      }
      subtitle="Tell us a bit about yourself so we can recommend the best resources, opportunities and learning path for you."
      aside={<QuoteCard />}
    >
      <StepHeading step={1} title="Academic Details" sub="Help us understand your current educational background." />

      <section>
        <FieldLabel required>What best describes you?</FieldLabel>
        <div className="grid grid-cols-2 gap-3 xl:grid-cols-4" role="radiogroup">
          {STUDENT_TYPES.map((t) => (
            <SelectTile key={t.value} selected={a.type === t.value} onClick={() => a.type !== t.value && setAcademic({ type: t.value, course: "", year: "", field: "", specialization: "", graduation: "" })} icon={t.icon} title={t.label} />
          ))}
        </div>
        {tried && <ErrorText>{errors.type}</ErrorText>}
      </section>

      {a.type && (
        <>
          <div className="mt-8">
            <AcademicFields a={a} set={setAcademic} tried={tried} />
          </div>

          {a.type === "school" && <GuardianConsent checked={!!a.guardianConsent} onChange={(guardianConsent) => setAcademic({ guardianConsent })} error={tried ? errors.guardian : ""} />}
        </>
      )}

      <div className="mt-auto flex flex-col gap-4 pt-10 md:flex-row md:items-center">
        <div className="flex flex-1 items-start gap-3 rounded-2xl bg-white/[0.04] px-5 py-4">
          <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-indigo-500/80 text-white">
            <InfoIcon size={15} />
          </span>
          <p className="text-[13.5px] leading-relaxed text-white/70">
            This information helps us personalize your learning path, opportunities, and recommendations. You can always update these details later from your profile.
          </p>
        </div>
        <NextButton onClick={next}>Next: Goals &amp; Interests</NextButton>
      </div>
    </SetupShell>
  );
}
