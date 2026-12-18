"use client";

import { useEffect, useRef, type ReactNode } from "react";

// A section that lifts into place the first time it scrolls into view. The server renders it
// plainly visible; only once script runs is it set to wait, so without script nothing is hidden.
export function RiseOnView({
  as: Tag = "section",
  className,
  threshold = 0.25,
  children,
  ...rest
}: {
  as?: "section" | "div";
  /** How much of the section must be on screen before it rises. Tall sections need less. */
  threshold?: number;
  className?: string;
  children: ReactNode;
  [attr: string]: unknown;
}) {
  const ref = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    // Already on screen when the page loads: leave it where it is.
    if (el.getBoundingClientRect().top < window.innerHeight) return;
    el.dataset.rise = "waiting";
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          el.dataset.rise = "up";
          observer.disconnect();
        }
      },
      { threshold },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [threshold]);

  return (
    <Tag ref={ref as never} className={className} {...rest}>
      {children}
    </Tag>
  );
}
