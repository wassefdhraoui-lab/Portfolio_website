"use client";
import { useEffect, useRef, type ReactNode } from "react";
export function PortfolioShell({ children }: { children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let cancelled = false;
    let destroy: (() => void) | undefined;
    import("@/motion/portfolioMotion").then(({ portfolioMotion }) => {
      if (!cancelled && root.current) destroy = portfolioMotion(root.current);
    });
    return () => {
      cancelled = true;
      destroy?.();
    };
  }, []);
  return (
    <div className="portfolio" ref={root}>
      {children}
    </div>
  );
}
