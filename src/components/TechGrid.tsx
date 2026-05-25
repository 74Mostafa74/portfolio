"use client";

import React, { useRef, useLayoutEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import ReactLogo from "./svg/React";
import NextLogo from "./svg/next";
import TypescriptLogo from "./svg/Typescript";
import NodeLogo from "./svg/node";
import GsapLogo from "./svg/Gsap";
import ThreejsLogo from "./svg/Threejs";
import TailwindLogo from "./svg/Tailwind";
import ReduxLogo from "./svg/Redux";
import DockerLogo from "./svg/Docker";
import GraphqlLogo from "./svg/Graphql";

gsap.registerPlugin(ScrollTrigger);

const INK = "var(--ink)";

// 11 techs, 5 columns desktop. Staircase: row1=1, row2=2, row3=3, row4=5 (full).
// col is 0-indexed.
const TECHS = [
  { id: "nextjs",     name: "Next.js",       Logo: NextLogo,       col: 0 },
  { id: "gsap",       name: "GSAP",          Logo: GsapLogo,       col: 0 },
  { id: "threejs",    name: "Three.js",      Logo: ThreejsLogo,    col: 1 },
  { id: "react",      name: "React",         Logo: ReactLogo,      col: 2 },
  { id: "tailwind",   name: "Tailwind CSS",  Logo: TailwindLogo,   col: 0 },
  { id: "framer",     name: "Framer Motion", Logo: null,           col: 1 },
  { id: "ts",         name: "TypeScript",    Logo: TypescriptLogo, col: 2 },
  { id: "node",       name: "Node.js",       Logo: NodeLogo,       col: 3 },
  { id: "redux",      name: "Redux",         Logo: ReduxLogo,      col: 0 },
  { id: "docker",     name: "Docker",        Logo: DockerLogo,     col: 1 },
  { id: "graphql",    name: "GraphQL",       Logo: GraphqlLogo,    col: 2 },
] as const;

// Compact list for mid/mobile breakpoints — 12 items (duplicates fill the grid
// so 3×4 / 2×6 stays complete). Duplicates can be swapped out later.
const TECHS_COMPACT = [
  TECHS[0], TECHS[3], TECHS[6],   // Next.js, React, TypeScript
  TECHS[1], TECHS[2], TECHS[4],   // GSAP, Three.js, Tailwind
  TECHS[5], TECHS[7], TECHS[8],   // Framer, Node.js, PostgreSQL
  TECHS[9], TECHS[10], TECHS[0],  // Docker, GraphQL, Next.js (dup)
] as const;

function TechItem({ id, name, Logo, col, gridCol }: { id: string; name: string; Logo: React.ComponentType<{ color?: string }> | null; col: number; gridCol?: number }) {
  return (
    <div className="tg-item" data-tech={id} data-col={col} data-grid-col={gridCol ?? col}>
      <div className="tg-logo">
        {Logo ? <Logo color={INK} /> : <span className="tg-wordmark">{name}</span>}
      </div>
      <div className="tg-label-row">
        <span className="tg-label">{name}</span>
        <span className="tg-underline" />
      </div>
    </div>
  );
}

export default function TechGrid() {
  const sectionRef    = useRef<HTMLElement>(null);
  const eyebrowRef    = useRef<HTMLSpanElement>(null);
  const headlineRef   = useRef<HTMLSpanElement>(null);
  const headlineCover = useRef<HTMLSpanElement>(null);
  const lineRef       = useRef<HTMLDivElement>(null);
  const gridRef       = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();

      mm.add(
        {
          isDesktop: "(min-width: 1025px)",
          isMid:     "(min-width: 641px) and (max-width: 1024px)",
          isMobile:  "(max-width: 640px)",
          reduced:   "(prefers-reduced-motion: reduce)",
        },
        (context) => {
          const { isDesktop, isMid, isMobile, reduced } = context.conditions as {
            isDesktop: boolean; isMid: boolean; isMobile: boolean; reduced: boolean;
          };

          // Cursor-dot → tag morph on tech card hover (runs in all modes)
          const allItems = section.querySelectorAll<HTMLElement>(".tg-item");
          allItems.forEach((item) => {
            const label = item.querySelector<HTMLElement>(".tg-label")?.textContent ?? "";
            const onEnter = () => {
              const dot = document.querySelector<HTMLElement>(".cursor-dot");
              const dotLabel = dot?.querySelector<HTMLElement>(".cursor-dot__label");
              if (dot && dotLabel) {
                dotLabel.textContent = label;
                dot.classList.add("is-tag");
              }
            };
            const onLeaveTag = () => {
              const dot = document.querySelector<HTMLElement>(".cursor-dot");
              if (dot) dot.classList.remove("is-tag");
            };
            item.addEventListener("mouseenter", onEnter);
            item.addEventListener("mouseleave", onLeaveTag);
          });

          if (reduced) {
            gsap.set([eyebrowRef.current, headlineRef.current, lineRef.current], { clearProps: "all" });
            return;
          }

          // Masked title reveal — bar wipes right, text stays in place underneath
          gsap.set(headlineCover.current, { xPercent: 0 });

          gsap.timeline({
            scrollTrigger: {
              trigger: section,
              start: "top 75%",
              endTrigger: headlineRef.current,
              end: "top 15%",
              toggleActions: "play reverse play reverse",
            },
          })
            .from(eyebrowRef.current, { yPercent: 105, duration: 0.65, ease: "power3.out" })
            .to(headlineCover.current, {
              xPercent: 101,
              duration: 1.1,
              ease: "power4.inOut",
            }, "-=0.35")
            .from(lineRef.current, {
              scaleX: 0,
              transformOrigin: "left center",
              duration: 0.65,
              ease: "power2.out",
            }, "-=0.6");

          // Pick the active grid for this breakpoint
          const activeSelector = isDesktop ? ".tg-grid--desktop" : ".tg-grid--compact";
          const activeGrid = section.querySelector<HTMLElement>(activeSelector);
          const items = gsap.utils.toArray<HTMLElement>(".tg-item", activeGrid);

          if (isDesktop) {
            // Desktop staircase — original parallax
            gsap.from(items, {
              y: (i: number) => (i + 1) * 28,
              ease: "none",
              scrollTrigger: {
                trigger: activeGrid,
                start: "top 65%",
                end: "center center",
                scrub: 1,
              },
            });
          } else {
            // Mid + mobile: same scrub-linked parallax as desktop — each item
            // travels a bit further than the last so the grid "catches up"
            // and locks into its border position as you scroll through it.
            gsap.from(items, {
              y: (i: number) => (i + 1) * 22,
              ease: "none",
              scrollTrigger: {
                trigger: activeGrid,
                start: "top 75%",
                end: "center center",
                scrub: 1,
              },
            });
          }

          // Per-item hover timelines (paused) — applied to whichever grid is active
          items.forEach((item) => {
            const underline = item.querySelector<HTMLElement>(".tg-underline");
            const logo      = item.querySelector<HTMLElement>(".tg-logo");
            const label     = item.querySelector<HTMLElement>(".tg-label")?.textContent ?? "";

            const tl = gsap.timeline({ paused: true })
              .to(underline, { scaleX: 1, duration: 0.4, ease: "power2.inOut" }, 0)
              .to(logo,      { y: -3,     duration: 0.5, ease: "power3.out"   }, 0);

            item.addEventListener("mouseenter", () => {
              tl.play();
              const dot = document.querySelector<HTMLElement>(".cursor-dot");
              const dotLabel = dot?.querySelector<HTMLElement>(".cursor-dot__label");
              if (dot && dotLabel) {
                dotLabel.textContent = label;
                dot.classList.add("is-tag");
              }
            });
            item.addEventListener("mouseleave", () => {
              tl.reverse();
              const dot = document.querySelector<HTMLElement>(".cursor-dot");
              if (dot) dot.classList.remove("is-tag");
            });
          });
        }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section ref={sectionRef} className="tg-section">
      {/* Header */}
      <div className="tg-header">
        <div className="overflow-hidden">
          <span ref={eyebrowRef} className="tg-eyebrow block">(01) — TECHNOLOGIES</span>
        </div>
        <div className="tg-headline-row">
          <span className="tg-headline-wrap">
            <span ref={headlineRef} className="tg-headline block">Built with the tools I trust.</span>
            <span ref={headlineCover} className="tg-headline-cover" aria-hidden />
          </span>
        </div>
        <div ref={lineRef} className="tg-divider" />
      </div>

      {/* Desktop staircase: 5 columns. row1=1, row2=2, row3=3, row4=5 */}
      <div ref={gridRef} className="tg-grid tg-grid--desktop">
        {/* Row 1: 1 tech + 4 spacers */}
        <TechItem {...TECHS[0]} gridCol={0} />
        <div className="tg-spacer" aria-hidden />
        <div className="tg-spacer" aria-hidden />
        <div className="tg-spacer" aria-hidden />
        <div className="tg-spacer" aria-hidden />

        {/* Row 2: 2 techs + 3 spacers */}
        <TechItem {...TECHS[1]} gridCol={0} />
        <TechItem {...TECHS[2]} gridCol={1} />
        <div className="tg-spacer" aria-hidden />
        <div className="tg-spacer" aria-hidden />
        <div className="tg-spacer" aria-hidden />

        {/* Row 3: 3 techs + 2 spacers */}
        <TechItem {...TECHS[3]} gridCol={0} />
        <TechItem {...TECHS[4]} gridCol={1} />
        <TechItem {...TECHS[5]} gridCol={2} />
        <div className="tg-spacer" aria-hidden />
        <div className="tg-spacer" aria-hidden />

        {/* Row 4: complete */}
        <TechItem {...TECHS[6]} gridCol={0} />
        <TechItem {...TECHS[7]} gridCol={1} />
        <TechItem {...TECHS[8]} gridCol={2} />
        <TechItem {...TECHS[9]} gridCol={3} />
        <TechItem {...TECHS[10]} gridCol={4} />
      </div>

      {/* Compact grid: 3 cols (mid) / 2 cols (mobile). 12 cells = 3×4 or 2×6.
          gridCol is set per breakpoint via CSS counter? No — just feed mod-3
          for mid; the mobile branch only checks even/odd. */}
      <div className="tg-grid tg-grid--compact">
        {TECHS_COMPACT.map((t, i) => (
          <TechItem
            key={`${t.id}-${i}`}
            id={t.id}
            name={t.name}
            Logo={t.Logo}
            col={t.col}
            gridCol={i % 3}
          />
        ))}
      </div>
    </section>
  );
}
