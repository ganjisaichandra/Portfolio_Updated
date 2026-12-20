import type { Metadata } from "next";
import SiteShell from "@/components/SiteShell";
import QuickView from "@/components/QuickView";

export const metadata: Metadata = {
  title: "Quick view · G. S. V. Sai Chandra — AI Graphic & UI Designer",
  description: "Sai Chandra's portfolio on one page: selected work, experience, skills, graphics and contact.",
};

export default function Page() {
  return (
    <SiteShell quick>
      <QuickView />
    </SiteShell>
  );
}
