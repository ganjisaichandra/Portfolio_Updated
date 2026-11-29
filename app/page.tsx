import SiteShell from "@/components/SiteShell";
import Bento from "@/components/Bento";

// Home: the whole portfolio as one screen of bento tiles — each tile opens its own page.
export default function Home() {
  return (
    <SiteShell home>
      <Bento />
    </SiteShell>
  );
}
