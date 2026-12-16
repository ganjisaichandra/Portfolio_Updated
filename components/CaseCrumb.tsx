"use client";

import { useRouter } from "next/navigation";
import { goToStop } from "@/lib/navigate";

// "← Back to the ride / Work / Project" at the top of a case study: where you are, and the way back
// to the Work city on the ride.
export default function CaseCrumb({ title }: { title: string }) {
  const router = useRouter();
  return (
    <nav className="crumb" aria-label="Breadcrumb">
      <a href="/work" onClick={(e) => { e.preventDefault(); goToStop(router, "work"); }} data-cursor="Back">
        <span aria-hidden="true">←</span> Back to the ride
      </a>
      <i aria-hidden="true">/</i>
      <span className="crumb-city">Work</span>
      <i aria-hidden="true">/</i>
      <span aria-current="page">{title}</span>
    </nav>
  );
}
