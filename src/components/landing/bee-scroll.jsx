"use client";

import { useEffect, useRef, useState } from "react";

const CENTER_X = 320;
const AMPLITUDE = 70;
const SEGMENT = 160;

function generatePath(pageHeight) {
  const startY = 120;
  const endY = Math.max(startY + SEGMENT, pageHeight - 140);
  let d = `M ${CENTER_X} ${startY}`;
  let y = startY;
  let side = 1;
  while (y + SEGMENT < endY) {
    const midY = y + SEGMENT / 2;
    const nextY = y + SEGMENT;
    d += ` Q ${CENTER_X + AMPLITUDE * side} ${midY} ${CENTER_X} ${nextY}`;
    y = nextY;
    side *= -1;
  }
  // Final gentle curl so the line reaches endY even if segment doesn't fit
  d += ` Q ${CENTER_X + AMPLITUDE * 0.5 * side} ${(y + endY) / 2} ${CENTER_X} ${endY}`;
  return d;
}

export function BeeScroll() {
  const pathRef = useRef(null);
  const rafRef = useRef(null);
  const targetRef = useRef(0);
  const currentRef = useRef(0);
  const timeRef = useRef(0);

  const [pageHeight, setPageHeight] = useState(0);
  const [totalLength, setTotalLength] = useState(0);
  const [, setTick] = useState(0);

  // Measure page height + path length. Re-run on resize.
  useEffect(() => {
    function measure() {
      const h = Math.max(
        document.documentElement.scrollHeight,
        document.body.scrollHeight
      );
      setPageHeight(h);
    }
    measure();
    window.addEventListener("resize", measure);
    // Re-measure after a tick in case content loads late
    const t = setTimeout(measure, 300);
    return () => {
      window.removeEventListener("resize", measure);
      clearTimeout(t);
    };
  }, []);

  // Recalculate path length whenever pageHeight changes
  useEffect(() => {
    if (!pathRef.current || !pageHeight) return;
    setTotalLength(pathRef.current.getTotalLength());
  }, [pageHeight]);

  // Track scroll target
  useEffect(() => {
    function update() {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      if (max <= 0) {
        targetRef.current = 0;
        return;
      }
      targetRef.current = Math.max(0, Math.min(1, window.scrollY / max));
    }
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  // RAF loop — smoothly lerp current progress toward target
  useEffect(() => {
    function tickFn() {
      const diff = targetRef.current - currentRef.current;
      currentRef.current += diff * 0.12;
      timeRef.current += 1;
      setTick((t) => (t + 1) % 100000);
      rafRef.current = requestAnimationFrame(tickFn);
    }
    rafRef.current = requestAnimationFrame(tickFn);
    return () => cancelAnimationFrame(rafRef.current);
  }, []);

  const pathD = pageHeight ? generatePath(pageHeight) : "M 0 0";

  // Bee position along path
  let beeX = CENTER_X;
  let beeY = 120;
  let beeAngle = 0;
  const progress = currentRef.current;
  const time = timeRef.current;

  if (pathRef.current && totalLength > 0) {
    const len = progress * totalLength;
    const point = pathRef.current.getPointAtLength(len);
    // Use forward + backward reference so the tangent stays valid at the very end of the path
    const back = pathRef.current.getPointAtLength(Math.max(0, len - 3));
    const fwd = pathRef.current.getPointAtLength(Math.min(totalLength, len + 3));
    beeX = point.x;
    beeY = point.y;
    beeAngle = (Math.atan2(fwd.y - back.y, fwd.x - back.x) * 180) / Math.PI;
  }

  // Idle hover wobble
  const bobX = Math.sin(time * 0.06) * 2.5;
  const bobY = Math.cos(time * 0.05) * 2;
  const tiltWobble = Math.sin(time * 0.08) * 4;

  // Grow bigger in the last 20% of the scroll
  const growStart = 0.8;
  const growT = Math.max(0, Math.min(1, (progress - growStart) / (1 - growStart)));
  const beeScale = 1 + growT * 1.5;

  return (
    <div
      className="pointer-events-none absolute right-0 top-0 z-10 hidden w-[420px] overflow-hidden md:block motion-reduce:hidden"
      style={{ height: pageHeight || "100%" }}
      aria-hidden="true"
    >
      <svg
        className="absolute right-0 top-0 w-full"
        width="420"
        height={pageHeight || 800}
        viewBox={`0 0 420 ${pageHeight || 800}`}
        fill="none"
      >
        <defs>
          <filter id="bee-shadow" x="-50%" y="-50%" width="200%" height="200%">
            <feDropShadow dx="0" dy="3" stdDeviation="3" floodColor="#1b1c18" floodOpacity="0.2" />
          </filter>
          <linearGradient id="trail-gradient" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#1b1c18" stopOpacity="0.15" />
            <stop offset="8%" stopColor="#1b1c18" stopOpacity="0.55" />
            <stop offset="100%" stopColor="#1b1c18" stopOpacity="0.55" />
          </linearGradient>
        </defs>

        {/* Soft glow halo behind the trail */}
        <path
          d={pathD}
          stroke="#f59e0b"
          strokeWidth="7"
          strokeLinecap="round"
          fill="none"
          opacity="0.08"
        />
        {/* Dashed trail with marching-ants flow */}
        <path
          ref={pathRef}
          d={pathD}
          stroke="url(#trail-gradient)"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeDasharray="6 9"
          fill="none"
          className="bee-trail-flow"
        />

        {/* Bee */}
        <g
          transform={`translate(${beeX + bobX}, ${beeY + bobY}) rotate(${
            beeAngle + 180 + tiltWobble
          }) scale(${beeScale})`}
          filter="url(#bee-shadow)"
        >
          {/* Body */}
          <ellipse cx="0" cy="0" rx="18" ry="14" fill="#fbbf24" stroke="#1b1c18" strokeWidth="2.5" />
          {/* Stripes */}
          <line x1="-6" y1="-12" x2="-6" y2="12" stroke="#1b1c18" strokeWidth="3.5" strokeLinecap="round" />
          <line x1="5" y1="-13" x2="5" y2="13" stroke="#1b1c18" strokeWidth="3.5" strokeLinecap="round" />
          {/* Eye */}
          <circle cx="-13" cy="-2" r="1.6" fill="#1b1c18" />
          {/* Wings */}
          <ellipse cx="-1" cy="-16" rx="11" ry="7" fill="#ffffff" stroke="#1b1c18" strokeWidth="2" opacity="0.9">
            <animate attributeName="ry" values="7;2;7" dur="0.1s" repeatCount="indefinite" />
          </ellipse>
        </g>
      </svg>
    </div>
  );
}
