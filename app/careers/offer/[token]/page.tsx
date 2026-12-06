"use client";

import { useParams } from "next/navigation";
import { CareerOfferPage } from "@/components/site/career-offer";

export default function CareerOfferRoute() {
  const { token } = useParams<{ token: string }>();
  return <CareerOfferPage token={String(token ?? "")} />;
}
