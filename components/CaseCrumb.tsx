"use client";

import { useRouter } from "next/navigation";
import { navigate } from "@/lib/navigate";

// "← All work / Project" at the top of a case study, so it's always clear where you are and how to get back.
export default function CaseCrumb({ title }: { title: string }) {
  const router = useRouter();
  return (
    <nav className="crumb" aria-label="Breadcrumb">
      <a href="/work" onClick={(e) => { e.preventDefault(); navigate(router, "/work"); }} data-cursor="Back">
        <span aria-hidden="true">←</span> All work
      </a>
      <i aria-hidden="true">/</i>
      <span aria-current="page">{title}</span>
    </nav>
  );
}
