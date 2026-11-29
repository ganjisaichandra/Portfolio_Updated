import type { Metadata } from "next";
import SiteShell from "@/components/SiteShell";
import Work from "@/components/sections/Work";

export const metadata: Metadata = { title: "Selected Work — G. S. V. Sai Chandra" };

export default function Page() {
  return (
    <SiteShell>
      <Work />
    </SiteShell>
  );
}
