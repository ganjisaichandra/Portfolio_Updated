import type { Metadata } from "next";
import SiteShell from "@/components/SiteShell";
import Skills from "@/components/sections/Skills";

export const metadata: Metadata = { title: "Skills & Tools — G. S. V. Sai Chandra" };

export default function Page() {
  return (
    <SiteShell>
      <Skills />
    </SiteShell>
  );
}
