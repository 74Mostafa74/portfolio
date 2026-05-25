"use client";

/* ------------------------------------------------------------------ */
/*  CursorDot                                                          */
/*                                                                     */
/*  A small accent-coloured dot that follows the pointer with a soft   */
/*  GSAP-eased lag. Hidden on touch devices and when the user prefers  */
/*  reduced motion. Mounted once at the layout level.                  */
/* ------------------------------------------------------------------ */

import { useEffect, useRef } from "react";
import { gsap } from "gsap";

export default function CursorDot() {
  const dotRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const dot = dotRef.current;
    if (!dot) return;

    const mm = gsap.matchMedia();
    mm.add(
      "(pointer: fine) and (prefers-reduced-motion: no-preference)",
      () => {
        // Top-left of the dot anchored to the translated x/y (no
        // self-centering) — that way OFFSET_X / OFFSET_Y are the gap
        // between the cursor tip and the dot's nearest edge, not a value
        // partly cancelled by the -50% centring transform. Parked
        // off-screen first so it doesn't flash at (0,0).
        gsap.set(dot, { x: -200, y: -200 });

        // Heavier lag so the dot reads as a drifting companion rather
        // than a pointer skin. quickTo reuses a single tween per axis —
        // best practice for a value updated on every mousemove.
        const xTo = gsap.quickTo(dot, "x", { duration: 1.1, ease: "power3" });
        const yTo = gsap.quickTo(dot, "y", { duration: 1.1, ease: "power3" });

        // Sits 35px to the right and 35px below the cursor.
        const OFFSET_X = 35;
        const OFFSET_Y = 35;

        let shown = false;
        const onMove = (e: PointerEvent) => {
          if (!shown) {
            shown = true;
            gsap.to(dot, { autoAlpha: 1, duration: 0.2, ease: "power2.out" });
          }
          xTo(e.clientX + OFFSET_X);
          yTo(e.clientY + OFFSET_Y);
        };

        const onLeave = () => {
          shown = false;
          gsap.to(dot, { autoAlpha: 0, duration: 0.2, ease: "power2.out" });
        };

        window.addEventListener("pointermove", onMove);
        document.documentElement.addEventListener("pointerleave", onLeave);

        return () => {
          window.removeEventListener("pointermove", onMove);
          document.documentElement.removeEventListener("pointerleave", onLeave);
        };
      },
    );

    return () => mm.revert();
  }, []);

  return (
    <div ref={dotRef} className="cursor-dot" aria-hidden>
      <span className="cursor-dot__label-wrap">
        <span className="cursor-dot__label" />
        <span className="cursor-dot__label-cover" />
      </span>
    </div>
  );
}
