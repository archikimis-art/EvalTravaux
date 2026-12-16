"use client";

import { Suspense, useEffect } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";

const STACK = "evaltravaux_nav";

function readStack(): string[] {
  try {
    const value = JSON.parse(sessionStorage.getItem(STACK) || "[]");
    return Array.isArray(value) ? value.filter((item) => typeof item === "string") : [];
  } catch {
    return [];
  }
}

function BackArrowInner() {
  const pathname = usePathname();
  const search = useSearchParams();
  const router = useRouter();
  const query = search.toString();
  const here = query ? `${pathname}?${query}` : pathname;

  useEffect(() => {
    const stack = readStack();
    if (stack.at(-1) === here) return;
    if (stack.at(-2) === here) {
      stack.pop();
      sessionStorage.setItem(STACK, JSON.stringify(stack));
      return;
    }
    stack.push(here);
    sessionStorage.setItem(STACK, JSON.stringify(stack.slice(-30)));
  }, [here]);

  if (pathname === "/") return null;

  return (
    <button
      type="button"
      className="home-back"
      aria-label="Retour"
      onClick={() => {
        const stack = readStack();
        if (stack.at(-1) === here) stack.pop();
        const previous = stack.at(-1);
        sessionStorage.setItem(STACK, JSON.stringify(stack));
        router.push(previous && previous !== here ? previous : "/");
      }}
    >
      <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
        <path d="M14.5 5.5 8 12l6.5 6.5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </button>
  );
}

export function BackArrow() {
  return (
    <Suspense fallback={null}>
      <BackArrowInner />
    </Suspense>
  );
}
