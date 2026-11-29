import type { Metadata } from "next";
import SiteShell from "@/components/SiteShell";
import About from "@/components/sections/About";

export const metadata: Metadata = { title: "About — G. S. V. Sai Chandra" };

export default function Page() {
  return (
    <SiteShell>
      <About />
    </SiteShell>
  );
}
