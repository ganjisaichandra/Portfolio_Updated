import type { Metadata } from "next";
import SiteShell from "@/components/SiteShell";
import Experience from "@/components/sections/Experience";

export const metadata: Metadata = { title: "Experience — G. S. V. Sai Chandra" };

export default function Page() {
  return (
    <SiteShell nav={false}>
      <Experience />
    </SiteShell>
  );
}
