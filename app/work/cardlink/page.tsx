import type { Metadata } from "next";
import SiteShell from "@/components/SiteShell";
import CaseCardLink from "@/components/sections/CaseCardLink";

export const metadata: Metadata = {
  title: "CardLink — Case study · G. S. V. Sai Chandra",
  description: "CardLink case study: a digital business card app. Product design and product management.",
};

export default function Page() {
  return (
    <SiteShell>
      <CaseCardLink />
    </SiteShell>
  );
}
