"use client";

/* /code/certificate/[m]: the coding practice certificate for 30 (Foundation) or
   50 (Advanced) problems. The server counts the student's own solves before it
   writes the certificate to the public verification list. */

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { verifyUrl } from "@/components/learn/certificate-view";
import { CodingCertificateView, codingCertFromFacts } from "@/components/coding/coding-certificate-view";
import { Button } from "@/components/ui/button";
import { ArrowLeftIcon, CheckCircleIcon, FileIcon, LockIcon } from "@/components/ui/icons";
import { EmptyState } from "@/components/ui/primitives";
import { issueCodingCert, publishCert } from "@/lib/certs";
import { PROBLEMS } from "@/lib/coding/problems";
import { codingStats, milestone } from "@/lib/coding/milestones";
import { LANG_LABEL, type Level } from "@/lib/coding/types";
import { useCoding } from "@/lib/coding/use-coding";
import { certLabel, newCertId } from "@/lib/learn";

export function CodingCertificate({ m: mid }: { m: string }) {
  const { coding, state, setCert } = useCoding();
  const m = milestone(mid);
  const key = mid as "foundation" | "advanced";
  const levels = useMemo(() => new Map<string, Level>([...PROBLEMS, ...(coding.custom ?? [])].map((p) => [p.id, p.level])), [coding.custom]);
  const st = useMemo(() => codingStats({ solved: Object.fromEntries(Object.entries(coding.solved).filter(([id]) => levels.has(id))) }, (id) => levels.get(id)), [coding.solved, levels]);
  const earned = !!m && st.total >= m.need;
  const saved = coding.certs?.[key];
  const [err, setErr] = useState("");
  const [attempt, setAttempt] = useState(0);
  const busy = useRef(false);

  const live = [
    { label: "Problems solved", value: String(st.total) },
    { label: "Easy · Medium · Hard", value: `${st.by.Easy} · ${st.by.Medium} · ${st.by.Hard}` },
    ...(st.langs.length ? [{ label: "Languages", value: st.langs.map((l) => LANG_LABEL[l].replace(" 3", "")).join(", ") }] : []),
  ];
  // the first visit after earning it makes the certificate, with the numbers as they are that day
  useEffect(() => {
    if (earned && !saved) setCert(key, { id: newCertId(), at: Date.now(), total: st.total, facts: live });
  }, [earned, saved?.id]); // eslint-disable-line react-hooks/exhaustive-deps
  const facts = saved?.facts ?? live;
  const cert =
    m?.cert && saved
      ? {
          id: saved.id,
          kind: "coding" as const,
          name: state.profile.name || "StudentOS learner",
          course: m.cert.course,
          level: m.cert.level,
          duration: `${saved.total ?? st.total} problems`,
          date: new Date(saved.at).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" }),
          facts,
        }
      : null;

  // save it to the public verification list once
  useEffect(() => {
    if (!cert || saved?.published || busy.current) return;
    busy.current = true;
    setErr("");
    issueCodingCert({ id: cert.id, milestone: key, name: cert.name })
      .then((r) => (r === "fallback" ? publishCert({ id: cert.id, name: cert.name, course: cert.course, level: cert.level, duration: cert.duration, issuedAt: new Date(saved!.at).toISOString(), kind: "coding", facts }) : undefined))
      .then(() => setCert(key, { ...saved!, published: true }))
      .catch((e) => {
        busy.current = false;
        setErr(e instanceof Error && e.message === "not-earned" ? "Your latest solves haven’t synced yet. Wait a few seconds and try again." : "Couldn’t save it to the verification list yet.");
      });
  }, [cert?.id, saved?.published, attempt]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!m?.cert) return <div className="px-6 py-7"><EmptyState icon={<LockIcon size={15} />} title="No such certificate" className="py-16"><Link href="/code" className="text-accent hover:underline">Back to coding practice</Link></EmptyState></div>;
  if (!earned && !saved)
    return (
      <div className="px-6 py-7 lg:px-8">
        <EmptyState icon={<LockIcon size={15} />} title={`${m.cert.course}: locked`} className="py-16">
          Solve {m.need} problems yourself to unlock it. You have {st.total}, so {m.need - st.total} to go.{" "}
          <Link href="/code" className="text-accent hover:underline">Go to coding practice</Link>
        </EmptyState>
      </div>
    );
  if (!cert) return null;

  return (
    <div className="px-6 py-7 lg:px-8">
      {/* this page prints as one A4 landscape sheet */}
      <style>{`@media print { @page { size: A4 landscape; margin: 0; } }`}</style>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link href="/code" className="inline-flex items-center gap-1.5 text-[12.5px] text-white/55 hover:text-white">
          <ArrowLeftIcon size={13} /> Coding practice
        </Link>
        <div className="flex flex-wrap gap-2">
          <Button size="sm" onClick={() => void navigator.clipboard?.writeText(verifyUrl(cert.id))}>Copy verify link</Button>
          <Button variant="primary" size="sm" icon={<FileIcon size={13} />} onClick={() => window.print()}>
            Download PDF
          </Button>
        </div>
      </div>
      <div className="mx-auto mt-5 max-w-[1000px]">
        <CodingCertificateView cert={codingCertFromFacts(cert)} printId="cert-print" />
        <p className="mt-3 flex flex-wrap items-center justify-center gap-1.5 text-center text-[11.5px] text-white/45">
          <CheckCircleIcon size={12} />
          {certLabel(cert.id)} ·{" "}
          {saved?.published ? (
            "Anyone can check it by scanning the QR code."
          ) : err ? (
            <span className="text-rose-400">
              {err}{" "}
              <button type="button" onClick={() => setAttempt((n) => n + 1)} className="font-semibold underline">Try again</button>
            </span>
          ) : (
            "Saving to the verification list…"
          )}
        </p>
      </div>
    </div>
  );
}
