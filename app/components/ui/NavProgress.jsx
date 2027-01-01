"use client";
import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";

// A thin bar at the top of the screen that starts as soon as a link is tapped
// and finishes when the next page is on screen, so a tap never feels ignored.
export default function NavProgress() {
  const pathname = usePathname();
  const [state, setState] = useState("idle"); // idle | loading | done
  const timer = useRef(null);

  useEffect(() => {
    const onClick = (e) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = e.target.closest?.("a[href]");
      if (!a || a.target === "_blank" || a.hasAttribute("download")) return;
      const url = new URL(a.href, window.location.href);
      if (url.origin !== window.location.origin) return;
      if (url.pathname === window.location.pathname) return;
      setState("loading");
      clearTimeout(timer.current);
      // Never leave the bar stuck if a navigation is cancelled.
      timer.current = setTimeout(() => setState("idle"), 10000);
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  useEffect(() => {
    setState((s) => (s === "loading" ? "done" : s));
    clearTimeout(timer.current);
    const t = setTimeout(() => setState("idle"), 350);
    return () => clearTimeout(t);
  }, [pathname]);

  if (state === "idle") return null;
  return (
    <div className="fixed inset-x-0 top-0 z-[90] h-0.5 pointer-events-none" aria-hidden="true">
      {state === "loading" ? (
        <div className="h-full bg-accent shadow-[0_0_8px_rgba(255,107,61,0.7)] animate-nav-progress" />
      ) : (
        <div className="h-full w-full bg-accent animate-fade-out" />
      )}
    </div>
  );
}
