import type { Metadata } from "next";
import SiteShell from "@/components/SiteShell";
import Graphics from "@/components/sections/Graphics";

export const metadata: Metadata = { title: "AI Graphic Design — G. S. V. Sai Chandra" };

export default function Page() {
  return (
    <SiteShell>
      <Graphics />
    </SiteShell>
  );
}
