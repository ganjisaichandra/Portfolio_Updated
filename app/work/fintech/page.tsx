import type { Metadata } from "next";
import SiteShell from "@/components/SiteShell";
import CaseFintech from "@/components/sections/CaseFintech";

export const metadata: Metadata = {
  title: "Fintech Trading Platform — Case study · G. S. V. Sai Chandra",
  description:
    "Fintech trading platform case study (Zanskar): KYC, orders, portfolio, IPO, mutual funds, alerts and illustrations across mobile, web and tablet.",
};

export default function Page() {
  return (
    <SiteShell>
      <CaseFintech />
    </SiteShell>
  );
}
