import type { Metadata } from "next";
import SiteShell from "@/components/SiteShell";
import Contact from "@/components/sections/Contact";

export const metadata: Metadata = { title: "Contact — G. S. V. Sai Chandra" };

export default function Page() {
  return (
    <SiteShell>
      <Contact />
    </SiteShell>
  );
}
