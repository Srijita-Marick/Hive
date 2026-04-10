"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

export function AnimateOnScroll({
  children,
  className,
  delay = 0,
  variant = "fade-up",
}) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.15, rootMargin: "0px 0px -60px 0px" }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const variants = {
    "fade-up": visible
      ? "opacity-100 translate-y-0"
      : "opacity-0 translate-y-8",
    "fade-in": visible ? "opacity-100" : "opacity-0",
    "fade-right": visible
      ? "opacity-100 translate-x-0"
      : "opacity-0 -translate-x-8",
    "fade-left": visible
      ? "opacity-100 translate-x-0"
      : "opacity-0 translate-x-8",
    "scale-in": visible
      ? "opacity-100 scale-100"
      : "opacity-0 scale-95",
  };

  return (
    <div
      ref={ref}
      style={{ transitionDelay: `${delay}ms` }}
      className={cn(
        "transition-all duration-700 ease-out motion-reduce:transition-none motion-reduce:transform-none motion-reduce:opacity-100",
        variants[variant],
        className
      )}
    >
      {children}
    </div>
  );
}
