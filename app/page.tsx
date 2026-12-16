import SiteShell from "@/components/SiteShell";
import Ride from "@/components/ride/Ride";

// Home: a bike ride through the portfolio. Scroll to ride; each city on the road is a chapter.
// (The previous home, the bento grid of tiles, is components/Bento.tsx.)
export default function Home() {
  return (
    <SiteShell home>
      <Ride />
    </SiteShell>
  );
}
