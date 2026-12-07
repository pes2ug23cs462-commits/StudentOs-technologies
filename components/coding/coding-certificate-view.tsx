"use client";

/* StudentOS coding practice certificate (A4 landscape), its own design, separate from
   the video course certificate: a light page with the logo's blue-to-violet band, a
   code motif, the student's numbers as big figures, and the QR to verify.
   Sized in container units (cqw), so it stays sharp at any size and in print. */

import { useMemo } from "react";
import { certLabel } from "@/lib/learn";
import { qrPath } from "@/lib/qr";
import { verifyUrl } from "@/components/learn/certificate-view";

export interface CodingCertDetails {
  id: string;
  name: string;
  /** "Foundation" | "Advanced" */
  level: string;
  date: string;
  total: number;
  by: { Easy: number; Medium: number; Hard: number };
  langs: string[];
}

const INK = "#0F1B3D";
const BODY = "#3B4560";
const MUTED = "#6B7387";
const LINE = "#E3E6EF";
const BAND = "linear-gradient(90deg, #0A5BF0 0%, #3D44EE 45%, #7B3FF2 75%, #A24DF3 100%)";

/** Reads the numbers back from a saved certificate's facts. */
export function codingCertFromFacts(o: { id: string; name: string; level: string; date: string; facts?: { label: string; value: string }[]; duration?: string }): CodingCertDetails {
  const get = (label: string) => o.facts?.find((f) => f.label === label)?.value ?? "";
  const [e, m, h] = get("Easy · Medium · Hard").split("·").map((x) => Number(x.trim()) || 0);
  return {
    id: o.id,
    name: o.name,
    level: o.level,
    date: o.date,
    total: Number(get("Problems solved")) || Number.parseInt(o.duration ?? "", 10) || 0,
    by: { Easy: e ?? 0, Medium: m ?? 0, Hard: h ?? 0 },
    langs: get("Languages").split(",").map((x) => x.trim()).filter(Boolean),
  };
}

