"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { gsap } from "gsap";
import BottomBar from "@/components/BottomBar";
import { useHeroReady } from "@/components/HeroReadyContext";

const VideoScene = dynamic(() => import("@/components/VideoScene"), {
  ssr: false,
});

const LINES = [
  { text: "I Craft", serif: false },
  { text: "And", serif: false },
  { text: "Build.", serif: false },
];

export default function Hero() {
  const sectionRef = useRef<HTMLElement>(null);
  const triggerRef = useRef<HTMLDivElement>(null);
  const mouseRef = useRef({ x: 0, y: 0 });
  const [isHovering, setIsHovering] = useState(false);
  const { signal } = useHeroReady();

  // Use a native window listener so the canvas overlay can never swallow events.
  // Hover state is derived from the trigger div's bounding rect, not from
  // mouseenter/mouseleave (which React synthetic events can miss when another
  // element sits on top in the stacking context).
  useEffect(() => {
    const onMove = (e: MouseEvent) => {
      mouseRef.current = {
        x: (e.clientX / window.innerWidth) * 2 - 1,
        y: -(e.clientY / window.innerHeight) * 2 + 1,
      };

      if (triggerRef.current) {
        const r = triggerRef.current.getBoundingClientRect();
        const inside =
          e.clientX >= r.left &&
          e.clientX <= r.right &&
          e.clientY >= r.top &&
          e.clientY <= r.bottom;
        setIsHovering(inside);
      }
    };

    window.addEventListener("mousemove", onMove);
    return () => window.removeEventListener("mousemove", onMove);
  }, []);

  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      gsap.set(".hero-line-inner", { yPercent: 105, visibility: "visible" });
      gsap.set(".hero-meta", { autoAlpha: 0, y: 14 });

      const tl = gsap.timeline({ delay: 0.15, onComplete: signal });
      tl.to(".hero-line-inner", {
        yPercent: 0,
        duration: 1.1,
        ease: "power4.out",
        stagger: 0.11,
      }).to(
        ".hero-meta",
        {
          autoAlpha: 1,
          y: 0,
          duration: 0.8,
          ease: "power2.out",
          stagger: 0.08,
        },
        0.55,
      );
    }, sectionRef);

    return () => ctx.revert();
  }, [signal]);

  return (
    <section
      ref={sectionRef}
      className="hero-section relative overflow-hidden flex flex-col justify-between min-h-svh page-pad bg-(--bg) text-(--ink)"
    >
      <VideoScene mouseRef={mouseRef} isVisible={isHovering} />
      {/* ── Top meta row ── */}
      <div className="flex items-center justify-between pt-7 md:pt-9">
        <span className="hero-meta t-micro text-(--ink-muted)">
          Portfolio · 2026
        </span>
        <span className="hero-meta t-micro text-(--ink-muted)">
          Creative Frontend Dev
        </span>
      </div>

      {/* ── Big headline — tight div around h1 is the hover zone ── */}
      <div className="flex-1 flex items-center justify-center">
        <div ref={triggerRef}>
          <h1
            className="hero-h1 w-full text-center"
            aria-label="I Craft And Build."
          >
            {LINES.map(({ text, serif }, i) => (
              <div
                key={i}
                className={`overflow-hidden ${serif ? "hero-serif-wrapper" : ""}`}
              >
                <span
                  className={`hero-line-inner block select-none ${serif ? "hero-line--accent" : "hero-line--main"}`}
                >
                  {text}
                </span>
              </div>
            ))}
          </h1>
        </div>
      </div>

      <BottomBar />
    </section>
  );
}
