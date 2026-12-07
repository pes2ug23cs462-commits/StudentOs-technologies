"use client";

/* Practice Problems → the 30 / 50 problem certificate. */

import { useParams } from "next/navigation";
import { CodingCertificate } from "@/components/coding/coding-certificate";

export default function CodingCertificatePage() {
  const { m } = useParams<{ m: string }>();
  return <CodingCertificate m={String(m ?? "")} />;
}
