import type { Metadata } from "next";
import { CompaniesPage } from "@/components/site/companies-page";

export const metadata: Metadata = {
  title: "For companies",
  description: "Hire freshers through StudentOS: post one drive, reach partner colleges, run strict-mode online tests and AI interviews, and shortlist with verified scores and resumes.",
  alternates: { canonical: "/for-companies" },
};

export default function Page() {
  return <CompaniesPage />;
}