export function CodingCertificateView({ cert, printId }: { cert: CodingCertDetails; printId?: string }) {
  const qr = useMemo(() => qrPath(verifyUrl(cert.id)), [cert.id]);
  const nameSize = cert.name.length > 28 ? 3.6 : cert.name.length > 20 ? 4.2 : 4.9;
  const levels = [
    { k: "Easy", n: cert.by.Easy, c: "#10B981" },
    { k: "Medium", n: cert.by.Medium, c: "#F59E0B" },
    { k: "Hard", n: cert.by.Hard, c: "#EF4444" },
  ];

  return (
    <div
      id={printId}
      className="relative aspect-[297/210] w-full overflow-hidden rounded-xl bg-[#FBFBFE] text-left shadow-[0_20px_60px_rgba(0,0,0,0.3)] [container-type:inline-size]"
      style={{ fontFamily: "var(--font-inter), system-ui, sans-serif", color: INK }}
    >
      {/* the logo's colour band, top and bottom */}
      <div className="absolute inset-x-0 top-0 h-[1.3cqw]" style={{ background: BAND }} />
      <div className="absolute inset-x-0 bottom-0 h-[0.6cqw]" style={{ background: BAND }} />

      {/* code motif, very faint */}
      <svg className="absolute top-[7cqw] right-[3cqw] h-[34cqw] w-[38cqw]" viewBox="0 0 380 340" aria-hidden>
        <g fill="none" stroke="#5B3FF0" strokeOpacity="0.07" strokeWidth="14" strokeLinecap="round" strokeLinejoin="round">
          <path d="M120 70 L30 170 L120 270" />
          <path d="M260 70 L350 170 L260 270" />
          <path d="M215 40 L165 300" />
        </g>
      </svg>

      <div className="absolute inset-0 flex flex-col px-[6cqw] pt-[4.6cqw] pb-[3.6cqw]">
        {/* header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-[1.1cqw]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/studentos-mark.png" alt="" className="h-[4.4cqw] w-[4.4cqw] object-contain" />
            <div>
              <p className="text-[2.1cqw] leading-none font-bold tracking-tight">StudentOS</p>
              <p className="mt-[0.4cqw] text-[0.85cqw] font-semibold tracking-[0.3em]" style={{ color: MUTED }}>
                TECHNOLOGIES
              </p>
            </div>
          </div>
          <div className="rounded-full px-[1.3cqw] py-[0.5cqw] font-mono text-[1cqw] font-semibold text-white" style={{ background: BAND }}>
            {"</>"} Coding Practice · {cert.level}
          </div>
        </div>

        {/* title and name */}
        <p className="mt-[3.6cqw] text-[1.15cqw] font-semibold tracking-[0.34em]" style={{ color: "#5B3FF0" }}>
          CERTIFICATE OF ACHIEVEMENT
        </p>
        <p className="mt-[1.6cqw] text-[1.3cqw]" style={{ color: MUTED }}>
          This certifies that
        </p>
        <p className="mt-[0.4cqw] leading-[1.08] font-bold tracking-tight" style={{ fontSize: `${nameSize}cqw` }}>
          {cert.name}
        </p>
        <p className="mt-[1.4cqw] max-w-[62cqw] text-[1.35cqw] leading-[1.55]" style={{ color: BODY }}>
          has solved <b style={{ color: INK }}>{cert.total} coding problems</b> on StudentOS Coding Practice and earned the <b style={{ color: INK }}>{cert.level}</b> level. Every problem counted
          here passed all its tests, with at least half of the code written by the student.
        </p>

        {/* the numbers */}
        <div className="mt-[3.2cqw] flex items-stretch gap-[1.8cqw]">
          <div className="rounded-[1cqw] border px-[2.6cqw] py-[1.9cqw]" style={{ borderColor: LINE, background: "#ffffff" }}>
            <p className="text-[4.6cqw] leading-none font-bold" style={{ backgroundImage: BAND, WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent" }}>
              {cert.total}
            </p>
            <p className="mt-[0.6cqw] text-[0.95cqw] font-medium tracking-wide uppercase" style={{ color: MUTED }}>
              Problems solved
            </p>
          </div>
          <div className="flex items-center gap-[2.8cqw] rounded-[1cqw] border px-[2.6cqw] py-[1.9cqw]" style={{ borderColor: LINE, background: "#ffffff" }}>
            {levels.map((l) => (
              <div key={l.k}>
                <p className="text-[3.2cqw] leading-none font-bold">{l.n}</p>
                <p className="mt-[0.6cqw] flex items-center gap-[0.5cqw] text-[0.95cqw] font-medium" style={{ color: MUTED }}>
                  <span className="inline-block h-[0.7cqw] w-[0.7cqw] rounded-full" style={{ background: l.c }} />
                  {l.k}
                </p>
              </div>
            ))}
          </div>
          {cert.langs.length > 0 && (
            <div className="rounded-[1cqw] border px-[2.6cqw] py-[1.9cqw]" style={{ borderColor: LINE, background: "#ffffff" }}>
              <p className="text-[0.95cqw] font-medium tracking-wide uppercase" style={{ color: MUTED }}>
                Languages
              </p>
              <div className="mt-[0.8cqw] flex flex-wrap gap-[0.6cqw]">
                {cert.langs.map((l) => (
                  <span key={l} className="rounded-[0.5cqw] px-[0.8cqw] py-[0.3cqw] font-mono text-[1.1cqw] font-semibold" style={{ background: "#EEF0FF", color: "#3D44EE" }}>
                    {l}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* date · QR · signature */}
        <div className="mt-auto grid grid-cols-[1fr_auto_1fr] items-end gap-[3cqw]">
          <div>
            <p className="text-[1.35cqw] font-semibold">{cert.date}</p>
            <span className="mt-[0.5cqw] block h-px w-full" style={{ background: LINE }} />
            <p className="mt-[0.5cqw] text-[0.9cqw] tracking-wide uppercase" style={{ color: MUTED }}>
              Date of issue
            </p>
          </div>
          <div className="flex flex-col items-center">
            <div className="rounded-[0.6cqw] border bg-white p-[0.45cqw]" style={{ borderColor: LINE }}>
              <svg viewBox={`0 0 ${qr.size} ${qr.size}`} className="block h-[7.4cqw] w-[7.4cqw]" shapeRendering="crispEdges" role="img" aria-label={`QR code to verify certificate ${certLabel(cert.id)}`}>
                <rect width={qr.size} height={qr.size} fill="#ffffff" />
                <path d={qr.d} fill={INK} />
              </svg>
            </div>
            <p className="mt-[0.5cqw] font-mono text-[0.8cqw]" style={{ color: MUTED }}>
              {certLabel(cert.id)}
            </p>
          </div>
          <div className="text-right">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/signature-founder.png" alt="Signature" className="ml-auto h-[4cqw] w-auto object-contain" />
            <span className="mt-[0.2cqw] block h-px w-full" style={{ background: LINE }} />
            <p className="mt-[0.5cqw] text-[1.2cqw] font-semibold">Rahul Rathod</p>
            <p className="text-[0.9cqw]" style={{ color: MUTED }}>
              Founder &amp; Proprietor, StudentOS Technologies
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
